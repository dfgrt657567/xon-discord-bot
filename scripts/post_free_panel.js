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

const FREE_PANEL_CHANNEL_ID = '1495519335169392840'; // 🎁-free-panel
const PANEL_DOWNLOAD_URL = 'https://www.mediafire.com/file/66c7y5gfz21qgl2/FreeFire+max+V60.rar/file';
const ID_PASS_URL = 'https://shrinkme.click/TnQXq';
const TUTORIAL_URL = 'https://youtu.be/9NJIn8Ra2KE?si=JS_fP06hw83ZrbaZ';
const TICKET_CHANNEL_URL = 'https://discord.com/channels/1413956596035489864/1523380196844114010';

client.once('clientReady', async () => {
  const channel = client.channels.cache.get(FREE_PANEL_CHANNEL_ID);
  if (!channel) {
    console.error('Channel not found!');
    process.exit(1);
  }

  const guildIcon = channel.guild.iconURL({ dynamic: true }) || undefined;

  // Clean up previous bot demo messages
  try {
    const recent = await channel.messages.fetch({ limit: 10 });
    for (const [id, msg] of recent) {
      if (msg.author.id === client.user.id) {
        await msg.delete().catch(() => {});
        console.log('Deleted old bot message:', id);
      }
    }
  } catch (e) {
    console.log('Note cleaning messages:', e.message);
  }

  // Create clean embed WITHOUT "OFFICIAL SERVER & UPDATES"
  const embed = new EmbedBuilder()
    .setColor(0x00f0ff) // Neon Cyberpunk Cyan
    .setAuthor({
      name: '⚡ XON OFFICIAL • FREE PANEL RELEASE',
      iconURL: guildIcon,
    })
    .setTitle('🎁 FreeFire Max V60 — 1 Day Free Panel Access')
    .setDescription(
      `The official **FreeFire Max V60 Free Panel (1 Day Free Trial)** is now live for all **XON OFFICIAL** members!\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `🔑 **PANEL LOGIN ID & PASSWORD**\n` +
      `> • **Login ID:** \`XON\`\n` +
      `> • **Password:** \`1\`\n` +
      `> • **Validity:** 1 Day Free Trial\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `🎬 **PANEL SETUP VIDEO GUIDE**\n` +
      `> Watch how to setup, install and inject the panel step-by-step.\n` +
      `🔗 **Setup Video:** [Watch Setup Tutorial on YouTube](${TUTORIAL_URL})\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `📦 **PANEL DOWNLOAD (MEDIAFIRE)**\n` +
      `> • **File:** \`FreeFire max V60.rar\` (34.59 MB)\n` +
      `> • **Validity:** 1 Day Free Trial\n` +
      `> • **Direct Download:** [Click to Download via MediaFire](${PANEL_DOWNLOAD_URL})\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `💡 **IMPORTANT NOTICE**\n` +
      `\`\`\`diff\n` +
      `+ 100% Free 1-Day Trial\n` +
      `+ High Performance & Safe\n` +
      `+ Enter ID: XON and Pass: 1 directly in panel\n` +
      `\`\`\`\n` +
      `*Need VIP Paid Panels (Silent Aim, Aim Visible, UID Bypass)? Open a ticket in <#1523380196844114010>!*`
    )
    .setThumbnail(guildIcon)
    .setFooter({
      text: 'XON Official • High Performance & Main ID Safe',
      iconURL: client.user.displayAvatarURL(),
    })
    .setTimestamp();

  // Clean action buttons
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setLabel('🎬 Setup Video').setURL(TUTORIAL_URL).setStyle(ButtonStyle.Link),
    new ButtonBuilder().setLabel('📦 Download Panel').setURL(PANEL_DOWNLOAD_URL).setStyle(ButtonStyle.Link),
    new ButtonBuilder().setLabel('🎟️ Support & Tickets').setURL(TICKET_CHANNEL_URL).setStyle(ButtonStyle.Link)
  );

  const sent = await channel.send({
    content: '@everyone',
    embeds: [embed],
    components: [row],
  });

  console.log(`✅ Official Free Panel Announcement posted to #${channel.name}! ID: ${sent.id}`);
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
