const {
  SlashCommandBuilder,
  EmbedBuilder,
  ChannelType,
  PermissionFlagsBits,
} = require('discord.js');
const {
  getWelcomeConfig,
  setWelcomeChannel,
  disableWelcome,
} = require('../../utils/welcomeConfig');
const { buildWelcomePayload } = require('../../utils/welcomeCard');

async function resolveBotIdentity(guild, client) {
  const me = guild.members.me || await guild.members.fetchMe().catch(() => null);
  return {
    me,
    botDisplayName: me?.displayName || client.user.username,
    guildIcon: guild.iconURL({ dynamic: true }) || client.user.displayAvatarURL(),
  };
}

function getMissingChannelPerms(channel, me) {
  if (!me || !channel?.permissionsFor) return [];
  const perms = channel.permissionsFor(me);
  if (!perms) return [];
  const required = [
    [PermissionFlagsBits.ViewChannel, 'View Channel'],
    [PermissionFlagsBits.SendMessages, 'Send Messages'],
    [PermissionFlagsBits.AttachFiles, 'Attach Files'],
    [PermissionFlagsBits.EmbedLinks, 'Embed Links'],
  ];
  return required.filter(([flag]) => !perms.has(flag)).map(([, label]) => label);
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('welcome')
    .setDescription('Configure animated welcome cards for this server')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setDMPermission(false)
    .addSubcommand(sub =>
      sub
        .setName('setup')
        .setDescription('Set the channel where animated welcome cards will be sent')
        .addChannelOption(opt =>
          opt
            .setName('channel')
            .setDescription('Welcome channel (defaults to current channel)')
            .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
            .setRequired(false)
        )
    )
    .addSubcommand(sub =>
      sub
        .setName('test')
        .setDescription('Preview the animated welcome GIF card for this server')
        .addUserOption(opt =>
          opt
            .setName('user')
            .setDescription('Member to preview (defaults to you)')
            .setRequired(false)
        )
    )
    .addSubcommand(sub =>
      sub
        .setName('status')
        .setDescription('Check the welcome settings for this server')
    )
    .addSubcommand(sub =>
      sub
        .setName('off')
        .setDescription('Disable welcome cards in this server')
    ),

  async execute(interaction) {
    if (!interaction.guild) {
      return interaction.reply({
        content: '❌ This command can only be used inside a server.',
        ephemeral: true,
      });
    }

    const hasPerm =
      interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild) ||
      interaction.memberPermissions?.has(PermissionFlagsBits.Administrator);
    if (!hasPerm) {
      return interaction.reply({
        content: '❌ You need **Manage Server** permission to configure `/welcome`.',
        ephemeral: true,
      });
    }

    const sub = interaction.options.getSubcommand();
    const { me, botDisplayName, guildIcon } = await resolveBotIdentity(
      interaction.guild,
      interaction.client
    );

    if (sub === 'setup') {
      const targetChannel = interaction.options.getChannel('channel') || interaction.channel;
      if (!targetChannel || !targetChannel.isTextBased()) {
        return interaction.reply({
          content: '❌ Please select a valid text or announcement channel.',
          ephemeral: true,
        });
      }

      setWelcomeChannel(interaction.guild.id, targetChannel.id);
      const missingPerms = getMissingChannelPerms(targetChannel, me);

      const embed = new EmbedBuilder()
        .setColor(0xff9ebb)
        .setTitle('🌸 Welcome System Configured')
        .setDescription(
          `Animated welcome cards are now **active** for **${interaction.guild.name}**!\n\n` +
          `📺 **Channel:** ${targetChannel}\n` +
          `🤖 **Bot Name Shown:** **${botDisplayName}**\n` +
          `💡 Run \`/welcome test\` to preview the GIF card now. Change this bot's nickname in **${interaction.guild.name}** anytime to customize its displayed name.` +
          (missingPerms.length > 0
            ? `\n\n⚠️ **Missing Permissions in ${targetChannel}:** ${missingPerms.join(', ')}`
            : '')
        )
        .setFooter({ text: `${botDisplayName} • ${interaction.guild.name}`, iconURL: guildIcon })
        .setTimestamp();

      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (sub === 'test') {
      await interaction.deferReply();
      const targetUser = interaction.options.getUser('user') || interaction.user;
      const targetMember =
        (await interaction.guild.members.fetch(targetUser.id).catch(() => null)) ||
        interaction.member;

      const payload = await buildWelcomePayload(targetMember);
      return interaction.editReply(payload);
    }

    if (sub === 'status') {
      const cfg = getWelcomeConfig(interaction.guild.id);
      const isEnabled = Boolean(cfg && cfg.enabled && cfg.channelId);

      const embed = new EmbedBuilder()
        .setColor(isEnabled ? 0x57f287 : 0xed4245)
        .setTitle('🌸 Welcome System Status')
        .addFields(
          { name: '⚡ Status', value: isEnabled ? '✅ Enabled' : '❌ Disabled', inline: true },
          {
            name: '📺 Channel',
            value: cfg?.channelId ? `<#${cfg.channelId}>` : 'Not configured',
            inline: true,
          },
          { name: '🤖 Bot Name Shown', value: `**${botDisplayName}**`, inline: true }
        )
        .setDescription('Use `/welcome setup #channel` to configure or `/welcome test` to preview.')
        .setFooter({ text: `${botDisplayName} • ${interaction.guild.name}`, iconURL: guildIcon })
        .setTimestamp();

      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (sub === 'off') {
      disableWelcome(interaction.guild.id);
      const embed = new EmbedBuilder()
        .setColor(0xed4245)
        .setTitle('🛑 Welcome System Disabled')
        .setDescription(
          `Welcome messages have been turned off for **${interaction.guild.name}**.\n` +
          `Use \`/welcome setup\` anytime to turn them back on.`
        )
        .setFooter({ text: `${botDisplayName} • ${interaction.guild.name}`, iconURL: guildIcon })
        .setTimestamp();

      return interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },
};
