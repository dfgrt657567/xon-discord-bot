// -*- coding: utf-8 -*-
const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
require('dotenv').config();

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

client.once('ready', async () => {
  const channel = client.channels.cache.get('1491403112668205066'); // 🤫┃silent-aim in INTERNAL
  if (!channel) { console.log('Channel not found!'); process.exit(1); }

  const embed = new EmbedBuilder()
    .setColor(0x00d26a) // Neon Green
    .setAuthor({
      name: 'XON Official',
      iconURL: client.guilds.cache.get(process.env.GUILD_ID)?.iconURL() ?? undefined,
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
      '+ Speed (New ⚡)\n' +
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
      iconURL: client.guilds.cache.get(process.env.GUILD_ID)?.iconURL() ?? undefined,
    })
    .setTimestamp();

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('buy_silent')
      .setLabel('🛒 Buy Now (DM: 1060_m.m)')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId('ticket:open')
      .setLabel('🎫 Open Ticket')
      .setStyle(ButtonStyle.Primary),
  );

  await channel.send({ embeds: [embed], components: [row] });
  console.log('✅ Updated Silent Aim Embed with Speed sent!');
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
