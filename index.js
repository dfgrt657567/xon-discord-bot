const {
  Client,
  GatewayIntentBits,
  Collection,
  Partials,
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ChannelType,
  PermissionFlagsBits,
  Routes,
} = require('discord.js');
const { REST } = require('@discordjs/rest');
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const SELLER_ID = '1275094387906580574'; // 1060_m.m
const COUNT_FILE = path.join(__dirname, 'ticketCount.json');

// ─── Ticket Counter Helper ──────────────────────────────────
function getNextTicketNumber() {
  try {
    if (!fs.existsSync(COUNT_FILE)) {
      fs.writeFileSync(COUNT_FILE, JSON.stringify({ count: 0 }, null, 2));
    }
    const data = JSON.parse(fs.readFileSync(COUNT_FILE, 'utf8'));
    data.count = (data.count || 0) + 1;
    fs.writeFileSync(COUNT_FILE, JSON.stringify(data, null, 2));
    return data.count;
  } catch (e) {
    return Math.floor(Math.random() * 1000) + 1;
  }
}

function getUserTicketChannel(guild, userId) {
  return guild.channels.cache.find(
    ch => ch.name.startsWith('ticket-') && ch.topic === userId
  );
}

// ─── Products & Pricing Definition ──────────────────────────
const PRODUCTS = {
  aimbot: {
    label: '🎯 Internal Aimbot',
    description: 'Real Aimbot, ESP Line/Box, Main ID Safe',
    color: 0xff3333,
    plans: [
      { label: '🕐 1 Day — ₹30', value: '1d', price: '₹30', duration: '1 Day' },
      { label: '📅 15 Days — ₹319', value: '15d', price: '₹319', duration: '15 Days' },
      { label: '🗓️ 30 Days — ₹599', value: '30d', price: '₹599', duration: '30 Days' },
      { label: '🗿 Lifetime — ₹2199', value: 'life', price: '₹2199', duration: 'Lifetime' },
    ],
  },
  silent: {
    label: '🤫 Silent Aim',
    description: '0 Fake Damage, Speed, Location ESP, Safe',
    color: 0x00d26a,
    plans: [
      { label: '🕐 1 Day — ₹40', value: '1d', price: '₹40', duration: '1 Day' },
      { label: '📅 1 Week — ₹199', value: '7d', price: '₹199', duration: '1 Week' },
      { label: '🗓️ 1 Month — ₹599', value: '30d', price: '₹599', duration: '1 Month' },
      { label: '🗿 Lifetime — ₹2,999', value: 'life', price: '₹2,999', duration: 'Lifetime' },
    ],
  },
  bypass: {
    label: '⚡ UID Bypass',
    description: 'MSI & BlueStacks Stable Bypass, Safe',
    color: 0xffb703,
    plans: [
      { label: '🕐 1 Day — ₹59', value: '1d', price: '₹59', duration: '1 Day' },
      { label: '📅 7 Days — ₹199', value: '7d', price: '₹199', duration: '7 Days' },
      { label: '🗓️ 15 Days — ₹399', value: '15d', price: '₹399', duration: '15 Days' },
      { label: '📆 1 Month — ₹699', value: '30d', price: '₹699', duration: '1 Month' },
      { label: '🗿 Lifetime — ₹3999', value: 'life', price: '₹3999', duration: 'Lifetime' },
    ],
  },
  insta_likes: {
    label: '❤️ Instagram Likes',
    description: 'Real & Non-Drop Instagram Likes, Fast Delivery',
    color: 0xe1306c,
    plans: [
      { label: '❤️ 50 Likes — ₹45', value: '50_likes', price: '₹45', duration: '50 Likes' },
      { label: '❤️ 1,000 Likes — ₹80', value: '1k_likes', price: '₹80', duration: '1,000 Likes' },
      { label: '❤️ 1,500 Likes — ₹125', value: '1.5k_likes', price: '₹125', duration: '1,500 Likes' },
      { label: '❤️ 2,000 Likes — ₹165', value: '2k_likes', price: '₹165', duration: '2,000 Likes' },
      { label: '❤️ 10,000 Likes — ₹835', value: '10k_likes', price: '₹835', duration: '10,000 Likes' },
      { label: '❤️ 20,000 Likes — ₹1,665', value: '20k_likes', price: '₹1,665', duration: '20,000 Likes' },
    ],
  },
  insta_views: {
    label: '📸 Instagram Views',
    description: 'High Retention Instagram Reel & Video Views',
    color: 0x833ab4,
    plans: [
      { label: '🔥 10K Views — ₹53', value: '10k_views', price: '₹53', duration: '10K Views' },
      { label: '🔥 20K Views — ₹106', value: '20k_views', price: '₹106', duration: '20K Views' },
      { label: '🔥 30K Views — ₹159', value: '30k_views', price: '₹159', duration: '30K Views' },
      { label: '🔥 40K Views — ₹212', value: '40k_views', price: '₹212', duration: '40K Views' },
      { label: '🔥 50K Views — ₹265', value: '50k_views', price: '₹265', duration: '50K Views' },
      { label: '🚀 100K Views — ₹530', value: '100k_views', price: '₹530', duration: '100K Views' },
      { label: '🚀 200K Views — ₹1,060', value: '200k_views', price: '₹1,060', duration: '200K Views' },
      { label: '🚀 300K Views — ₹1,590', value: '300k_views', price: '₹1,590', duration: '300K Views' },
      { label: '🚀 400K Views — ₹2,120', value: '400k_views', price: '₹2,120', duration: '400K Views' },
      { label: '🚀 500K Views — ₹2,650', value: '500k_views', price: '₹2,650', duration: '500K Views' },
    ],
  },
  insta_comments: {
    label: '💬 Instagram Comments',
    description: 'High Quality Instagram Post Comments',
    color: 0xf77737,
    plans: [
      { label: '💬 10 Comments — ₹74', value: '10_comments', price: '₹74', duration: '10 Comments' },
      { label: '💬 100 Comments — ₹750', value: '100_comments', price: '₹750', duration: '100 Comments' },
      { label: '💬 1,000 Comments — ₹7,500', value: '1k_comments', price: '₹7,500', duration: '1,000 Comments' },
      { label: '💬 10,000 Comments — ₹75,000', value: '10k_comments', price: '₹75,000', duration: '10,000 Comments' },
    ],
  },
  chams: {
    label: '🔥 NOXUS — Chams DLL',
    description: 'Only-Location Chams DLL, MSI & BlueStacks, Lifetime Access',
    color: 0x00e5ff,
    noxusOnly: true,
    plans: [
      { label: '💎 Lifetime Access — ₹699', value: 'life', price: '₹699', duration: 'Lifetime' },
    ],
  },
  fps: {
    label: '🚀 FPS Booster — Permanent',
    description: 'FPS Booster EXE + PC Optimization File, Permanent Access',
    color: 0x7c3aed,
    noxusOnly: true,
    plans: [
      { label: '♾️ Permanent Access — ₹499', value: 'perm', price: '₹499', duration: 'Permanent' },
    ],
  },
  support: {
    label: '🛠️ General Support / Help',
    description: 'General questions, assistance or queries',
    color: 0x5865f2,
    plans: [],
  },
};

