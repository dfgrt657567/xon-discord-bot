const {
  SlashCommandBuilder,
  EmbedBuilder,
  ChannelType,
  PermissionFlagsBits,
} = require('discord.js');
const { getVcConfig, updateVcConfig } = require('../../utils/vcConfig');
const { announceVoiceJoin, getSpokenDisplayName } = require('../../utils/vcAnnouncer');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('vc')
    .setDescription('Configure girl-voice VC welcome announcements (speaks Display Name)')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .setDMPermission(false)
    .addSubcommand(sub =>
      sub
        .setName('test')
        .setDescription('Join your current VC and test the girl-voice Display Name announcement')
    )
    .addSubcommand(sub =>
      sub
        .setName('voice')
        .setDescription('Select the girl voice and greeting style for VC joins')
        .addStringOption(opt =>
          opt
            .setName('preset')
            .setDescription('Choose girl voice')
            .setRequired(true)
            .addChoices(
              { name: 'Neerja — Indian Girl Voice (Default)', value: 'neerja' },
              { name: 'Jenny — US Girl Voice', value: 'jenny' },
              { name: 'Swara — Hindi Girl Voice', value: 'swara' }
            )
        )
        .addStringOption(opt =>
          opt
            .setName('phrase')
            .setDescription('Optional greeting text (use {name} for Display Name, default: Welcome, {name})')
            .setMaxLength(60)
            .setRequired(false)
        )
    )
    .addSubcommand(sub =>
      sub
        .setName('channel')
        .setDescription('Limit announcements to one VC, or leave empty for all VCs')
        .addChannelOption(opt =>
          opt
            .setName('vc')
            .setDescription('Voice channel (leave empty to allow all VCs)')
            .addChannelTypes(ChannelType.GuildVoice, ChannelType.GuildStageVoice)
            .setRequired(false)
        )
    )
    .addSubcommand(sub =>
      sub
        .setName('status')
        .setDescription('View VC voice-welcome settings for this server')
    )
    .addSubcommand(sub =>
      sub
        .setName('on')
        .setDescription('Enable VC girl-voice welcome announcements')
    )
    .addSubcommand(sub =>
      sub
        .setName('off')
        .setDescription('Disable VC voice announcements in this server')
    ),

  async execute(interaction) {
    if (!interaction.guild) {
      return interaction.reply({ content: '❌ This command can only be used inside a server.', ephemeral: true });
    }

    const hasPerm =
      interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild) ||
      interaction.memberPermissions?.has(PermissionFlagsBits.Administrator);
    if (!hasPerm) {
      return interaction.reply({ content: '❌ You need **Manage Server** permission to use `/vc`.', ephemeral: true });
    }

    const sub = interaction.options.getSubcommand();
    const me = interaction.guild.members.me || (await interaction.guild.members.fetchMe().catch(() => null));
    const botDisplayName = me?.displayName || interaction.client.user.username;
    const guildIcon = interaction.guild.iconURL({ dynamic: true }) || interaction.client.user.displayAvatarURL();

    if (sub === 'test') {
      const voiceChannel = interaction.member?.voice?.channel;
      if (!voiceChannel) {
        return interaction.reply({
          content: '🎧 Please join any **Voice Channel** first, then run `/vc test`!',
          ephemeral: true,
        });
      }

      await interaction.deferReply({ ephemeral: true });
      const res = await announceVoiceJoin(voiceChannel, interaction.member, { forceTest: true });
      if (!res.ok) {
        return interaction.editReply({
          content: `❌ Could not speak in ${voiceChannel}. Make sure I have **View Channel**, **Connect**, and **Speak** permissions!`,
        });
      }

      return interaction.editReply({
        content: `🔊 Joining ${voiceChannel} and speaking **"${res.text}"** in **${res.voiceLabel}** *(Display Name only: \`${getSpokenDisplayName(interaction.member)}\`)*!`,
      });
    }

    if (sub === 'voice') {
      const presetKey = interaction.options.getString('preset', true);
      const phrase = interaction.options.getString('phrase');
      const patch = { voiceKey: presetKey };
      if (phrase) {
        patch.phrase = phrase.includes('{name}') ? phrase : `${phrase}, {name}`;
      }
      const cfg = updateVcConfig(interaction.guild.id, patch);

      const embed = new EmbedBuilder()
        .setColor(0xff9ebb)
        .setTitle('🎙️ VC Girl Voice Updated')
        .setDescription(
          `👧 **Voice:** ${cfg.voiceLabel}\n` +
          `💬 **Greeting:** \`${cfg.phrase}\` *(speaks Display Name only)*`
        )
        .setFooter({ text: `${botDisplayName} • ${interaction.guild.name}`, iconURL: guildIcon })
        .setTimestamp();

      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (sub === 'channel') {
      const targetVc = interaction.options.getChannel('vc');
      const cfg = updateVcConfig(interaction.guild.id, { channelId: targetVc ? targetVc.id : null });

      return interaction.reply({
        content: cfg.channelId
          ? `✅ VC girl-voice welcome will now announce joins only in <#${cfg.channelId}>.`
          : '✅ VC girl-voice welcome is now active across **all Voice Channels** in this server.',
        ephemeral: true,
      });
    }

    if (sub === 'on' || sub === 'off') {
      const enabled = sub === 'on';
      const cfg = updateVcConfig(interaction.guild.id, { enabled });
      return interaction.reply({
        content: enabled
          ? `✅ VC girl-voice announcements **enabled** (${cfg.voiceLabel}).`
          : '🛑 VC girl-voice announcements **disabled** for this server.',
        ephemeral: true,
      });
    }

    if (sub === 'status') {
      const cfg = getVcConfig(interaction.guild.id);
      const embed = new EmbedBuilder()
        .setColor(cfg.enabled ? 0x57f287 : 0xed4245)
        .setTitle('🎙️ VC Girl-Voice Welcome Status')
        .addFields(
          { name: '⚡ Status', value: cfg.enabled ? '✅ Enabled' : '❌ Disabled', inline: true },
          { name: '👧 Voice', value: cfg.voiceLabel, inline: true },
          { name: '🔊 Channels', value: cfg.channelId ? `<#${cfg.channelId}>` : 'All Voice Channels', inline: true },
          { name: '💬 Greeting', value: `\`${cfg.phrase}\` *(Display Name only, never @username)*` }
        )
        .setFooter({ text: `${botDisplayName} • ${interaction.guild.name}`, iconURL: guildIcon })
        .setTimestamp();

      return interaction.reply({ embeds: [embed], ephemeral: true });
    }
  },
};
