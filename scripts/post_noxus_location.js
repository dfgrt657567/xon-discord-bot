// -*- coding: utf-8 -*-
require('dotenv').config();
const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});

const NOXUS_GUILD_ID = '1410262377865154692';
const ONLY_LOCATION_CHANNEL_ID = '1575076906435608721'; // 💠│only-location
const CREATE_TICKET_CHANNEL_ID = '1582848130854944990'; // 🎟️│create・ticket

client.once('clientReady', async () => {
  try {
    const guild = await client.guilds.fetch(NOXUS_GUILD_ID);
    const channel = await guild.channels.fetch(ONLY_LOCATION_CHANNEL_ID);
    if (!channel) {
      console.error('ONLY-LOCATION channel not found!');
      process.exit(1);
    }

    // Clean any previous bot message in this channel
    const recent = await channel.messages.fetch({ limit: 15 }).catch(() => null);
    if (recent) {
      for (const m of recent.values()) {
        if (m.author.id === client.user.id) {
          await m.delete().catch(() => {});
        }
      }
    }

    const guildIcon = guild.iconURL({ dynamic: true }) || undefined;
    const ticketUrl = `https://discord.com/channels/${NOXUS_GUILD_ID}/${CREATE_TICKET_CHANNEL_ID}`;

    const embed = new EmbedBuilder()
      .setColor(0x00e5ff) // Neon Electric Cyan
      .setAuthor({
        name: 'NOXUS • PREMIUM CHAMS EXPERIENCE',
        iconURL: guildIcon,
      })
      .setTitle('🔥 NOXUS — CHAMS DLL')
      .setDescription(
        '> *Get ready for a premium Chams experience!*\n\n' +
        '⚡ **FEATURES & SUPPORT**\n' +
        '```diff\n' +
        '+ MSI Emulator Supported\n' +
        '+ BlueStacks Supported\n' +
        '+ Smooth Performance\n' +
        '+ Easy Setup & Installation\n' +
        '```\n' +
        '💎 **PRICING & ACCESS**\n' +
        '```ini\n' +
        '💎 Lifetime Access  ➜  ₹699\n' +
        '📌 Billing Type     ➜  One-Time Payment\n' +
        '♾️ Validity         ➜  Lifetime Access\n' +
        '```\n' +
        '🎫 **WANT TO BUY?**\n' +
        `> *If you're interested, create a ticket in <#${CREATE_TICKET_CHANNEL_ID}> to purchase!*\n\n` +
        '> 👑 **POWERED BY NOXUS** • ⚡ **Instant Delivery** • 🛠️ **24/7 Support**'
      )
      .setThumbnail(guildIcon)
      .setFooter({
        text: 'NOXUS • Powered by NOXUS',
        iconURL: client.user.displayAvatarURL(),
      })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('ticket:open')
        .setLabel('🎫 Open Ticket / Buy Now')
        .setStyle(ButtonStyle.Success)
        .setEmoji('📩')
    );

    const sent = await channel.send({ embeds: [embed], components: [row] });
    const verified = await channel.messages.fetch(sent.id);
    console.log(`✅ NOXUS Chams DLL embed posted in #${channel.name} (${channel.id})! Message ID: ${verified.id}`);
    console.log('TITLE:', verified.embeds[0].title);
    console.log('DESC:\n' + verified.embeds[0].description);
    console.log('BUTTONS:', verified.components[0].components.map(c => c.label + ' [' + (c.url || c.customId) + ']').join(', '));
  } catch (err) {
    console.error('❌ Error:', err);
    process.exit(1);
  }
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
