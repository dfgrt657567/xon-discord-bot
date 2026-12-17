// -*- coding: utf-8 -*-
const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
require('dotenv').config();

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

const CHANNEL_ID = '1573951109926752388'; // ❤️views-packages in XON OFFICIAL
const GUILD_ID = process.env.GUILD_ID || '1413956596035489864';

async function cleanBotMessages(channel) {
  try {
    const messages = await channel.messages.fetch({ limit: 20 });
    const botMessages = messages.filter(m => m.author.id === client.user.id);
    for (const msg of botMessages.values()) {
      await msg.delete().catch(() => {});
    }
    if (botMessages.size > 0) {
      console.log(`🧹 Cleaned ${botMessages.size} old bot messages in ${channel.name}`);
    }
  } catch (err) {
    console.error(`Error cleaning messages in ${channel.name}:`, err.message);
  }
}

client.once('clientReady', async () => {
  const guild = client.guilds.cache.get(GUILD_ID);
  const channel = client.channels.cache.get(CHANNEL_ID);
  if (!channel) {
    console.error(`Channel ${CHANNEL_ID} not found!`);
    process.exit(1);
  }

  await cleanBotMessages(channel);

  const guildIcon = guild?.iconURL({ dynamic: true }) ?? undefined;

  const embed = new EmbedBuilder()
    .setColor(0x833ab4) // Instagram Royal Purple
    .setAuthor({
      name: '⚡ XON OFFICIAL • SOCIAL MEDIA MARKETING',
      iconURL: guildIcon,
    })
    .setTitle('📸 INSTAGRAM VIEWS SERVICE')
    .setDescription(
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n' +
      '🔥 **INSTAGRAM REELS / VIDEO VIEWS**\n\n' +
      '```ini\n' +
      '[ INSTAGRAM REEL / VIDEO VIEWS ]\n' +
      '🔥 10K Views        ➜  ₹53\n' +
      '🔥 20K Views        ➜  ₹106\n' +
      '🔥 30K Views        ➜  ₹159\n' +
      '🔥 40K Views        ➜  ₹212\n' +
      '🔥 50K Views        ➜  ₹265\n\n' +
      '🚀 100K Views       ➜  ₹530\n' +
      '🚀 200K Views       ➜  ₹1,060\n' +
      '🚀 300K Views       ➜  ₹1,590\n' +
      '🚀 400K Views       ➜  ₹2,120\n' +
      '🚀 500K Views       ➜  ₹2,650\n' +
      '```\n' +
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n' +
      '🚀 **DAILY SERVICE**\n' +
      '```diff\n' +
      '+ 500K VIEWS PER DAY SPEED\n' +
      '+ High Retention & Real Impressions\n' +
      '+ Instant Start (1–5 Minutes)\n' +
      '```\n' +
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n' +
      '🛒 **HOW TO ORDER**\n' +
      '> 1. Select your desired package from the list above.\n' +
      '> 2. Click **🛒 Buy Now (DM: 1060_m.m)** or **🎫 Open Ticket** below.\n' +
      '> 3. Share your Instagram Reel / Video link.\n' +
      '> 4. Complete your payment for instant start!\n\n' +
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n' +
      '⚠️ **IMPORTANT**\n' +
      '> • Never share your Instagram password (Only link required).\n' +
      '> • Provide the correct public post / reel link.\n' +
      '> • Delivery time may vary based on quantity.\n\n' +
      '❤️ **THANK YOU FOR CHOOSING US!**\n\n' +
      '> ⚡ **Instant Delivery** • 🔒 **100% Safe** • 🛠️ **24/7 Active Support**'
    )
    .setThumbnail('https://cdn-icons-png.flaticon.com/512/174/174855.png')
    .setFooter({
      text: 'XON Official • DM: 1060_m.m to purchase',
      iconURL: guildIcon,
    })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('buy_insta_views')
      .setLabel('🛒 Buy Now (DM: 1060_m.m)')
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId('ticket:open')
      .setLabel('🎫 Open Ticket')
      .setStyle(ButtonStyle.Primary)
  );

  const sent = await channel.send({ embeds: [embed], components: [row] });
  console.log(`✅ Instagram Views Packages embed updated in #${channel.name}! Message ID: ${sent.id}`);
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
