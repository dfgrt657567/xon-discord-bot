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
const FPS_BOOSTER_CHANNEL_ID = '1578415355972427806'; // 💠│ꜰᴘꜱ-ʙᴏᴏꜱᴛᴇʀ
const CREATE_TICKET_CHANNEL_ID = '1582848130854944990'; // 🎟️│create・ticket

client.once('clientReady', async () => {
  try {
    const guild = await client.guilds.fetch(NOXUS_GUILD_ID);
    const channel = await guild.channels.fetch(FPS_BOOSTER_CHANNEL_ID);
    if (!channel) {
      console.error('FPS-BOOSTER channel not found!');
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

    const embed = new EmbedBuilder()
      .setColor(0x7c3aed) // Electric Violet / Performance Boost theme
      .setAuthor({
        name: 'NOXUS • PERFORMANCE & FPS OPTIMIZATION',
        iconURL: guildIcon,
      })
      .setTitle('🚀 FPS BOOSTER – PERMANENT')
      .setDescription(
        '⚡ **FPS Booster EXE:** Designed to optimize all emulators\' performance and help boost in-game FPS.\n' +
        '🖥️ **PC Optimization File:** Additional optimization file to improve your overall PC performance.\n\n' +
        '🛡️ **PACKAGE DETAILS**\n' +
        '```diff\n' +
        '+ Permanent Access\n' +
        '+ Both Tools Included (FPS Booster EXE + PC Optimization File)\n' +
        '+ No Monthly or Recurring Subscription\n' +
        '+ Safe & Smooth System Optimization\n' +
        '```\n' +
        '💰 **PRICING**\n' +
        '```ini\n' +
        '💰 Permanent Price  ➜  ₹499 (One-Time Payment)\n' +
        '♾️ Access Type      ➜  Permanent Access\n' +
        '```\n' +
        '🎮 **ALL EMULATORS SUPPORTED**\n' +
        '> ⚡ **Better Performance** • 🚀 **FPS Optimization** • 🖥️ **PC Optimization**\n\n' +
        `🎫 *Interested users, click the button below or create a ticket in <#${CREATE_TICKET_CHANNEL_ID}> to purchase!*`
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
    console.log(`✅ NOXUS FPS Booster embed posted in #${channel.name} (${channel.id})! Message ID: ${verified.id}`);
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
