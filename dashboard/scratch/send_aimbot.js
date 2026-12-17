// -*- coding: utf-8 -*-
const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
require('dotenv').config();

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

client.once('ready', async () => {
  const channel = client.channels.cache.get('1491402852235739268');
  if (!channel) { console.log('Channel not found!'); process.exit(1); }

  // Clean and modern format without ugly code-block divider boxes
  const embed = new EmbedBuilder()
    .setColor(0xff3333)
    .setAuthor({
      name: 'XON Official',
      iconURL: client.guilds.cache.get(process.env.GUILD_ID)?.iconURL() ?? undefined,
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
      iconURL: client.guilds.cache.get(process.env.GUILD_ID)?.iconURL() ?? undefined,
    })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('buy_aimbot')
      .setLabel('🛒 Buy Now (DM: 1060_m.m)')
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId('ticket:open')
      .setLabel('🎫 Open Ticket')
      .setStyle(ButtonStyle.Primary),
  );

  await channel.send({ embeds: [embed], components: [row] });
  console.log('✅ Clean Embed sent without divider boxes!');
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
