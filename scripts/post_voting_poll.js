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

  const msg = await channel.send({
    content: '@everyone',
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

  console.log(`✅ Official Voting Poll posted to #${channel.name}! Message ID: ${msg.id}`);
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
