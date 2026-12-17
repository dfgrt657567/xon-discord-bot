// -*- coding: utf-8 -*-
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
require('dotenv').config();

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.DirectMessages] });

client.once('clientReady', async () => {
  try {
    const user = await client.users.fetch('1363385338860408847'); // misstanu90
    const guild = client.guilds.cache.get('1413956596035489864');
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

    const msg = await user.send({
      content: '⚡ **[DEMO]**',
      embeds: [embed],
    });

    await msg.react('🔥');
    console.log(`✅ Short PC Silent Aim Demo sent to ${user.tag}! Message ID: ${msg.id}`);
  } catch (err) {
    console.error('Error sending demo:', err.message);
  }
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
