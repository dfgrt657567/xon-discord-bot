const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a member from the server')
    .addUserOption(opt =>
      opt.setName('user').setDescription('User to kick').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('reason').setDescription('Reason for kick').setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

  cooldown: 5,

  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';

    if (!target) return interaction.reply({ content: '❌ User not found.', ephemeral: true });
    if (!target.kickable) return interaction.reply({ content: '❌ I cannot kick this user.', ephemeral: true });
    if (target.id === interaction.user.id) return interaction.reply({ content: '❌ You cannot kick yourself.', ephemeral: true });

    await target.send({
      embeds: [
        new EmbedBuilder()
          .setColor(0xffa500)
          .setTitle(`👢 You were kicked from ${interaction.guild.name}`)
          .addFields({ name: 'Reason', value: reason }, { name: 'Moderator', value: interaction.user.tag })
          .setTimestamp()
      ]
    }).catch(() => {});

    await target.kick(reason);

    await interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xffa500)
          .setTitle('👢 User Kicked')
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
