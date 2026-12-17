// -*- coding: utf-8 -*-
const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
require('dotenv').config();

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

// Helper to clean previous bot messages
async function cleanBotMessages(channel) {
  try {
    const messages = await channel.messages.fetch({ limit: 20 });
    const botMessages = messages.filter(m => m.author.id === client.user.id);
    for (const msg of botMessages.values()) {
      await msg.delete().catch(() => {});
    }
    console.log(`🧹 Cleaned ${botMessages.size} old bot messages in ${channel.name}`);
  } catch (err) {
    console.error(`Error cleaning messages in ${channel.name}:`, err.message);
  }
}

client.once('ready', async () => {
  const guild = client.guilds.cache.get(process.env.GUILD_ID);

  // 1️⃣ ─── AIMBOT IN 🎯┃aim-visible ───
  const aimChannel = client.channels.cache.get('1491402852235739268');
  if (aimChannel) {
    await cleanBotMessages(aimChannel);

    const aimEmbed = new EmbedBuilder()
      .setColor(0xff3333)
      .setAuthor({
        name: 'XON Official',
        iconURL: guild?.iconURL() ?? undefined,
      })
      .setTitle('🎯 INTERNAL AIMBOT  •  MAIN ID SAFE')
      .setDescription(
        '📌 **PREMIUM FEATURES**\n' +
        '```diff\n' +
        '+ Real Aimbot\n' +
        '+ Ignore Knocked\n' +
        '+ Adjustable Aim FOV\n' +
        '+ ESP Line\n' +
        '+ ESP Box\n' +
        '+ Corner Box\n' +
        '+ Filled Box\n' +
        '+ Distance ESP\n' +
        '+ Player Name ESP\n' +
        '+ Health ESP\n' +
        '+ Skeleton ESP\n' +
        '+ Target Aim\n' +
        '+ Streamer Mode\n' +
        '+ Hidden Location\n' +
        '```\n' +
        '💰 **PRICE LIST**\n' +
        '```ini\n' +
        '🕐 1 Day       ➜  ₹30\n' +
        '📅 15 Days     ➜  ₹319\n' +
        '🗓️ 30 Days     ➜  ₹599\n' +
        '🗿 Lifetime    ➜  ₹2199\n' +
        '```\n' +
        '> ⚡ **Fast Activation** • 🛠️ **24/7 Support** • 🔒 **Main ID Supported**'
      )
      .setFooter({
        text: 'XON Official • DM: 1060_m.m to purchase',
        iconURL: guild?.iconURL() ?? undefined,
      })
      .setTimestamp();

    const aimRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('buy_aimbot')
        .setLabel('🛒 Buy Now (DM: 1060_m.m)')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('ticket:open')
        .setLabel('🎫 Open Ticket')
        .setStyle(ButtonStyle.Primary),
    );

    await aimChannel.send({ embeds: [aimEmbed], components: [aimRow] });
    console.log('✅ Fresh embed sent to 🎯┃aim-visible');
  }

  // 2️⃣ ─── SILENT AIM IN 🤫┃silent-aim ───
  const silentChannel = client.channels.cache.get('1491403112668205066');
  if (silentChannel) {
    await cleanBotMessages(silentChannel);

    const silentEmbed = new EmbedBuilder()
      .setColor(0x00d26a)
      .setAuthor({
        name: 'XON Official',
        iconURL: guild?.iconURL() ?? undefined,
      })
      .setTitle('🎯 SILENT AIM  •  MAIN ID SAFE')
      .setDescription(
        '📌 **PREMIUM FEATURES**\n' +
        '```diff\n' +
        '+ Silent Aim (0 Fake Damage)\n' +
        '+ Location ESP\n' +
        '+ ESP Line\n' +
        '+ ESP Health\n' +
        '+ ESP Weapon\n' +
        '+ ESP Skeleton\n' +
        '+ Speed\n' +
        '+ Main ID Safe\n' +
        '+ Smooth Performance\n' +
        '+ Fast Injection\n' +
        '```\n' +
        '💰 **PRICE LIST**\n' +
        '```ini\n' +
        '🕐 1 Day       ➜  ₹40\n' +
        '📅 1 Week      ➜  ₹249\n' +
        '🗓️ 1 Month     ➜  ₹499\n' +
        '🗿 Lifetime    ➜  ₹3499\n' +
        '```\n' +
        '> ⚡ **Fast Activation** • 🛠️ **24/7 Support** • 🔒 **Main ID Supported**'
      )
      .setFooter({
        text: 'XON Official • DM: 1060_m.m to purchase',
        iconURL: guild?.iconURL() ?? undefined,
      })
      .setTimestamp();

    const silentRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('buy_silent')
        .setLabel('🛒 Buy Now (DM: 1060_m.m)')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId('ticket:open')
        .setLabel('🎫 Open Ticket')
        .setStyle(ButtonStyle.Primary),
    );

    await silentChannel.send({ embeds: [silentEmbed], components: [silentRow] });
    console.log('✅ Fresh embed sent to 🤫┃silent-aim');
  }

  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
