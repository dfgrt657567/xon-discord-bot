const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a member from the server')
    .addUserOption(opt =>
      opt.setName('user').setDescription('User to ban').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('reason').setDescription('Reason for the ban').setRequired(false)
    )
    .addIntegerOption(opt =>
      opt.setName('days').setDescription('Delete messages from last X days (0-7)').setMinValue(0).setMaxValue(7).setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  cooldown: 5,

  async execute(interaction) {
    const target = interaction.options.getMember('user');
    const reason = interaction.options.getString('reason') ?? 'No reason provided';
    const days = interaction.options.getInteger('days') ?? 0;

    if (!target) return interaction.reply({ content: '❌ User not found in server.', ephemeral: true });
    if (!target.bannable) return interaction.reply({ content: '❌ I cannot ban this user (higher role or owner).', ephemeral: true });
    if (target.id === interaction.user.id) return interaction.reply({ content: '❌ You cannot ban yourself.', ephemeral: true });

    try {
      await target.send({
        embeds: [
          new EmbedBuilder()
            .setColor(0xff0000)
            .setTitle(`🔨 You were banned from ${interaction.guild.name}`)
            .addFields(
              { name: 'Reason', value: reason },
              { name: 'Moderator', value: interaction.user.tag }
            )
            .setTimestamp()
        ]
      }).catch(() => {}); // User might have DMs closed

      await target.ban({ deleteMessageDays: days, reason });

      await interaction.reply({
        embeds: [
          new EmbedBuilder()
            .setColor(0xff0000)
            .setTitle('🔨 User Banned')
            .setThumbnail(target.user.displayAvatarURL())
            .addFields(
              { name: '👤 User', value: `${target.user.tag} (${target.id})`, inline: true },
              { name: '🛡️ Moderator', value: interaction.user.tag, inline: true },
              { name: '📝 Reason', value: reason },
            )
            .setTimestamp()
        ]
      });
    } catch (err) {
      await interaction.reply({ content: `❌ Failed to ban: ${err.message}`, ephemeral: true });
    }
  },
};