// ─── Create Client ──────────────────────────────────────────
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel, Partials.Message, Partials.Reaction],
});

client.commands = new Collection();
client.cooldowns = new Collection();

// ─── Define All Commands ────────────────────────────────────
const allCommands = [
  // 1. Help Command
  {
    data: new SlashCommandBuilder().setName('help').setDescription('Show all available commands'),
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
            name: '📊 Utility & Products',
            value: [
              '`/silentalm` — Send Silent Aim product info',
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
  },

  // 2. Serverinfo Command
  {
    data: new SlashCommandBuilder().setName('serverinfo').setDescription('Get information about this server'),
    async execute(interaction) {
      const { guild } = interaction;
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle(`📊 ${guild.name}`)
        .setThumbnail(guild.iconURL({ dynamic: true }))
        .addFields(
          { name: '🆔 Server ID', value: guild.id, inline: true },
          { name: '👑 Owner', value: `<@${guild.ownerId}>`, inline: true },
          { name: '👥 Members', value: `${guild.memberCount}`, inline: true },
          { name: '📺 Channels', value: `${guild.channels.cache.size}`, inline: true },
          { name: '🎭 Roles', value: `${guild.roles.cache.size}`, inline: true },
        )
        .setTimestamp();
      await interaction.reply({ embeds: [embed] });
    },
  },

  // 3. Userinfo Command
  {
    data: new SlashCommandBuilder()
      .setName('userinfo')
      .setDescription('Get information about a user')
      .addUserOption(opt => opt.setName('user').setDescription('User to lookup').setRequired(false)),
    async execute(interaction) {
      const member = interaction.options.getMember('user') ?? interaction.member;
      const user = member.user;
      const embed = new EmbedBuilder()
        .setColor(member.displayHexColor || 0x5865f2)
        .setTitle(`👤 ${user.username}`)
        .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 256 }))
        .addFields(
          { name: '🆔 User ID', value: user.id, inline: true },
          { name: '🤖 Bot?', value: user.bot ? 'Yes' : 'No', inline: true },
          { name: '📅 Joined Server', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true },
        )
        .setTimestamp();
      await interaction.reply({ embeds: [embed] });
    },
  },

  // 4. Ban Command
  {
    data: new SlashCommandBuilder()
      .setName('ban')
      .setDescription('Ban a member from the server')
      .addUserOption(opt => opt.setName('user').setDescription('User to ban').setRequired(true))
      .addStringOption(opt => opt.setName('reason').setDescription('Reason').setRequired(false))
      .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
    async execute(interaction) {
      const target = interaction.options.getMember('user');
      const reason = interaction.options.getString('reason') ?? 'No reason provided';
      if (!target) return interaction.reply({ content: '❌ User not found.', ephemeral: true });
      if (!target.bannable) return interaction.reply({ content: '❌ Cannot ban this user.', ephemeral: true });
      await target.ban({ reason });
      await interaction.reply({ content: `🔨 Banned ${target.user.tag}. Reason: ${reason}` });
    },
  },

  // 5. Kick Command
  {
    data: new SlashCommandBuilder()
      .setName('kick')
      .setDescription('Kick a member from the server')
      .addUserOption(opt => opt.setName('user').setDescription('User to kick').setRequired(true))
      .addStringOption(opt => opt.setName('reason').setDescription('Reason').setRequired(false))
      .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
    async execute(interaction) {
      const target = interaction.options.getMember('user');
      const reason = interaction.options.getString('reason') ?? 'No reason provided';
      if (!target) return interaction.reply({ content: '❌ User not found.', ephemeral: true });
      if (!target.kickable) return interaction.reply({ content: '❌ Cannot kick this user.', ephemeral: true });
      await target.kick(reason);
      await interaction.reply({ content: `👢 Kicked ${target.user.tag}. Reason: ${reason}` });
    },
  },

  // 6. Timeout Command
  {
    data: new SlashCommandBuilder()
      .setName('timeout')
      .setDescription('Timeout a member')
      .addUserOption(opt => opt.setName('user').setDescription('User to timeout').setRequired(true))
      .addIntegerOption(opt => opt.setName('minutes').setDescription('Minutes').setRequired(true))
      .addStringOption(opt => opt.setName('reason').setDescription('Reason').setRequired(false))
      .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
    async execute(interaction) {
      const target = interaction.options.getMember('user');
      const minutes = interaction.options.getInteger('minutes');
      const reason = interaction.options.getString('reason') ?? 'No reason';
      if (!target || !target.moderatable) return interaction.reply({ content: '❌ Cannot timeout user.', ephemeral: true });
      await target.timeout(minutes * 60 * 1000, reason);
      await interaction.reply({ content: `⏱️ Timed out ${target.user.tag} for ${minutes} mins.` });
    },
  },

  // 7. Warn Command
  {
    data: new SlashCommandBuilder()
      .setName('warn')
      .setDescription('Warn a member')
      .addUserOption(opt => opt.setName('user').setDescription('User to warn').setRequired(true))
      .addStringOption(opt => opt.setName('reason').setDescription('Reason').setRequired(true))
      .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
    async execute(interaction) {
      const target = interaction.options.getMember('user');
      const reason = interaction.options.getString('reason');
      if (!target) return interaction.reply({ content: '❌ User not found.', ephemeral: true });
      await target.send(`⚠️ Warning from ${interaction.guild.name}: ${reason}`).catch(() => {});
      await interaction.reply({ content: `⚠️ Warned ${target.user.tag}: ${reason}` });
    },
  },

  // 8. Silent Aim Command
  {
    data: new SlashCommandBuilder().setName('silentalm').setDescription('Send Silent Aim product info embed'),
    async execute(interaction) {
      const embed = new EmbedBuilder()
        .setColor(0x00d26a)
        .setAuthor({ name: 'XON Official', iconURL: interaction.guild.iconURL({ dynamic: true }) })
        .setTitle('🎯 SILENT AIM • MAIN ID SAFE')
        .setDescription(
          '📌 **PREMIUM FEATURES**\n```diff\n+ Silent Aim (0 Fake Damage)\n+ Location ESP\n+ ESP Line\n+ ESP Health\n+ ESP Weapon\n+ ESP Skeleton\n+ Speed\n+ Main ID Safe\n+ Smooth Performance\n+ Fast Injection\n```\n' +
          '💰 **PRICE LIST**\n```ini\n🕐 1 Day       ➜  ₹40\n📅 1 Week      ➜  ₹249\n🗓️ 1 Month     ➜  ₹499\n🗿 Lifetime    ➜  ₹3499\n```\n' +
          '> ⚡ **Fast Activation** • 🛠️ **24/7 Support** • 🔒 **Main ID Supported**'
        )
        .setFooter({ text: 'XON Official • DM: 1060_m.m to purchase' })
        .setTimestamp();

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('buy_silent').setLabel('🛒 Buy Now (DM: 1060_m.m)').setStyle(ButtonStyle.Success),
        new ButtonBuilder().setCustomId('ticket:open').setLabel('🎫 Open Ticket').setStyle(ButtonStyle.Primary),
      );

      await interaction.channel.send({ embeds: [embed], components: [row] });
      await interaction.reply({ content: '✅ Embed sent!', ephemeral: true });
    },
  },

  // 9. Ticket Command
  {
    data: new SlashCommandBuilder()
      .setName('ticket')
      .setDescription('Ticket management commands')
      .addSubcommand(sub => sub.setName('setup').setDescription('Setup the ticket panel in this channel (Admin only)'))
      .addSubcommand(sub => sub.setName('open').setDescription('Open a new support or order ticket'))
      .addSubcommand(sub => sub.setName('close').setDescription('Close the current ticket'))
      .addSubcommand(sub => sub.setName('add').setDescription('Add user to ticket').addUserOption(o => o.setName('user').setDescription('User').setRequired(true)))
      .addSubcommand(sub => sub.setName('remove').setDescription('Remove user from ticket').addUserOption(o => o.setName('user').setDescription('User').setRequired(true))),
    async execute(interaction) {
      const sub = interaction.options.getSubcommand();
      if (sub === 'setup') return handleTicketSetup(interaction);
      if (sub === 'open') return handleTicketOpen(interaction);
      if (sub === 'close') return handleTicketClose(interaction);
      if (sub === 'add') {
        const u = interaction.options.getUser('user');
        await interaction.channel.permissionOverwrites.create(u, { ViewChannel: true, SendMessages: true });
        return interaction.reply({ content: `✅ Added ${u} to ticket.` });
      }
      if (sub === 'remove') {
        const u = interaction.options.getUser('user');
        await interaction.channel.permissionOverwrites.delete(u);
        return interaction.reply({ content: `✅ Removed ${u} from ticket.` });
      }
    },
  },
];

