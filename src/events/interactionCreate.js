const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    // ─── Slash Commands ───────────────────────────────────────
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;

      // Cooldown check
      const { cooldowns } = client;
      if (!cooldowns.has(command.data.name)) {
        cooldowns.set(command.data.name, new Map());
      }

      const now = Date.now();
      const timestamps = cooldowns.get(command.data.name);
      const cooldownAmount = (command.cooldown ?? 3) * 1000;

      if (timestamps.has(interaction.user.id)) {
        const expirationTime = timestamps.get(interaction.user.id) + cooldownAmount;
        if (now < expirationTime) {
          const timeLeft = ((expirationTime - now) / 1000).toFixed(1);
          return interaction.reply({
            embeds: [
              new EmbedBuilder()
                .setColor(0xff0000)
                .setDescription(`⏳ Please wait **${timeLeft}s** before using \`/${command.data.name}\` again.`)
            ],
            ephemeral: true,
          });
        }
      }

      timestamps.set(interaction.user.id, now);
      setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

      // Execute command
      try {
        await command.execute(interaction, client);
      } catch (error) {
        console.error(`❌ Error in /${interaction.commandName}:`, error);
        const errorEmbed = new EmbedBuilder()
          .setColor(0xff0000)
          .setTitle('❌ An Error Occurred')
          .setDescription('Something went wrong while running this command. Please try again.')
          .setTimestamp();

        if (interaction.replied || interaction.deferred) {
          await interaction.followUp({ embeds: [errorEmbed], ephemeral: true });
        } else {
          await interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }
      }
    }

    // ─── Button Interactions ──────────────────────────────────
    if (interaction.isButton()) {
      const [action, ...args] = interaction.customId.split(':');

      // Buy Now buttons
      if (interaction.customId.startsWith('buy')) {
        const sellerId = '1275094387906580574'; // 1060_m.m
        
        const buyEmbed = new EmbedBuilder()
          .setColor(0x57f287)
          .setTitle('🛒 Purchase / Order')
          .setDescription(
            `To complete your purchase, please send a direct message (DM) to:\n\n` +
            `👤 **Seller:** <@${sellerId}> (\`1060_m.m\`)\n\n` +
            `Click the button below to open direct chat instantly:`
          )
          .setTimestamp();

        const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
        const linkRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder()
            .setLabel('💬 Direct Message 1060_m.m')
            .setStyle(ButtonStyle.Link)
            .setURL(`https://discord.com/users/${sellerId}`)
        );

        await interaction.reply({
          embeds: [buyEmbed],
          components: [linkRow],
          ephemeral: true,
        });

        // Notify seller via DM
        try {
          const seller = await client.users.fetch(sellerId);
          if (seller) {
            const alertEmbed = new EmbedBuilder()
              .setColor(0xffaa00)
              .setTitle('🔔 New Buyer Clicked Buy Now!')
              .setDescription(
                `👤 **Buyer:** ${interaction.user.tag} (<@${interaction.user.id}>)\n` +
                `📺 **Channel:** <#${interaction.channelId}>\n` +
                `📅 **Time:** <t:${Math.floor(Date.now() / 1000)}:R>`
              )
              .setTimestamp();
            await seller.send({ embeds: [alertEmbed] }).catch(() => {});
          }
        } catch (e) {
          console.error('Failed to notify seller:', e.message);
        }
        return;
      }

      // Ticket buttons are handled in the ticket command file
      if (action === 'ticket') {
        try {
          const ticketHandler = require('../commands/tickets/ticket');
          await ticketHandler.handleButton(interaction, client, args);
        } catch (err) {
          console.error('❌ Ticket button error:', err);
          const errReply = { content: '❌ Something went wrong handling this button. Please try again.', ephemeral: true };
          if (interaction.replied || interaction.deferred) await interaction.followUp(errReply).catch(() => {});
          else await interaction.reply(errReply).catch(() => {});
        }
      }
    }

    // ─── Select Menu Interactions ─────────────────────────────
    if (interaction.isStringSelectMenu()) {
      const [action, ...args] = interaction.customId.split(':');

      if (action.startsWith('ticket_')) {
        try {
          const ticketHandler = require('../commands/tickets/ticket');
          await ticketHandler.handleSelect(interaction, client, args);
        } catch (err) {
          console.error('❌ Ticket select error:', err);
          const errReply = { content: '❌ Something went wrong processing your selection. Please try again.', ephemeral: true };
          if (interaction.replied || interaction.deferred) await interaction.followUp(errReply).catch(() => {});
          else await interaction.reply(errReply).catch(() => {});
        }
      }
    }
  },
};
