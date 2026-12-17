// -*- coding: utf-8 -*-
const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
require('dotenv').config();

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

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
  const channel = client.channels.cache.get('1523365755390005399'); // 🛡️┃uid-bypass
  if (!channel) { console.log('Channel not found!'); process.exit(1); }

  await cleanBotMessages(channel);

  const embed = new EmbedBuilder()
    .setColor(0xffb703) // Electric Gold / Amber
    .setAuthor({
      name: 'XON Official',
      iconURL: guild?.iconURL() ?? undefined,
    })
    .setTitle('⚡ UID BYPASS  •  MAIN ID SAFE')
    .setDescription(
      '📌 **PREMIUM FEATURES**\n' +
      '```diff\n' +
      '+ MSI Supported\n' +
      '+ BlueStacks Supported\n' +
      '+ Stable Bypass\n' +
      '+ Fast Activation\n' +
      '+ Smooth Performance\n' +
      '```\n' +
      '💰 **PRICE LIST**\n' +
      '```ini\n' +
      '🕐 1 Day       ➜  ₹59\n' +
      '📅 7 Days      ➜  ₹199\n' +
      '🗓️ 15 Days     ➜  ₹399\n' +
      '📆 1 Month     ➜  ₹699\n' +
      '🗿 Lifetime    ➜  ₹3999\n' +
      '```\n' +
      '> ⚡ **Fast Delivery** • 🛠️ **24/7 Support** • 🔒 **Main ID Supported**'
    )
    .setFooter({
      text: 'XON Official • DM: 1060_m.m to purchase',
      iconURL: guild?.iconURL() ?? undefined,
    })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('buy_uid_bypass')
      .setLabel('🛒 Buy Now (DM: 1060_m.m)')
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId('ticket:open')
      .setLabel('🎫 Open Ticket')
      .setStyle(ButtonStyle.Primary),
  );

  await channel.send({ embeds: [embed], components: [row] });
  console.log('✅ UID Bypass embed sent to 🛡️┃uid-bypass!');
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