// Register in client.commands collection
for (const cmd of allCommands) {
  client.commands.set(cmd.data.name, cmd);
}

// ─── Ticket Helper Functions ────────────────────────────────
async function handleTicketSetup(interaction) {
  if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
    return interaction.reply({ content: '❌ You need Administrator permission.', ephemeral: true });
  }

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle('🎫 XON OFFICIAL • SUPPORT & BUY TICKETS')
    .setDescription(
      '**Open a ticket to purchase Internal Aimbot, Silent Aim, UID Bypass or request support!**\n\n' +
      '📌 **Step 1:** Click the **📩 Open Ticket** button below.\n' +
      '📌 **Step 2:** Choose your product (**Internal Aimbot / Silent Aim / UID Bypass**).\n' +
      '📌 **Step 3:** Select your validity plan (**1 Day / 7 Days / 15 Days / Month / Lifetime**).\n' +
      '📌 **Step 4:** Your private ticket channel will be generated with order and pricing details!\n\n' +
      '> ⚡ **Fast Activation** • 🛠️ **24/7 Support** • 🔒 **Main ID Safe**'
    )
    .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
    .setFooter({ text: `${interaction.guild.name} • Ticket System` })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket:open').setLabel('📩 Open Ticket / Buy Now').setStyle(ButtonStyle.Primary)
  );

  await interaction.channel.send({ embeds: [embed], components: [row] });
  await interaction.reply({ content: '✅ Ticket panel created successfully!', ephemeral: true });
}

