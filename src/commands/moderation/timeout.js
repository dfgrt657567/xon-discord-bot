const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Timeout (mute) a member temporarily')
    .addUserOption(opt =>
      opt.setName('user').setDescription('User to timeout').setRequired(true)
    )
    .addIntegerOption(opt =>
      opt.setName('minutes').setDescription('Duration in minutes').setRequired(true).setMinValue(1).setMaxValue(40320)
    )
    .addStringOption(opt =>
      opt.setName('reason').setDescription('Reason for timeout').setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  cooldown: 5,

  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const minutes = interaction.options.getInteger('minutes');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';

    if (!target) return interaction.reply({ content: '❌ User not found.', ephemeral: true });
    if (!target.moderatable) return interaction.reply({ content: '❌ I cannot timeout this user.', ephemeral: true });

    const duration = minutes * 60 * 1000;
    await target.timeout(duration, reason);

    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xffa500)
          .setTitle('⏱️ User Timed Out')
          .setThumbnail(target.user.displayAvatarURL())
          .addFields(
            { name: '👤 User', value: `${target.user.tag}`, inline: true },
            { name: '⏰ Duration', value: `${minutes} minute(s)`, inline: true },
            { name: '🛡️ Moderator', value: interaction.user.tag, inline: true },
            { name: '📝 Reason', value: reason },
          )
          .setTimestamp()
      ]
    });
  },
};
