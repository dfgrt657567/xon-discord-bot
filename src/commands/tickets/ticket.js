const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ChannelType,
  PermissionFlagsBits,
} = require('discord.js');
const fs = require('fs');
const path = require('path');

const SELLER_ID = '1275094387906580574'; // 1060_m.m
const COUNT_FILE = path.join(__dirname, '..', '..', 'data', 'ticketCount.json');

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

// ─── Helpers: Ticket Counter ────────────────────────────────
function getNextTicketNumber() {
  try {
    if (!fs.existsSync(COUNT_FILE)) {
      fs.mkdirSync(path.dirname(COUNT_FILE), { recursive: true });
      fs.writeFileSync(COUNT_FILE, JSON.stringify({ count: 0 }, null, 2));
    }
    const data = JSON.parse(fs.readFileSync(COUNT_FILE, 'utf8'));
    data.count = (data.count || 0) + 1;
    fs.writeFileSync(COUNT_FILE, JSON.stringify(data, null, 2));
    return data.count;
  } catch (e) {
    console.error('Error with ticket count file:', e);
    return Math.floor(Math.random() * 1000) + 1;
  }
}

function getUserTicketChannel(guild, userId) {
  return guild.channels.cache.find(
    ch => ch.name.startsWith('ticket-') && ch.topic === userId
  );
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket')
    .setDescription('Ticket management commands')
    .addSubcommand(sub =>
      sub.setName('setup')
        .setDescription('Setup the ticket panel in this channel (Admin only)')
    )
    .addSubcommand(sub =>
      sub.setName('open')
        .setDescription('Open a new support or order ticket')
    )
    .addSubcommand(sub =>
      sub.setName('close')
        .setDescription('Close the current ticket')
    )
    .addSubcommand(sub =>
      sub.setName('add')
        .setDescription('Add a user to this ticket')
        .addUserOption(opt =>
          opt.setName('user').setDescription('User to add').setRequired(true)
        )
    )
    .addSubcommand(sub =>
      sub.setName('remove')
        .setDescription('Remove a user from this ticket')
        .addUserOption(opt =>
          opt.setName('user').setDescription('User to remove').setRequired(true)
        )
    ),

  cooldown: 5,

  async execute(interaction, client) {
    const sub = interaction.options.getSubcommand();
    if (sub === 'setup') return handleSetup(interaction);
    if (sub === 'open') return handleOpen(interaction);
    if (sub === 'close') return handleClose(interaction);
    if (sub === 'add') return handleAdd(interaction);
    if (sub === 'remove') return handleRemove(interaction);
  },

  // Called from interactionCreate.js for button clicks
  async handleButton(interaction, client, args) {
    const [type, productHint] = args;
    if (type === 'open') return handleOpen(interaction, productHint || null);
    if (type === 'close') return handleClose(interaction);
    if (type === 'confirm_close') return confirmClose(interaction);
    if (type === 'cancel') return interaction.update({ content: '❌ Ticket close cancelled.', embeds: [], components: [] });
  },

  // Called from interactionCreate.js for select menus
  async handleSelect(interaction, client, args) {
    const action = interaction.customId.split(':')[0];

    // Step 1: User selected a product
    if (action === 'ticket_product') {
      const selectedProductKey = interaction.values[0];
      const product = PRODUCTS[selectedProductKey];
      if (!product) return;

      // If general support, create ticket directly
      if (selectedProductKey === 'support' || product.plans.length === 0) {
        return createTicketChannel(interaction, client, selectedProductKey, null);
      }

      // If product with pricing, ask for plan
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

      return interaction.update({
        embeds: [embed],
        components: [row],
      });
    }

    // Step 2: User selected a plan
    if (action === 'ticket_plan') {
      const productKey = interaction.customId.split(':')[1];
      const planValue = interaction.values[0];
      return createTicketChannel(interaction, client, productKey, planValue);
    }
  },
};

// ─── /ticket setup ──────────────────────────────────────────
async function handleSetup(interaction) {
  if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
    return interaction.reply({
      embeds: [new EmbedBuilder().setColor(0xff0000).setDescription('❌ You need **Administrator** permissions to setup tickets.')],
      ephemeral: true,
    });
  }

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle('🎫 XON OFFICIAL • SUPPORT & BUY TICKETS')
    .setDescription(
      '**Open a ticket to purchase Internal Aimbot, Silent Aim, UID Bypass or request support!**\n\n' +
      '📌 **Step 1:** Click the **📩 Open Ticket** button below.\n' +
      '📌 **Step 2:** Select your product (**Internal Aimbot / Silent Aim / UID Bypass**).\n' +
      '📌 **Step 3:** Select your validity plan (**1 Day / 7 Days / 15 Days / Month / Lifetime**).\n' +
      '📌 **Step 4:** Your private ticket channel will be generated with order and pricing details!\n\n' +
      '> ⚡ **Fast Activation** • 🛠️ **24/7 Support** • 🔒 **Main ID Safe**'
    )
    .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
    .setFooter({ text: `${interaction.guild.name} • Ticket System` })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('ticket:open')
      .setLabel('📩 Open Ticket / Buy Now')
      .setStyle(ButtonStyle.Primary),
  );

  await interaction.channel.send({ embeds: [embed], components: [row] });
  await interaction.reply({ content: '✅ Ticket panel created successfully!', ephemeral: true });
}

