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
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers],
});

const PANEL_DOWNLOAD_URL = 'https://www.mediafire.com/file/66c7y5gfz21qgl2/FreeFire+max+V60.rar/file';
const ID_PASS_URL = 'https://shrinkme.click/TnQXq';
const TUTORIAL_URL = 'https://youtu.be/9NJIn8Ra2KE?si=JS_fP06hw83ZrbaZ';
const SERVER_INVITE_URL = 'https://discord.gg/xNYPyV8kF6';
const TICKET_CHANNEL_URL = 'https://discord.com/channels/1413956596035489864/1523380196844114010';

client.once('clientReady', async () => {
  const targetId = '1275094387906580574'; // 1060_m.m
  try {
    const user = await client.users.fetch(targetId);
    console.log('Sending demo to:', user.tag);

    const embed = new EmbedBuilder()
      .setColor(0x00f0ff)
      .setAuthor({
        name: '⚡ XON OFFICIAL • FREE PANEL RELEASE',
        iconURL: 'https://cdn.discordapp.com/icons/1413956596035489864/3d85a8a09ae4d4451c630c11ea0c7a3d.png',
      })
      .setTitle('🎁 FreeFire Max V60 — 1 Day Free Panel Access')
      .setDescription(
        `Hey **${user.username}**! 👋\n` +
        `The official **FreeFire Max V60 Free Panel (1 Day Free Trial)** is now live for all **XON OFFICIAL** members!\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `🔑 **PANEL LOGIN ID & PASSWORD**\n` +
        `> Click the link below to get your active Login ID & Password instantly.\n` +
        `🔗 **ID & Pass Link:** [Click Here to Get Login ID & Pass](${ID_PASS_URL})\n\n` +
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
        `🌐 **OFFICIAL SERVER & UPDATES**\n` +
        `> Join our community for daily key updates, configs & giveaways!\n` +
        `🔗 **Server Invite:** [discord.gg/xNYPyV8kF6](${SERVER_INVITE_URL})\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `💡 **IMPORTANT NOTICE**\n` +
        `\`\`\`diff\n` +
        `+ 100% Free 1-Day Trial\n` +
        `+ High Performance & Safe\n` +
        `! GET YOUR LOGIN ID & PASS FROM THE LINK ABOVE BEFORE LAUNCHING\n` +
        `\`\`\`\n` +
        `*Need VIP Paid Panels (Silent Aim, Aim Visible, UID Bypass)? Open a ticket in our server!*`
      )
      .setThumbnail('https://cdn.discordapp.com/icons/1413956596035489864/3d85a8a09ae4d4451c630c11ea0c7a3d.png')
      .setFooter({
        text: 'XON Official • High Performance & Main ID Safe',
        iconURL: client.user.displayAvatarURL(),
      })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setLabel('Get ID & Pass').setURL(ID_PASS_URL).setStyle(ButtonStyle.Link).setEmoji('🔑'),
      new ButtonBuilder().setLabel('Setup Video').setURL(TUTORIAL_URL).setStyle(ButtonStyle.Link).setEmoji('🎬'),
      new ButtonBuilder().setLabel('Download Panel').setURL(PANEL_DOWNLOAD_URL).setStyle(ButtonStyle.Link).setEmoji('📦'),
      new ButtonBuilder().setLabel('Join Discord').setURL(SERVER_INVITE_URL).setStyle(ButtonStyle.Link).setEmoji('🌐'),
      new ButtonBuilder().setLabel('VIP Tickets').setURL(TICKET_CHANNEL_URL).setStyle(ButtonStyle.Link).setEmoji('🎟️')
    );

    const msg = await user.send({
      content: `⚡ **[DEMO PREVIEW] FreeFire Max V60 (1 Day Free)**`,
      embeds: [embed],
      components: [row],
    });
    console.log(`✅ Demo DM sent successfully to ${user.tag}! Message ID: ${msg.id}`);
  } catch (err) {
    console.error(`❌ Failed to send DM to 1060_m.m: ${err.message}`);
  }
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