async function handleTicketOpen(interaction, productHint = null) {
  const existing = getUserTicketChannel(interaction.guild, interaction.user.id);
  if (existing) {
    return interaction.reply({ content: `⚠️ You already have an open ticket: ${existing}`, ephemeral: true });
  }

  // NOXUS server: Dedicated single-product ticket flow based on channel/button
  if (interaction.guildId === '1410262377865154692') {
    const NOXUS_CHANNEL_PRODUCT = {
      '1575076906435608721': 'chams', // 💠│only-location
      '1578415355972427806': 'fps',   // 💠│fps-booster
    };
    const productKey = (productHint && PRODUCTS[productHint])
      ? productHint
      : (NOXUS_CHANNEL_PRODUCT[interaction.channelId] || 'silent');
    const product = PRODUCTS[productKey];
    const planOptions = product.plans.map(p => ({
      label: p.label,
      value: p.value,
      description: `Price: ${p.price} for ${p.duration}`,
    }));

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId(`ticket_plan:${productKey}`)
      .setPlaceholder(`⏱️ Select ${product.label} Plan...`)
      .addOptions(planOptions);

    const row = new ActionRowBuilder().addComponents(selectMenu);

    const planListText = product.plans.map(p => `• **${p.duration}** ➜ ${p.price}`).join('\n');
    const embed = new EmbedBuilder()
      .setColor(product.color)
      .setTitle(`NOXUS • ${product.label}`)
      .setDescription(
        'Select your plan below to create your private order ticket:\n\n' +
        `${planListText}\n\n` +
        '👇 Choose your plan:'
      );

    return interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
  }

  const productOptions = Object.entries(PRODUCTS)
    .filter(([, item]) => !item.noxusOnly)
    .map(([key, item]) => ({
      label: item.label,
      value: key,
      description: item.description,
    }));

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('ticket_product')
    .setPlaceholder('📦 Select Product or Service...')
    .addOptions(productOptions);

  const row = new ActionRowBuilder().addComponents(selectMenu);

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle('🎫 Select Product / Service')
    .setDescription('Which product would you like to purchase or get assistance with?\n\nPlease select an option below:');

  await interaction.reply({ embeds: [embed], components: [row], ephemeral: true });
}

async function handleTicketClose(interaction) {
  if (!interaction.channel.name.startsWith('ticket-')) {
    return interaction.reply({ content: '❌ Can only be used inside a ticket channel.', ephemeral: true });
  }

  const confirmRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket:confirm_close').setLabel('✅ Yes, Close Ticket').setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId('ticket:cancel').setLabel('❌ Cancel').setStyle(ButtonStyle.Secondary),
  );

  await interaction.reply({
    embeds: [new EmbedBuilder().setColor(0xffa500).setTitle('⚠️ Close Ticket?').setDescription('Are you sure you want to close this ticket?')],
    components: [confirmRow],
  });
}

