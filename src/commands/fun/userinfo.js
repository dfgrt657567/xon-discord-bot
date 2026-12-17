const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Get information about a user')
    .addUserOption(opt =>
      opt.setName('user').setDescription('User to lookup (default: yourself)').setRequired(false)
    ),

  async execute(interaction) {
    const targetUser = interaction.options.getUser('user') || interaction.user;
    const member =
      interaction.options.getMember('user') ||
      (interaction.guild ? await interaction.guild.members.fetch(targetUser.id).catch(() => null) : null) ||
      interaction.member;
    const user = member?.user || targetUser;

    const roles = member?.roles?.cache
      ? member.roles.cache
          .filter(r => r.id !== interaction.guild.id)
          .sort((a, b) => b.position - a.position)
          .map(r => r.toString())
          .slice(0, 10)
          .join(' ') || 'None'
      : 'None';

    const embed = new EmbedBuilder()
      .setColor(member?.displayHexColor || 0x5865f2)
      .setTitle(`👤 ${user.username}`)
      .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 256 }))
      .addFields(
        { name: '🆔 User ID', value: user.id, inline: true },
        { name: '🤖 Bot?', value: user.bot ? 'Yes' : 'No', inline: true },
        { name: '📅 Account Created', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true },
        { name: '📥 Joined Server', value: member?.joinedTimestamp ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : 'Unknown', inline: true },
        { name: '🎨 Display Color', value: member?.displayHexColor || 'Default', inline: true },
        { name: `🎭 Roles [${Math.max(0, (member?.roles?.cache?.size || 1) - 1)}]`, value: roles },
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
