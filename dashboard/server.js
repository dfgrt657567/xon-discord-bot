const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PORT = process.env.SERVER_PORT || process.env.PORT || 3000;
const HOST = '0.0.0.0';

let discordClient = null;

// Bot client set karne ke liye
function setClient(client) {
  discordClient = client;
}

// ─── API: Get all channels ──────────────────────────────────
app.get('/api/channels', (req, res) => {
  if (!discordClient) return res.status(500).json({ error: 'Bot not ready' });

  const guild = discordClient.guilds.cache.get(process.env.GUILD_ID);
  if (!guild) return res.status(404).json({ error: 'Guild not found' });

  const channels = guild.channels.cache
    .filter(ch => ch.type === 0) // 0 = GuildText
    .map(ch => ({
      id: ch.id,
      name: ch.name,
      category: ch.parent ? ch.parent.name : 'No Category',
      categoryId: ch.parentId,
    }))
    .sort((a, b) => a.category.localeCompare(b.category));

  res.json(channels);
});

// ─── API: Get categories ────────────────────────────────────
app.get('/api/categories', (req, res) => {
  if (!discordClient) return res.status(500).json({ error: 'Bot not ready' });

  const guild = discordClient.guilds.cache.get(process.env.GUILD_ID);
  if (!guild) return res.status(404).json({ error: 'Guild not found' });

  const categories = guild.channels.cache
    .filter(ch => ch.type === 4) // 4 = GuildCategory
    .map(ch => ({ id: ch.id, name: ch.name }))
    .sort((a, b) => a.name.localeCompare(b.name));

  res.json(categories);
});

// ─── API: Send message to channel ──────────────────────────
app.post('/api/send', async (req, res) => {
  if (!discordClient) return res.status(500).json({ error: 'Bot not ready' });

  const { channelId, content, embed } = req.body;

  if (!channelId) return res.status(400).json({ error: 'channelId is required' });
  if (!content && !embed) return res.status(400).json({ error: 'content or embed is required' });

  try {
    const channel = discordClient.channels.cache.get(channelId);
    if (!channel) return res.status(404).json({ error: 'Channel not found' });

    const messagePayload = {};

    if (content) messagePayload.content = content;

    if (embed && embed.title) {
      const { EmbedBuilder } = require('discord.js');
      const embedObj = new EmbedBuilder();

      if (embed.title) embedObj.setTitle(embed.title);
      if (embed.description) embedObj.setDescription(embed.description);
      if (embed.color) embedObj.setColor(embed.color);
      if (embed.footer) embedObj.setFooter({ text: embed.footer });
      embedObj.setTimestamp();

      messagePayload.embeds = [embedObj];
    }

    await channel.send(messagePayload);
    res.json({ success: true, message: 'Message sent!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── API: Bot info ──────────────────────────────────────────
app.get('/api/info', (req, res) => {
  if (!discordClient) return res.status(500).json({ error: 'Bot not ready' });

  const guild = discordClient.guilds.cache.get(process.env.GUILD_ID);

  res.json({
    botName: discordClient.user.tag,
    botAvatar: discordClient.user.displayAvatarURL(),
    guildName: guild?.name,
    guildIcon: guild?.iconURL(),
    memberCount: guild?.memberCount,
    channelCount: guild?.channels.cache.filter(c => c.type === 0).size,
  });
});

function startDashboard(client) {
  setClient(client);
  app.listen(PORT, HOST, () => {
    console.log(`🌐 Dashboard running at: http://${HOST}:${PORT}`);
  });
}

module.exports = { startDashboard };