async function createTicketChannel(interaction, productKey, planValue) {
  const product = PRODUCTS[productKey] || PRODUCTS.support;
  const plan = product.plans ? product.plans.find(p => p.value === planValue) : null;
  const isNoxus = interaction.guildId === '1410262377865154692';

  const sendError = async message => {
    const payload = { content: message, embeds: [], components: [], ephemeral: true };
    if (interaction.deferred || interaction.replied) {
      return interaction.editReply({ content: message, embeds: [], components: [] }).catch(() => {});
    }
    return interaction.reply(payload).catch(() => {});
  };

  await interaction.deferUpdate().catch(() => {});

  try {
    const me = interaction.guild.members.me || await interaction.guild.members.fetchMe();
    if (!me.permissions.has(PermissionFlagsBits.ManageChannels)) {
      return sendError('❌ I could not create the ticket channel. Please make sure I have the **Manage Channels** (or **Administrator**) permission in this server, then try again.');
    }

    let ticketCategory = interaction.guild.channels.cache.find(
      ch => ch.type === ChannelType.GuildCategory && ch.name.toLowerCase().includes('ticket')
    );
    if (!ticketCategory) {
      try {
        ticketCategory = await interaction.guild.channels.create({ name: 'Tickets', type: ChannelType.GuildCategory });
      } catch (catErr) {
        console.warn('Could not create Tickets category:', catErr.message);
      }
    }

    const ticketNumber = getNextTicketNumber();
    const ticketNumStr = String(ticketNumber).padStart(4, '0');

    const allowPerms = [
      PermissionFlagsBits.ViewChannel,
      PermissionFlagsBits.SendMessages,
      PermissionFlagsBits.ReadMessageHistory,
      PermissionFlagsBits.AttachFiles,
    ];

    const overwriteIds = new Set();
    const overwrites = [
      { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
      { id: interaction.user.id, allow: allowPerms },
      { id: client.user.id, allow: [...allowPerms, PermissionFlagsBits.ManageChannels] },
    ];
    overwriteIds.add(interaction.guild.id);
    overwriteIds.add(interaction.user.id);
    overwriteIds.add(client.user.id);

    if (!isNoxus) {
      try {
        const sellerMember = interaction.guild.members.cache.get(SELLER_ID) || await interaction.guild.members.fetch(SELLER_ID).catch(() => null);
        if (sellerMember && !overwriteIds.has(sellerMember.id)) {
          overwriteIds.add(sellerMember.id);
          overwrites.push({ id: sellerMember.id, allow: allowPerms });
        }
      } catch (e) {}
    }

    const staffRoles = interaction.guild.roles.cache.filter(
      r => r.id !== interaction.guild.id && !r.managed && (
        r.permissions.has(PermissionFlagsBits.Administrator) ||
        r.permissions.has(PermissionFlagsBits.ManageChannels) ||
        r.name.toLowerCase().includes('staff') ||
        r.name.toLowerCase().includes('owner')
      )
    );
    for (const role of staffRoles.values()) {
      if (!overwriteIds.has(role.id)) {
        overwriteIds.add(role.id);
        overwrites.push({ id: role.id, allow: allowPerms });
      }
    }

    const channelOptions = {
      name: `ticket-${ticketNumStr}`,
      type: ChannelType.GuildText,
      topic: interaction.user.id,
      permissionOverwrites: overwrites,
    };
    if (ticketCategory && ticketCategory.permissionsFor(me)?.has(PermissionFlagsBits.ManageChannels)) {
      channelOptions.parent = ticketCategory.id;
    }

    const channel = await interaction.guild.channels.create(channelOptions);

    const ticketEmbed = new EmbedBuilder()
      .setColor(product.color)
      .setTitle(`🎫 Ticket #${ticketNumber} • ${product.label}`)
      .setDescription(
        `Hello ${interaction.user}! 👋 Welcome to your ticket.\n\n` +
        (isNoxus
          ? `Support staff will assist you shortly.\n`
          : `Staff / Seller <@${SELLER_ID}> (\`1060_m.m\`) will assist you shortly.\n`) +
        (plan ? `> 💳 **Please send your payment screenshot here for fast activation.**` : `> Please describe your issue or question in detail.`)
      )
      .addFields(
        { name: '👤 Customer', value: `${interaction.user.tag} (<@${interaction.user.id}>)`, inline: true },
        { name: '📦 Product', value: product.label, inline: true },
        ...(plan ? [
          { name: '⏱️ Selected Plan', value: plan.duration, inline: true },
          { name: '💰 Price', value: `**${plan.price}**`, inline: true },
        ] : []),
        { name: '📌 Order Status', value: '⏳ Awaiting Staff / Payment', inline: true },
      )
      .setFooter({ text: `Ticket #${ticketNumber} • ${interaction.guild.name}` })
      .setTimestamp();

    const actionButtons = [
      new ButtonBuilder().setCustomId('ticket:close').setLabel('🔒 Close Ticket').setStyle(ButtonStyle.Danger),
    ];
    if (!isNoxus) {
      actionButtons.push(
        new ButtonBuilder().setLabel('💬 DM 1060_m.m').setStyle(ButtonStyle.Link).setURL(`https://discord.com/users/${SELLER_ID}`)
      );
    }
    const actionRow = new ActionRowBuilder().addComponents(actionButtons);

    await channel.send({ content: isNoxus ? `${interaction.user}` : `${interaction.user} <@${SELLER_ID}>`, embeds: [ticketEmbed], components: [actionRow] });

    await interaction.editReply({
      embeds: [new EmbedBuilder().setColor(0x57f287).setDescription(`✅ **Ticket #${ticketNumber} Created Successfully!**\n\n👉 Click here: ${channel}`)],
      components: [],
    });

    if (!isNoxus) {
      try {
        const seller = await client.users.fetch(SELLER_ID);
        if (seller) {
          const dmEmbed = new EmbedBuilder()
            .setColor(product.color)
            .setTitle(`🔔 New Ticket #${ticketNumber} Opened!`)
            .setDescription(
              `👤 **Customer:** ${interaction.user.tag} (<@${interaction.user.id}>)\n` +
              `📦 **Product:** ${product.label}\n` +
              (plan ? `⏱️ **Plan:** ${plan.duration}\n💰 **Price:** ${plan.price}\n` : '') +
              `📺 **Channel:** <#${channel.id}>`
            )
            .setTimestamp();

          const dmRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setLabel('🚀 Go To Ticket').setStyle(ButtonStyle.Link).setURL(`https://discord.com/channels/${interaction.guild.id}/${channel.id}`)
          );
          await seller.send({ embeds: [dmEmbed], components: [dmRow] }).catch(() => {});
        }
      } catch (err) {}
    }
  } catch (err) {
    console.error('❌ Ticket creation error:', err);
    if (err.code === 50013) {
      return sendError('❌ I could not create the ticket channel. Please make sure I have **Manage Channels** and **Manage Roles** (or **Administrator**) permissions in this server, then try again.');
    }
    return sendError('❌ An unexpected error occurred while creating your ticket. Please try again later.');
  }
}

