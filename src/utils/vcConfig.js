const fs = require('fs');
const path = require('path');

const CONFIG_PATH = path.join(__dirname, '..', 'data', 'vcConfig.json');

const VOICE_PRESETS = {
  neerja: {
    id: 'en-IN-NeerjaNeural',
    label: 'Neerja (Indian Girl Voice)',
  },
  jenny: {
    id: 'en-US-JennyNeural',
    label: 'Jenny (US Girl Voice)',
  },
  swara: {
    id: 'hi-IN-SwaraNeural',
    label: 'Swara (Hindi Girl Voice)',
  },
};

const DEFAULT_CONFIG = {
  enabled: true,
  voiceKey: 'neerja',
  phrase: 'Welcome, {name}',
  channelId: null, // null = works in every voice channel in the server
};

function readAll() {
  try {
    if (!fs.existsSync(CONFIG_PATH)) return {};
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')) || {};
  } catch (err) {
    console.error('Error reading vcConfig.json:', err.message);
    return {};
  }
}

function writeAll(data) {
  try {
    fs.mkdirSync(path.dirname(CONFIG_PATH), { recursive: true });
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error saving vcConfig.json:', err.message);
  }
}

function getVcConfig(guildId) {
  const all = readAll();
  const saved = all[guildId] || {};
  const merged = { ...DEFAULT_CONFIG, ...saved };
  const preset = VOICE_PRESETS[merged.voiceKey] || VOICE_PRESETS.neerja;
  return {
    ...merged,
    voiceId: preset.id,
    voiceLabel: preset.label,
  };
}

function updateVcConfig(guildId, patch) {
  const all = readAll();
  const prev = all[guildId] || {};
  all[guildId] = {
    ...DEFAULT_CONFIG,
    ...prev,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  writeAll(all);
  return getVcConfig(guildId);
}

module.exports = {
  VOICE_PRESETS,
  getVcConfig,
  updateVcConfig,
};
