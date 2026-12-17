const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('silentalm')
    .setDescription('Send Silent Aim product info embed'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(0xff0000)
      .setAuthor({
        name: 'XON Official',
        iconURL: interaction.guild.iconURL({ dynamic: true }),
      })
      .setTitle('🎯 SILENT AIM  •  MAIN ID SAFE')
      .setDescription(
        '```\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━```\n' +
        '**📌 PREMIUM FEATURES**\n\n' +
        '```diff\n' +
        '+ Silent Aim (0 Fake Damage)\n' +
        '+ Location ESP\n' +
        '+ ESP Line\n' +
        '+ ESP Health\n' +
        '+ ESP Weapon\n' +
        '+ ESP Skeleton\n' +
        '+ Main ID Safe\n' +
        '+ Smooth Performance\n' +
        '+ Fast Injection\n' +
        '```\n' +
        '```\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━```\n' +
        '**💰 PRICE LIST**\n\n' +
        '```\n' +
        '🕐  1 Day      ➜  ₹40\n' +
        '📅  1 Week     ➜  ₹249\n' +
        '🗓️  1 Month    ➜  ₹499\n' +
        '🗿  Lifetime   ➜  ₹3499\n' +
        '```\n' +
        '```\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━```'
      )
      .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
      .setFooter({
        text: 'XON Official • Contact staff to purchase',
        iconURL: interaction.guild.iconURL(),
      })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('buy_silent')
        .setLabel('🛒 Buy Now')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('ticket:open')
        .setLabel('🎫 Open Ticket')
        .setStyle(ButtonStyle.Primary),
    );

    await interaction.reply({ content: '✅ Embed sent!', ephemeral: true });
    await interaction.channel.send({ embeds: [embed], components: [row] });
  },
};