// ─── Interaction Handler ────────────────────────────────────
client.on('interactionCreate', async interaction => {
  // 1. Slash commands
  if (interaction.isChatInputCommand()) {
    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
      await command.execute(interaction);
    } catch (err) {
      console.error(err);
      const errReply = { content: '❌ An error occurred while executing this command.', ephemeral: true };
      if (interaction.replied || interaction.deferred) await interaction.followUp(errReply);
      else await interaction.reply(errReply);
    }
  }

  // 2. Button interactions
  if (interaction.isButton()) {
    try {
      const id = interaction.customId;

      if (id.startsWith('buy')) {
        const buyEmbed = new EmbedBuilder()
          .setColor(0x57f287)
          .setTitle('🛒 Purchase / Order')
          .setDescription(
            `To complete your purchase, please send a direct message (DM) to:\n\n` +
            `👤 **Seller:** <@${SELLER_ID}> (\`1060_m.m\`)\n\n` +
            `Click the button below to open direct chat instantly:`
          )
          .setTimestamp();

        const linkRow = new ActionRowBuilder().addComponents(
          new ButtonBuilder().setLabel('💬 Direct Message 1060_m.m').setStyle(ButtonStyle.Link).setURL(`https://discord.com/users/${SELLER_ID}`)
        );

        await interaction.reply({ embeds: [buyEmbed], components: [linkRow], ephemeral: true });

        try {
          const seller = await client.users.fetch(SELLER_ID);
          if (seller) {
            const alert = new EmbedBuilder()
              .setColor(0xffaa00)
              .setTitle('🔔 New Buyer Clicked Buy Now!')
              .setDescription(`👤 **Buyer:** ${interaction.user.tag} (<@${interaction.user.id}>)\n📺 **Channel:** <#${interaction.channelId}>`)
              .setTimestamp();
            await seller.send({ embeds: [alert] }).catch(() => {});
          }
        } catch (e) {}
        return;
      }

      if (id === 'ticket:open' || id.startsWith('ticket:open:')) {
        const productHint = id.split(':')[2] || null;
        return await handleTicketOpen(interaction, productHint);
      }
      if (id === 'ticket:close') return await handleTicketClose(interaction);
      if (id === 'ticket:confirm_close') {
        await interaction.update({ embeds: [new EmbedBuilder().setColor(0xff0000).setDescription('🔒 Closing ticket in 5 seconds...')], components: [] });
        setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
        return;
      }
      if (id === 'ticket:cancel') {
        return await interaction.update({ content: '❌ Ticket close cancelled.', embeds: [], components: [] });
      }
    } catch (err) {
      console.error('❌ Button interaction error:', err);
      const errReply = { content: '❌ Something went wrong handling this button. Please try again.', ephemeral: true };
      if (interaction.replied || interaction.deferred) await interaction.followUp(errReply).catch(() => {});
      else await interaction.reply(errReply).catch(() => {});
    }
  }

  // 3. String Select Menu interactions
  if (interaction.isStringSelectMenu()) {
    try {
      const id = interaction.customId;

      if (id === 'ticket_product') {
        const selectedProductKey = interaction.values[0];
        const product = PRODUCTS[selectedProductKey];
        if (!product) return;

        if (selectedProductKey === 'support' || product.plans.length === 0) {
          return await createTicketChannel(interaction, selectedProductKey, null);
        }

        const planOptions = product.plans.map(p => ({
          label: p.label,
          value: p.value,
          description: `Price: ${p.price} for ${p.duration}`,
        }));

        const planMenu = new StringSelectMenuBuilder()
          .setCustomId(`ticket_plan:${selectedProductKey}`)
          .setPlaceholder('💰 Select Duration / Plan...')
          .addOptions(planOptions);

        const row = new ActionRowBuilder().addComponents(planMenu);
        const embed = new EmbedBuilder()
          .setColor(product.color)
          .setTitle(`${product.label} — Select Plan`)
          .setDescription(`You selected **${product.label}**.\n\nPlease choose your preferred duration plan from the menu below:`);

        return await interaction.update({ embeds: [embed], components: [row] });
      }

      if (id.startsWith('ticket_plan:')) {
        const productKey = id.split(':')[1];
        const planValue = interaction.values[0];
        return await createTicketChannel(interaction, productKey, planValue);
      }
    } catch (err) {
      console.error('❌ Select menu interaction error:', err);
      const errReply = { content: '❌ Something went wrong processing your selection. Please try again.', ephemeral: true };
      if (interaction.replied || interaction.deferred) await interaction.followUp(errReply).catch(() => {});
      else await interaction.reply(errReply).catch(() => {});
    }
  }
});