// ─── /ticket open (Step 1: Product Selection) ───────────────
async function handleOpen(interaction, productHint = null) {
  const existing = getUserTicketChannel(interaction.guild, interaction.user.id);
  if (existing) {
    return interaction.reply({
      embeds: [
        new EmbedBuilder()
          .setColor(0xffa500)
          .setDescription(`⚠️ You already have an open ticket: ${existing}`)
      ],
      ephemeral: true,
    });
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
    .setDescription(
      'Which product would you like to purchase or get assistance with?\n\n' +
      'Please select an option from the dropdown menu below:'
    );

  await interaction.reply({
    embeds: [embed],
    components: [row],
    ephemeral: true,
  });
}

// ─── Create Ticket Channel (Step 3) ──────────────────────────
async function createTicketChannel(interaction, client, productKey, planValue) {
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

    // Find or create "Tickets" category
    let ticketCategory = interaction.guild.channels.cache.find(
      ch => ch.type === ChannelType.GuildCategory && ch.name.toLowerCase().includes('ticket')
    );

    if (!ticketCategory) {
      try {
        ticketCategory = await interaction.guild.channels.create({
          name: 'Tickets',
          type: ChannelType.GuildCategory,
        });
      } catch (catErr) {
        console.warn('Could not create Tickets category:', catErr.message);
      }
    }

    // Get sequential ticket counter starting from 1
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

    // Embed inside ticket channel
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
      new ButtonBuilder()
        .setCustomId('ticket:close')
        .setLabel('🔒 Close Ticket')
        .setStyle(ButtonStyle.Danger),
    ];
    if (!isNoxus) {
      actionButtons.push(
        new ButtonBuilder()
          .setLabel('💬 DM 1060_m.m')
          .setStyle(ButtonStyle.Link)
          .setURL(`https://discord.com/users/${SELLER_ID}`)
      );
    }
    const actionRow = new ActionRowBuilder().addComponents(actionButtons);

    await channel.send({
      content: isNoxus ? `${interaction.user}` : `${interaction.user} <@${SELLER_ID}>`,
      embeds: [ticketEmbed],
      components: [actionRow],
    });

    // Edit the ephemeral message in the interaction
    await interaction.editReply({
      embeds: [
        new EmbedBuilder()
          .setColor(0x57f287)
          .setDescription(`✅ **Ticket #${ticketNumber} Created Successfully!**\n\n👉 Click here to view: ${channel}`)
      ],
      components: [],
    });

    // Notify Seller 1060_m.m in DM (only outside NOXUS)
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
            new ButtonBuilder()
              .setLabel('🚀 Go To Ticket')
              .setStyle(ButtonStyle.Link)
              .setURL(`https://discord.com/channels/${interaction.guild.id}/${channel.id}`)
          );

          await seller.send({ embeds: [dmEmbed], components: [dmRow] }).catch(() => {});
        }
      } catch (err) {
        console.error('Could not DM seller:', err.message);
      }
    }
  } catch (err) {
    console.error('❌ Ticket creation error:', err);
    if (err.code === 50013) {
      return sendError('❌ I could not create the ticket channel. Please make sure I have **Manage Channels** and **Manage Roles** (or **Administrator**) permissions in this server, then try again.');
    }
    return sendError('❌ An unexpected error occurred while creating your ticket. Please try again later.');
  }
}

// ─── /ticket close ──────────────────────────────────────────
async function handleClose(interaction) {
  if (!interaction.channel.name.startsWith('ticket-')) {
    return interaction.reply({
      embeds: [new EmbedBuilder().setColor(0xff0000).setDescription('❌ This command can only be used inside a ticket channel.')],
      ephemeral: true,
    });
  }

  const confirmRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('ticket:confirm_close')
      .setLabel('✅ Yes, Close Ticket')
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId('ticket:cancel')
      .setLabel('❌ Cancel')
      .setStyle(ButtonStyle.Secondary),
  );

  await interaction.reply({
    embeds: [
      new EmbedBuilder()
        .setColor(0xffa500)
        .setTitle('⚠️ Close Ticket?')
        .setDescription('Are you sure you want to close this ticket? This action cannot be undone.')
    ],
    components: [confirmRow],
  });
}

async function confirmClose(interaction) {
  await interaction.update({
    embeds: [new EmbedBuilder().setColor(0xff0000).setDescription('🔒 Closing ticket in 5 seconds...')],
    components: [],
  });
  setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
}

// ─── /ticket add ────────────────────────────────────────────
async function handleAdd(interaction) {
  if (!interaction.channel.name.startsWith('ticket-')) {
    return interaction.reply({
      embeds: [new EmbedBuilder().setColor(0xff0000).setDescription('❌ This command can only be used inside a ticket channel.')],
      ephemeral: true,
    });
  }

  const user = interaction.options.getUser('user');
  await interaction.channel.permissionOverwrites.create(user, {
    ViewChannel: true,
    SendMessages: true,
    ReadMessageHistory: true,
  });

  await interaction.reply({
    embeds: [new EmbedBuilder().setColor(0x57f287).setDescription(`✅ Added ${user} to this ticket.`)]
  });
}

// ─── /ticket remove ─────────────────────────────────────────
async function handleRemove(interaction) {
  if (!interaction.channel.name.startsWith('ticket-')) {
    return interaction.reply({
      embeds: [new EmbedBuilder().setColor(0xff0000).setDescription('❌ This command can only be used inside a ticket channel.')],
      ephemeral: true,
    });
  }

  const user = interaction.options.getUser('user');
  await interaction.channel.permissionOverwrites.delete(user);

  await interaction.reply({
    embeds: [new EmbedBuilder().setColor(0x57f287).setDescription(`✅ Removed ${user} from this ticket.`)]
  });
}
