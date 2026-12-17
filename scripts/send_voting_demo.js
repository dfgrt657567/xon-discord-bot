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
      .setColor(0x00f0ff) // Neon Cyan
      .setAuthor({
        name: '⚡ XON OFFICIAL',
        iconURL: guildIcon,
      })
      .setTitle('🗳️ NEXT FREE MOBILE PANEL')
      .setDescription(
        '🔥 **Choose which feature you want next:**\n\n' +
        '📍 **Option 1:** LOCATION\n' +
        '🎯 **Option 2:** AIMBOT\n\n' +
        '> 🎁 *Most voted panel will be released 100% Free!*'
      )
      .setFooter({
        text: 'Vote in the poll below',
      })
      .setTimestamp();

    const msg = await user.send({
      content: '⚡ **[UPDATED DEMO]**',
      embeds: [embed],
      poll: {
        question: { text: '📱 Next Free Mobile Panel me kya chahiye?' },
        answers: [
          { text: '📍 Location', emoji: '📍' },
          { text: '🎯 Aimbot', emoji: '🎯' },
        ],
        duration: 48,
        allowMultiselect: false,
      },
    });

    console.log(`✅ Ultra Clean Voting Demo sent to ${user.tag}! Message ID: ${msg.id}`);
  } catch (err) {
    console.error('Error sending voting demo:', err.message);
  }
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