// ─── Guild Join Log ───────────────────────────────────────
client.on('guildCreate', async guild => {
  console.log(`📥 Joined new server: ${guild.name} (${guild.id}) — ${guild.memberCount} members`);
});

// ─── Member Welcome Event ───────────────────────────────────
const WELCOME_CHANNEL_ID = '1413956596639207550'; // 👋・welcome
const TEMPLATE_PATH = path.join(__dirname, 'src', 'assets', 'welcome_template.jpg');

client.on('guildMemberAdd', async member => {
  if (process.env.GUILD_ID && member.guild.id !== process.env.GUILD_ID) return;

  try {
    const channel = member.guild.channels.cache.get(WELCOME_CHANNEL_ID);
    if (!channel) return;

    const memberNumStr = String(member.guild.memberCount).padStart(4, '0');
    let attachment = null;

    if (fs.existsSync(TEMPLATE_PATH)) {
      try {
        const { createCanvas, loadImage } = require('@napi-rs/canvas');
        const bg = await loadImage(TEMPLATE_PATH);
        const canvas = createCanvas(bg.width, bg.height);
        const ctx = canvas.getContext('2d');

        // 1. Draw Template Background
        ctx.drawImage(bg, 0, 0);

        // 2. Erase any placeholder traces cleanly (matching dark background)
        ctx.save();
        ctx.fillStyle = '#020612';
        // Erase circle inner area
        ctx.beginPath();
        ctx.arc(174, 292, 38.5, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fill();

        // Erase username area
        ctx.fillRect(236, 280, 194, 22);

        // Erase pill member area
        ctx.fillRect(242, 305, 134, 29);
        ctx.restore();

        // 3. Draw dynamic user Avatar inside glowing circle
        const cx = 174, cy = 292, r = 38.5;
        try {
          const avatarUrl = member.user.displayAvatarURL({ extension: 'png', size: 128 });
          const avatarImg = await loadImage(avatarUrl);

          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(avatarImg, cx - r, cy - r, r * 2, r * 2);
          ctx.restore();

          // Glowing cyan ring around avatar
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.strokeStyle = '#00f0ff';
          ctx.lineWidth = 2.5;
          ctx.shadowColor = '#00f0ff';
          ctx.shadowBlur = 10;
          ctx.stroke();
          ctx.restore();
        } catch (e) {
          console.error('Avatar load error:', e.message);
        }

        // 4. Draw dynamic Username cleanly
        const username = member.user.username.length > 15
          ? member.user.username.slice(0, 15) + '...'
          : member.user.username;

        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText('@' + username, 244, 292);
        ctx.restore();

        // 5. Draw dynamic Member Number cleanly centered in pill
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#00f0ff';
        ctx.font = 'bold 11px Arial, sans-serif';
        ctx.shadowColor = '#00f0ff';
        ctx.shadowBlur = 6;
        ctx.fillText('MEMBER #' + memberNumStr, 308, 320);
        ctx.restore();

        const buffer = canvas.toBuffer('image/jpeg');
        const { AttachmentBuilder } = require('discord.js');
        attachment = new AttachmentBuilder(buffer, { name: 'welcome_card.jpg' });
      } catch (err) {
        const { AttachmentBuilder } = require('discord.js');
        attachment = new AttachmentBuilder(TEMPLATE_PATH, { name: 'welcome_card.jpg' });
      }
    }

    const welcomeEmbed = new EmbedBuilder()
      .setColor(0x00f0ff) // Neon Electric Cyan
      .setTitle('⚡ WELCOME TO XON OFFICIAL!')
      .setDescription(
        `Welcome ${member} to the server!\n` +
        `You are our **#${memberNumStr}** member. Enjoy your stay! 🎉`
      );

    const files = [];
    if (attachment) {
      welcomeEmbed.setImage('attachment://welcome_card.jpg');
      files.push(attachment);
    }

    await channel.send({
      content: `Hey ${member}, welcome to **${member.guild.name}**! 👋`,
      embeds: [welcomeEmbed],
      files: files,
    });
  } catch (err) {
    console.error('Welcome event error:', err);
  }
});

// ─── Error Resilience (Prevent crashes on transient network errors) ───
process.on('unhandledRejection', err => {
  console.error('Unhandled Promise Rejection:', err?.message || err);
});

// ─── Web Server & Health Check (Immediate bind for Render) ───────────
const app = express();
app.use(cors());
app.use(express.json());
if (fs.existsSync(path.join(__dirname, 'dashboard', 'public'))) {
  app.use(express.static(path.join(__dirname, 'dashboard', 'public')));
}

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    botOnline: client.isReady(),
    guilds: client.guilds.cache.size,
    uptime: Math.floor(process.uptime()),
  });
});

