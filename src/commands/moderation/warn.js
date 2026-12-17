const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member')
    .addUserOption(opt =>
      opt.setName('user').setDescription('User to warn').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('reason').setDescription('Reason for warning').setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  cooldown: 5,

  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason');

    if (!target) return interaction.reply({ content: '❌ User not found.', ephemeral: true });
    if (target.id === interaction.user.id) return interaction.reply({ content: '❌ You cannot warn yourself.', ephemeral: true });

    // Try to DM the user
    await target.send({
      embeds: [
        new EmbedBuilder()
          .setColor(0xffa500)
          .setTitle(`⚠️ Warning — ${interaction.guild.name}`)
          .addFields(
            { name: 'Reason', value: reason },
            { name: 'Moderator', value: interaction.user.tag }
          )
          .setDescription('Please follow the server rules to avoid further action.')
          .setTimestamp()
      ]
    }).catch(() => {});

    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xffa500)
          .setTitle('⚠️ Warning Issued')
          .setThumbnail(target.user.displayAvatarURL())
          .addFields(
            { name: '👤 User', value: `${target.user.tag}`, inline: true },
            { name: '🛡️ Moderator', value: interaction.user.tag, inline: true },
            { name: '📝 Reason', value: reason },
          )
          .setTimestamp()
      ]
    });
  },
};
