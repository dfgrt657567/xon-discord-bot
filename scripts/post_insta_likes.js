// -*- coding: utf-8 -*-
const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
require('dotenv').config();

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

const CHANNEL_ID = '1573948354616885381'; // ❤️likes-packages in XON OFFICIAL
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
    .setColor(0xe1306c) // Instagram Neon Magenta
    .setAuthor({
      name: '⚡ XON OFFICIAL • SOCIAL MEDIA MARKETING',
      iconURL: guildIcon,
    })
    .setTitle('❤️ INSTAGRAM LIKES SERVICE')
    .setDescription(
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n' +
      '🔥 **INSTAGRAM POST LIKES PACKAGES**\n\n' +
      '```ini\n' +
      '[ INSTAGRAM POST LIKES ]\n' +
      '❤️ 50 Likes          ➜  ₹45\n' +
      '❤️ 1,000 Likes       ➜  ₹80\n' +
      '❤️ 1,500 Likes       ➜  ₹125\n' +
      '❤️ 2,000 Likes       ➜  ₹165\n' +
      '❤️ 10,000 Likes      ➜  ₹835\n' +
      '❤️ 20,000 Likes      ➜  ₹1,665\n' +
      '```\n' +
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n' +
      '🚀 **DAILY SERVICE**\n' +
      '```diff\n' +
      '+ 100K LIKES PER DAY SPEED\n' +
      '+ High Quality Profiles & Non-Drop\n' +
      '+ Instant Start Delivery (5–15 Mins)\n' +
      '```\n' +
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n' +
      '🛒 **HOW TO ORDER**\n' +
      '> 1. Choose your desired Likes package.\n' +
      '> 2. Click **🛒 Buy Now (DM: 1060_m.m)** or **🎫 Open Ticket** below.\n' +
      '> 3. Share your Instagram post link.\n' +
      '> 4. Complete your payment for instant activation!\n\n' +
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n' +
      '⚠️ **IMPORTANT**\n' +
      '> • Never share your Instagram password (Only post link required).\n' +
      '> • Provide the correct public post link (Account must not be private).\n' +
      '> • Delivery time may vary based on quantity.\n\n' +
      '❤️ **THANK YOU FOR CHOOSING US!**\n\n' +
      '> ⚡ **Fast Processing** • 🔒 **100% Safe** • 🛠️ **24/7 Active Support**'
    )
    .setThumbnail('https://cdn-icons-png.flaticon.com/512/174/174855.png')
    .setFooter({
      text: 'XON Official • DM: 1060_m.m to purchase',
      iconURL: guildIcon,
    })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('buy_insta_likes')
      .setLabel('🛒 Buy Now (DM: 1060_m.m)')
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId('ticket:open')
      .setLabel('🎫 Open Ticket')
      .setStyle(ButtonStyle.Primary)
  );

  const sent = await channel.send({ embeds: [embed], components: [row] });
  console.log(`✅ Instagram Likes Packages embed updated in #${channel.name}! Message ID: ${sent.id}`);
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