app.get('/api/info', (req, res) => {
  if (!client.isReady()) return res.status(503).json({ error: 'Bot starting up...' });
  const guild = client.guilds.cache.get(process.env.GUILD_ID) || client.guilds.cache.first();
  res.json({
    botName: client.user.tag,
    botAvatar: client.user.displayAvatarURL(),
    guildName: guild?.name,
    guildIcon: guild?.iconURL({ dynamic: true }),
    memberCount: guild?.memberCount ?? 0,
    channelCount: guild ? guild.channels.cache.filter(c => c.type === 0).size : 0,
  });
});

app.get('/api/channels', (req, res) => {
  if (!client.isReady()) return res.status(503).json({ error: 'Bot starting up...' });
  const guild = client.guilds.cache.get(process.env.GUILD_ID) || client.guilds.cache.first();
  if (!guild) return res.status(404).json({ error: 'Guild not found' });
  const channels = guild.channels.cache
    .filter(ch => ch.type === 0)
    .map(ch => ({ id: ch.id, name: ch.name, category: ch.parent ? ch.parent.name : 'No Category' }));
  res.json(channels);
});

app.post('/api/send', async (req, res) => {
  if (!client.isReady()) return res.status(503).json({ error: 'Bot starting up...' });
  try {
    const { channelId, content, embed } = req.body;
    const channel = client.channels.cache.get(channelId);
    if (!channel) return res.status(404).json({ error: 'Channel not found' });
    const payload = {};
    if (content) payload.content = content;
    if (embed && embed.title) {
      const emb = new EmbedBuilder().setTitle(embed.title);
      if (embed.description) emb.setDescription(embed.description);
      if (embed.color) emb.setColor(embed.color);
      if (embed.footer) emb.setFooter({ text: embed.footer });
      emb.setTimestamp();
      payload.embeds = [emb];
    }
    await channel.send(payload);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || process.env.SERVER_PORT || 3000;
const HOST = '0.0.0.0';
app.listen(PORT, HOST, () => {
  console.log(`🌐 Dashboard & Health server listening at: http://${HOST}:${PORT}`);
});

// ─── Ready Event & Command Registration ─────────────────────
client.once('ready', async () => {
  console.log('');
  console.log('╔══════════════════════════════════════╗');
  console.log(`║  🤖 Bot Online: ${client.user.tag.padEnd(21)}║`);
  console.log(`║  📡 Servers: ${String(client.guilds.cache.size).padEnd(25)}║`);
  console.log(`║  👥 Users: ${String(client.users.cache.size).padEnd(27)}║`);
  console.log('╚══════════════════════════════════════╝');
  console.log('');

  client.user.setPresence({
    activities: [{ name: '/help | Tickets & Products', type: 3 }],
    status: 'online',
  });

  // Register commands to all active guilds
  try {
    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
    const commandPayload = allCommands.map(c => c.data.toJSON());
    for (const [guildId, guild] of client.guilds.cache) {
      console.log(`🔄 Registering ${commandPayload.length} slash commands to: ${guild.name} (${guildId})`);
      await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, guildId), { body: commandPayload });
      console.log(`✅ Slash commands active in ${guild.name}!`);
    }
  } catch (error) {
    console.error('❌ Error registering slash commands:', error);
  }
});

if (!process.env.DISCORD_TOKEN) {
  console.error('❌ DISCORD_TOKEN environment variable is missing! Set it in .env or Render Environment Variables.');
} else {
  client.login(process.env.DISCORD_TOKEN).catch(err => {
    console.error('❌ Failed to login to Discord:', err.message);
  });
}
