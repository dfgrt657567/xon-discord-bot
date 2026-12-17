// -*- coding: utf-8 -*-
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
require('dotenv').config();

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

const CHANNEL_ID = '1495519335169392840'; // 🎁-free-panel in XON OFFICIAL
const GUILD_ID = '1413956596035489864';

client.once('clientReady', async () => {
  const channel = client.channels.cache.get(CHANNEL_ID);
  if (!channel) {
    console.error(`Channel ${CHANNEL_ID} not found!`);
    process.exit(1);
  }

  const guild = client.guilds.cache.get(GUILD_ID);
  const guildIcon = guild?.iconURL({ dynamic: true }) ?? undefined;

  const embed = new EmbedBuilder()
    .setColor(0x00d26a) // Neon Green
    .setAuthor({
      name: '⚡ XON OFFICIAL',
      iconURL: guildIcon,
    })
    .setTitle('🤫 FREE SILENT AIM PANEL FOR PC')
    .setDescription(
      '🔥 **Goal:** **10 Reactions** = **FREE Release**\n\n' +
      '> 🎁 *React with 🔥 below to unlock this PC Panel 100% Free!*'
    )
    .setFooter({
      text: 'React with 🔥 below',
    })
    .setTimestamp();

  const msg = await channel.send({
    content: '@everyone',
    embeds: [embed],
  });

  await msg.react('🔥');
  console.log(`✅ Free PC Silent Aim Reaction Post sent to #${channel.name}! Message ID: ${msg.id}`);
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
