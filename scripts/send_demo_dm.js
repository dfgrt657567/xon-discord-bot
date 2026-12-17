require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});

client.once('clientReady', async () => {
  try {
    const targetId = '1275094387906580574'; // 1060_m.m
    const user = await client.users.fetch(targetId);
    console.log('Sending demo DM to:', user.tag);

    const embed = new EmbedBuilder()
      .setColor(0x00f0ff) // Neon Cyberpunk Cyan
      .setAuthor({
        name: '⚡ XON OFFICIAL • FREE PANEL RELEASE',
        iconURL: 'https://cdn.discordapp.com/icons/1413956596035489864/3d85a8a09ae4d4451c630c11ea0c7a3d.png',
      })
      .setTitle('🎁 FreeFire Max V60 — Official Free Panel')
      .setDescription(
        `Hey **${user.username}**! 👋\n` +
        `The latest **FreeFire Max V60 Free Panel** is now officially available for all server members!\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `🎬 **TUTORIAL & LOGIN DETAILS**\n` +
        `> Watch the quick video guide to get your active **Login ID & Password**.\n` +
        `🔗 **Guide:** [Watch Tutorial on YouTube](https://youtu.be/9NJIn8Ra2KE)\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `📦 **PANEL PACKAGE DETAILS**\n` +
        `> • **File:** \`FreeFire max V60.rar\` (34.59 MB)\n` +
        `> • **Channel:** <#1495519335169392840>\n` +
        `> • **Status:** Free & Undetected\n\n` +
        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
        `💡 **IMPORTANT NOTICE**\n` +
        `\`\`\`diff\n` +
        `+ 100% Free Public Release\n` +
        `+ High Performance & Safe\n` +
        `! MUST WATCH TUTORIAL FIRST TO GET LOGIN ID & PASSWORD\n` +
        `\`\`\`\n` +
        `*Need premium VIP hacks (Silent Aim, Aim Visible, UID Bypass)? Visit our server tickets!*`
      )
      .setThumbnail('https://cdn.discordapp.com/icons/1413956596035489864/3d85a8a09ae4d4451c630c11ea0c7a3d.png')
      .setFooter({
        text: 'XON Official • High Performance & Main ID Safe',
        iconURL: client.user.displayAvatarURL(),
      })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel('Watch Tutorial (ID & Pass)')
        .setURL('https://youtu.be/9NJIn8Ra2KE')
        .setStyle(ButtonStyle.Link)
        .setEmoji('🎬'),
      new ButtonBuilder()
        .setLabel('Download Panel (34.6 MB)')
        .setURL('https://discord.com/channels/1413956596035489864/1495519335169392840/1571511709502283788')
        .setStyle(ButtonStyle.Link)
        .setEmoji('📦'),
      new ButtonBuilder()
        .setLabel('Support & VIP Tickets')
        .setURL('https://discord.com/channels/1413956596035489864/1523380196844114010')
        .setStyle(ButtonStyle.Link)
        .setEmoji('🎟️')
    );

    const msg = await user.send({
      content: `⚡ **[DEMO PREVIEW] Exclusive Free Panel Notification for ${user}**`,
      embeds: [embed],
      components: [row],
    });

    console.log('✅ Demo DM sent successfully! Message ID:', msg.id);
  } catch (err) {
    console.error('❌ Failed to send DM:', err);
  }
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
