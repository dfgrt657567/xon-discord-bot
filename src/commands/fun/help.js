const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Show all available commands'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle('📖 Bot Commands')
      .setThumbnail(interaction.client.user.displayAvatarURL())
      .addFields(
        {
          name: '🎫 Tickets',
          value: [
            '`/ticket setup` — Setup ticket panel (Admin)',
            '`/ticket open` — Open a new ticket',
            '`/ticket close` — Close current ticket',
            '`/ticket add @user` — Add user to ticket',
            '`/ticket remove @user` — Remove user from ticket',
          ].join('\n'),
        },
        {
          name: '🛡️ Moderation',
          value: [
            '`/ban @user [reason]` — Ban a user',
            '`/kick @user [reason]` — Kick a user',
            '`/timeout @user <mins>` — Timeout a user',
            '`/warn @user <reason>` — Warn a user',
          ].join('\n'),
        },
        {
          name: '📊 Utility',
          value: [
            '`/welcome setup` — Setup animated welcome GIF channel (Manage Server)',
            '`/welcome test` — Preview animated welcome card',
            '`/welcome status` — View current welcome setup',
            '`/welcome off` — Disable welcome cards',
            '`/vc test | voice | status | off` — Girl-voice VC join announcements',
            '`/serverinfo` — Server information',
            '`/userinfo [@user]` — User information',
            '`/help` — Show this menu',
          ].join('\n'),
        },
      )
      .setFooter({ text: `${interaction.guild.name} • Use / to see all commands` })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
