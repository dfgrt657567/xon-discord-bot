require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});

const GUILD_ID = process.env.GUILD_ID || '1413956596035489864';
const DELAY_MS = 2000; // 2 seconds delay between DMs to avoid Discord rate-limits

const PANEL_DOWNLOAD_URL = 'https://www.mediafire.com/file/66c7y5gfz21qgl2/FreeFire+max+V60.rar/file';
const ID_PASS_URL = 'https://shrinkme.click/TnQXq';
const TUTORIAL_URL = 'https://youtu.be/9NJIn8Ra2KE?si=JS_fP06hw83ZrbaZ';
const TICKET_CHANNEL_URL = 'https://discord.com/channels/1413956596035489864/1523380196844114010';

function createPanelEmbed(username, botAvatarUrl, guildIcon) {
  return new EmbedBuilder()
    .setColor(0x00f0ff) // Neon Cyberpunk Cyan
    .setAuthor({
      name: '⚡ XON OFFICIAL • FREE PANEL RELEASE',
      iconURL: guildIcon,
    })
    .setTitle('🎁 FreeFire Max V60 — 1 Day Free Panel Access')
    .setDescription(
      `Hey **${username}**! 👋\n` +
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
      `+ High Performance & Anti-Ban\n` +
      `+ Enter ID: XON and Pass: 1 directly in panel\n` +
      `\`\`\`\n` +
      `*Need VIP Paid Panels (Silent Aim, Aim Visible, UID Bypass)? Open a ticket in our server!*`
    )
    .setThumbnail(guildIcon)
    .setFooter({
      text: 'XON Official • High Performance & Main ID Safe',
      iconURL: botAvatarUrl,
    })
    .setTimestamp();
}

function createButtons() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setLabel('Setup Video')
      .setURL(TUTORIAL_URL)
      .setStyle(ButtonStyle.Link)
      .setEmoji('🎬'),
    new ButtonBuilder()
      .setLabel('Download Panel')
      .setURL(PANEL_DOWNLOAD_URL)
      .setStyle(ButtonStyle.Link)
      .setEmoji('📦'),
    new ButtonBuilder()
      .setLabel('Support & Tickets')
      .setURL(TICKET_CHANNEL_URL)
      .setStyle(ButtonStyle.Link)
      .setEmoji('🎟️')
  );
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

process.on('unhandledRejection', error => {
  console.error('Unhandled rejection:', error?.message || error);
});

client.once('clientReady', async () => {
  console.log(`🤖 Logged in as ${client.user.tag}`);
  const guild = client.guilds.cache.get(GUILD_ID);
  if (!guild) {
    console.error(`Guild ${GUILD_ID} not found!`);
    process.exit(1);
  }

  const guildIcon = guild.iconURL({ dynamic: true }) || undefined;

  console.log(`📡 Fetching members for ${guild.name}...`);
  const members = await guild.members.fetch();
  const realMembers = members.filter(m => !m.user.bot);
  console.log(`👥 Total non-bot members: ${realMembers.size}`);

  const isDryRun = process.argv.includes('--dry-run');
  if (isDryRun) {
    console.log('🧪 DRY RUN MODE: No DMs will actually be sent.');
    process.exit(0);
  }

  let sent = 0;
  let failed = 0;

  for (const [id, member] of realMembers) {
    try {
      const embed = createPanelEmbed(member.user.username, client.user.displayAvatarURL(), guildIcon);
      const row = createButtons();

      await member.send({
        content: `⚡ **Exclusive Free Panel (1 Day Free) for ${member}**`,
        embeds: [embed],
        components: [row],
      });

      sent++;
      console.log(`[${sent + failed}/${realMembers.size}] ✅ Sent to ${member.user.tag} (${id})`);
    } catch (err) {
      failed++;
      console.log(`[${sent + failed}/${realMembers.size}] ⚠️ Skipped ${member.user.tag} (DMs Closed: ${err.message})`);
    }

    await sleep(DELAY_MS);
  }

  console.log('\n════════════════════════════════════════');
  console.log(`🎉 Broadcast Complete!`);
  console.log(`✅ Successfully Sent: ${sent}`);
  console.log(`⚠️ Skipped (DMs Closed/Private): ${failed}`);
  console.log('════════════════════════════════════════\n');
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
