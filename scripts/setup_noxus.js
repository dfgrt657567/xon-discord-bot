require('dotenv').config();
const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});

const NOXUS_GUILD_ID = '1410262377865154692';
const SILENT_AIM_CHANNEL_ID = '1563105062476193904'; // 💠│silent-aim
const TICKET_CHANNEL_ID = '1582848130854944990';     // 🎟️│create-ticket

client.once('clientReady', async () => {
  console.log(`🤖 Logged in as ${client.user.tag}`);
  const guild = client.guilds.cache.get(NOXUS_GUILD_ID);
  if (!guild) {
    console.error('NOXUS guild not found!');
    process.exit(1);
  }

  const guildIcon = guild.iconURL({ dynamic: true }) || undefined;

  // 1. Send Silent Aim Embed
  const silentChannel = client.channels.cache.get(SILENT_AIM_CHANNEL_ID);
  if (!silentChannel) {
    console.error('Silent Aim channel not found!');
  } else {
    const silentEmbed = new EmbedBuilder()
      .setColor(0x00d26a) // Neon Green
      .setAuthor({
        name: 'NOXUS • HIGH PERFORMANCE & MAIN ID SAFE',
        iconURL: guildIcon,
      })
      .setTitle('🎯 SILENT AIM • MAIN ID SAFE')
      .setDescription(
        '📌 **PREMIUM FEATURES**\n' +
        '```diff\n' +
        '+ Silent Aim (0 Fake Damage)\n' +
        '+ Location ESP\n' +
        '+ ESP Line & Skeleton\n' +
        '+ ESP Health & Weapon\n' +
        '+ Speed (New ⚡)\n' +
        '+ Main ID Safe & Undetected\n' +
        '+ Smooth Performance\n' +
        '+ Instant Injection\n' +
        '```\n' +
        '💰 **SPECIAL DISCOUNT PRICE LIST**\n' +
        '```ini\n' +
        '🕐 1 Day       ➜  ₹30     [Regular: ₹40]\n' +
        '📅 7 Days      ➜  ₹149    [Regular: ₹199]\n' +
        '🗓️ 30 Days     ➜  ₹499    [Regular: ₹599]\n' +
        '🗿 Lifetime    ➜  ₹1,999  [Regular: ₹3,500]\n' +
        '```\n' +
        '> ⚡ **Instant Key Delivery** • 🛠️ **24/7 Support** • 🔒 **100% Anti-Ban Guarantee**'
      )
      .setThumbnail(guildIcon)
      .setFooter({
        text: 'NOXUS • Open a Ticket Below to Purchase',
        iconURL: client.user.displayAvatarURL(),
      })
      .setTimestamp();

    const silentRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('ticket:open')
        .setLabel('🎫 Open Ticket / Buy Now')
        .setStyle(ButtonStyle.Success)
        .setEmoji('📩')
    );

    const sentSilent = await silentChannel.send({ embeds: [silentEmbed], components: [silentRow] });
    console.log(`✅ Silent Aim Embed sent to #${silentChannel.name}! Message ID: ${sentSilent.id}`);
  }

  // 2. Send Ticket Creation Panel Embed
  const ticketChannel = client.channels.cache.get(TICKET_CHANNEL_ID);
  if (!ticketChannel) {
    console.error('Ticket channel not found!');
  } else {
    const ticketEmbed = new EmbedBuilder()
      .setColor(0x5865f2) // Blurple
      .setAuthor({
        name: 'NOXUS OFFICIAL • TICKET SYSTEM',
        iconURL: guildIcon,
      })
      .setTitle('🎫 NOXUS • SUPPORT & BUY TICKETS')
      .setDescription(
        '**Welcome to NOXUS Ticket Support!**\n' +
        'Open a ticket to purchase **Silent Aim** or to receive customer support!\n\n' +
        '📌 **Step 1:** Click the **📩 Open Ticket / Buy Now** button below.\n' +
        '📌 **Step 2:** Choose your validity plan (**1 Day / 7 Days / 30 Days / Lifetime**).\n' +
        '📌 **Step 3:** Your private ticket channel will be generated automatically!\n\n' +
        '> ⚡ **Instant Key Activation** • 🛠️ **24/7 Active Staff** • 🔒 **Main ID Safe**'
      )
      .setThumbnail(guildIcon)
      .setFooter({
        text: 'NOXUS • Fast & Secure Ticket System',
        iconURL: client.user.displayAvatarURL(),
      })
      .setTimestamp();

    const ticketRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('ticket:open')
        .setLabel('📩 Open Ticket / Buy Now')
        .setStyle(ButtonStyle.Primary)
        .setEmoji('🎫')
    );

    const sentTicket = await ticketChannel.send({ embeds: [ticketEmbed], components: [ticketRow] });
    console.log(`✅ Ticket Panel Embed sent to #${ticketChannel.name}! Message ID: ${sentTicket.id}`);
  }

  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
