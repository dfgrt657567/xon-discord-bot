const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', 'data', 'welcomeConfig.json');

// Default pre-configured guilds so ephemeral deployments (e.g. Render) keep working out of the box
const DEFAULT_GUILDS = {
  '1413956596035489864': {
    channelId: '1413956596639207550', // XON OFFICIAL #👋・ᴡᴇʟᴄᴏᴍᴇ
    enabled: true,
  },
};

function readAll() {
  try {
    if (!fs.existsSync(CONFIG_PATH)) {
      return { ...DEFAULT_GUILDS };
    }
    const parsed = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
    return { ...DEFAULT_GUILDS, ...parsed };
  } catch (err) {
    console.error('Error reading welcomeConfig.json:', err.message);
    return { ...DEFAULT_GUILDS };
  }
}

function writeAll(data) {
  try {
    fs.mkdirSync(path.dirname(CONFIG_PATH), { recursive: true });
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error saving welcomeConfig.json:', err.message);
  }
}

function getWelcomeConfig(guildId) {
  const all = readAll();
  return all[guildId] || null;
}

function setWelcomeChannel(guildId, channelId) {
  const all = readAll();
  all[guildId] = { channelId, enabled: true, updatedAt: new Date().toISOString() };
  writeAll(all);
  return all[guildId];
}

function disableWelcome(guildId) {
  const all = readAll();
  const prev = all[guildId] || {};
  all[guildId] = { ...prev, enabled: false, updatedAt: new Date().toISOString() };
  writeAll(all);
  return all[guildId];
}

module.exports = {
  getWelcomeConfig,
  setWelcomeChannel,
  disableWelcome,
};
