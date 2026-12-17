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
const SILENT_AIM_CHANNEL_ID = '1563105062476193904';
const MESSAGE_ID = '1571854408600391822';

client.once('clientReady', async () => {
  try {
    const guild = await client.guilds.fetch(NOXUS_GUILD_ID);
    const guildIcon = guild.iconURL({ dynamic: true }) || undefined;
    const ch = await guild.channels.fetch(SILENT_AIM_CHANNEL_ID);
    const msg = await ch.messages.fetch(MESSAGE_ID);

    const silentEmbed = new EmbedBuilder()
      .setColor(0x00d26a)
      .setAuthor({
        name: 'NOXUS • HIGH PERFORMANCE & MAIN ID SAFE',
        iconURL: guildIcon,
      })
      .setTitle('🎯 SILENT AIM • MAIN ID SAFE')
      .setDescription(
        '📌 **PREMIUM FEATURES**\n' +
        '```diff\n' +
        '+ Silent Aim (0 Fake Damage)\n' +
        '+ Location ESP\n' +
        '+ ESP Line & Skeleton\n' +
        '+ ESP Health & Weapon\n' +
        '+ Speed (New ⚡)\n' +
        '+ Main ID Safe & Undetected\n' +
        '+ Smooth Performance\n' +
        '+ Instant Injection\n' +
        '```\n' +
        '💰 **PRICE LIST**\n' +
        '```ini\n' +
        '🕐 1 Day       ➜  ₹40\n' +
        '📅 1 Week      ➜  ₹199\n' +
        '🗓️ 1 Month     ➜  ₹599\n' +
        '🗿 Lifetime    ➜  ₹2,999\n' +
        '```\n' +
        '> ⚡ **Instant Key Delivery** • 🛠️ **24/7 Support** • 🔒 **100% Anti-Ban Guarantee**'
      )
      .setThumbnail(guildIcon)
      .setFooter({
        text: 'NOXUS • Open a Ticket Below to Purchase',
        iconURL: client.user.displayAvatarURL(),
      })
      .setTimestamp();

    const silentRow = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('ticket:open')
        .setLabel('🎫 Open Ticket / Buy Now')
        .setStyle(ButtonStyle.Success)
        .setEmoji('📩')
    );

    await msg.edit({ embeds: [silentEmbed], components: [silentRow] });
    const updated = await ch.messages.fetch(MESSAGE_ID);
    console.log('✅ Updated Message ID:', updated.id);
    console.log('DESC:\n' + updated.embeds[0].description);
    console.log('BUTTONS:', updated.components[0].components.map(c => c.label + ' [' + c.customId + ']').join(', '));
  } catch (err) {
    console.error('❌ Error updating message:', err);
    process.exit(1);
  }
  process.exit(0);
});

client.login(process.env.DISCORD_TOKEN);
