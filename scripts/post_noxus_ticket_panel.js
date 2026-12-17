// -*- coding: utf-8 -*-
require('dotenv').config();
const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionsBitField,
} = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});

const NOXUS_GUILD_ID = '1410262377865154692';
const TICKET_CHANNEL_ID = '1582848130854944990'; // 🎟️│create・ticket

client.once('clientReady', async () => {
  const guild = await client.guilds.fetch(NOXUS_GUILD_ID);
  const me = await guild.members.fetch({ user: client.user.id, force: true });
  console.log('Bot Permissions in NOXUS -> Admin:', me.permissions.has(PermissionsBitField.Flags.Administrator), '| ManageChannels:', me.permissions.has(PermissionsBitField.Flags.ManageChannels), '| ManageRoles:', me.permissions.has(PermissionsBitField.Flags.ManageRoles));

  const ticketChannel = guild.channels.cache.get(TICKET_CHANNEL_ID);
  if (!ticketChannel) {
    console.error('Ticket channel not found!');
    process.exit(1);
  }

  // Clean old bot messages in create-ticket channel
  const existingMsgs = await ticketChannel.messages.fetch({ limit: 10 }).catch(() => null);
  if (existingMsgs) {
    for (const msg of existingMsgs.values()) {
      if (msg.author.id === client.user.id) {
        await msg.delete().catch(() => {});
      }
    }
  }

  const guildIcon = guild.iconURL({ dynamic: true }) || undefined;

  const ticketEmbed = new EmbedBuilder()
    .setColor(0x00d26a) // NOXUS Neon Green / Silent Aim theme
    .setAuthor({
      name: 'NOXUS • TICKET SYSTEM',
      iconURL: guildIcon,
    })
    .setTitle('🎫 NOXUS • SUPPORT & BUY TICKETS')
    .setDescription(
      '**Welcome to NOXUS Ticket Support!**\n' +
      'Open a private ticket to purchase or get instant support.\n\n' +
      '📌 **Step 1:** Click the **Open Ticket / Buy Now** button below.\n' +
      '📌 **Step 2:** Select your plan to create your private ticket.\n' +
      '📌 **Step 3:** Our support staff will assist you shortly!\n\n' +
      '> ⚡ **Instant Key Activation** • 🛠️ **24/7 Active Staff** • 🔒 **Main ID Safe**'
    )
    .setThumbnail(guildIcon)
    .setFooter({
      text: 'NOXUS • Fast & Secure Ticket System',
      iconURL: guildIcon,
    })
    .setTimestamp();

  const ticketRow = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('ticket:open')
      .setLabel('🎫 Open Ticket / Buy Now')
      .setStyle(ButtonStyle.Success)
      .setEmoji('📩')
  );

  const sent = await ticketChannel.send({ embeds: [ticketEmbed], components: [ticketRow] });
  console.log(`✅ Ticket Panel posted in #${ticketChannel.name} (${ticketChannel.id})! Message ID: ${sent.id}`);
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
