const fs = require('fs');
const { Readable } = require('stream');
const { PermissionFlagsBits } = require('discord.js');

// Ensure prism-media uses bundled @ffmpeg-installer/ffmpeg binary across Windows & Linux containers
try {
  const ffmpegInstaller = require('@ffmpeg-installer/ffmpeg');
  if (ffmpegInstaller?.path && fs.existsSync(ffmpegInstaller.path)) {
    process.env.FFMPEG_PATH = ffmpegInstaller.path;
  }
} catch {}

const {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  entersState,
  AudioPlayerStatus,
  VoiceConnectionStatus,
  StreamType,
  NoSubscriberBehavior,
  getVoiceConnection,
} = require('@discordjs/voice');
const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');
const googleTTS = require('google-tts-api');
const { getVcConfig } = require('./vcConfig');

const ttsCache = new Map();
const MAX_TTS_CACHE = 80;
const guildStates = new Map(); // guildId -> { queue: Array, processing: boolean, idleTimer: Timeout | null }

/**
 * Clean display text for natural girl-voice TTS pronunciation.
 * Converts stylized Unicode fonts (e.g. 𝗫𝗢𝗡 -> XON) and removes emojis/symbols.
 */
function sanitizeForSpeech(raw) {
  if (!raw) return '';
  let text = String(raw)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) return '';
  const words = text.split(' ').slice(0, 4).join(' ');
  return words.length > 32 ? words.slice(0, 32).trim() : words;
}

/**
 * Returns ONLY the user's Display Name (server nickname or Discord globalName),
 * falling back to cleaned username only when no Display Name is configured.
 */
function getSpokenDisplayName(member) {
  const preferred = member?.nickname || member?.user?.globalName;
  let spoken = sanitizeForSpeech(preferred);

  if (!spoken && member?.user?.username) {
    const cleanedUsername =
      member.user.username.replace(/[_\d]+$/g, '').trim() || member.user.username;
    spoken = sanitizeForSpeech(cleanedUsername);
  }
  return spoken || 'friend';
}

function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)
    ),
  ]);
}

async function synthesizeGirlVoiceMp3(text, voiceId = 'en-IN-NeerjaNeural') {
  const cacheKey = `${voiceId}::${text}`;
  if (ttsCache.has(cacheKey)) {
    return ttsCache.get(cacheKey);
  }

  let mp3Buffer = null;

  // 1. Primary: Natural female Neural voice via Edge TTS
  const tts = new MsEdgeTTS();
  try {
    await withTimeout(
      tts.setMetadata(voiceId, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3),
      5000,
      'EdgeTTS metadata'
    );
    const { audioStream } = tts.toStream(text);
    const chunks = [];
    await withTimeout(
      (async () => {
        for await (const chunk of audioStream) {
          chunks.push(chunk);
        }
      })(),
      6000,
      'EdgeTTS stream'
    );
    if (chunks.length > 0) {
      mp3Buffer = Buffer.concat(chunks);
    }
  } catch (err) {
    console.warn(`EdgeTTS fallback triggered (${voiceId}):`, err.message);
  } finally {
    try {
      tts.close();
    } catch {}
  }

  // 2. Fallback: Google Translate TTS female voice
  if (!mp3Buffer || mp3Buffer.length < 100) {
    const lang = voiceId.startsWith('hi') ? 'hi' : 'en';
    const b64 = await withTimeout(
      googleTTS.getAudioBase64(text, { lang, slow: false }),
      5000,
      'GoogleTTS'
    );
    mp3Buffer = Buffer.from(b64, 'base64');
  }

  if (mp3Buffer && mp3Buffer.length > 0) {
    if (ttsCache.size >= MAX_TTS_CACHE) {
      const oldestKey = ttsCache.keys().next().value;
      ttsCache.delete(oldestKey);
    }
    ttsCache.set(cacheKey, mp3Buffer);
  }
  return mp3Buffer;
}

function getGuildState(guildId) {
  let state = guildStates.get(guildId);
  if (!state) {
    state = { queue: [], processing: false, idleTimer: null };
    guildStates.set(guildId, state);
  }
  return state;
}

function scheduleDisconnect(guildId, delayMs = 5000) {
  const state = getGuildState(guildId);
  if (state.idleTimer) clearTimeout(state.idleTimer);
  state.idleTimer = setTimeout(() => {
    const cur = guildStates.get(guildId);
    if (cur && !cur.processing && cur.queue.length === 0) {
      const conn = getVoiceConnection(guildId);
      if (conn) {
        try {
          conn.destroy();
        } catch {}
      }
      guildStates.delete(guildId);
    }
  }, delayMs);
}

async function connectToChannel(channel) {
  const guild = channel.guild;
  let connection = getVoiceConnection(guild.id);

  if (!connection || connection.joinConfig.channelId !== channel.id) {
    if (connection) {
      try {
        connection.destroy();
      } catch {}
    }
    connection = joinVoiceChannel({
      channelId: channel.id,
      guildId: guild.id,
      adapterCreator: guild.voiceAdapterCreator,
      selfDeaf: true,
      selfMute: false,
    });
    connection.on('error', err => {
      console.error(`Voice connection error (${guild.name}):`, err?.message || err);
    });
  }

  await entersState(connection, VoiceConnectionStatus.Ready, 15_000);
  return connection;
}

async function processGuildQueue(guildId) {
  const state = getGuildState(guildId);
  if (state.processing) return;
  state.processing = true;

  if (state.idleTimer) {
    clearTimeout(state.idleTimer);
    state.idleTimer = null;
  }

  const player = createAudioPlayer({
    behaviors: { noSubscriber: NoSubscriberBehavior.Pause },
  });
  player.on('error', err => {
    console.error(`Voice audio player error (${guildId}):`, err?.message || err);
  });

  try {
    while (state.queue.length > 0) {
      const job = state.queue.shift();
      const { channel, memberId, text, voiceId, forceTest } = job;

      // Skip if user already left the VC unless triggered explicitly via /vc test
      if (!forceTest && !channel.members.has(memberId)) continue;

      const mp3Buffer = await synthesizeGirlVoiceMp3(text, voiceId);
      if (!mp3Buffer || mp3Buffer.length === 0) continue;

      const connection = await connectToChannel(channel);
      connection.subscribe(player);

      const resource = createAudioResource(Readable.from(mp3Buffer), {
        inputType: StreamType.Arbitrary,
      });
      player.play(resource);

      await entersState(player, AudioPlayerStatus.Playing, 5000).catch(() => {});
      await entersState(player, AudioPlayerStatus.Idle, 15_000).catch(() => {});
      await new Promise(resolve => setTimeout(resolve, 350));
    }
  } catch (err) {
    console.error(`VC announcement error (${guildId}):`, err?.message || err);
  } finally {
    player.stop(true);
    state.processing = false;
    scheduleDisconnect(guildId, 5000);
  }
}

async function canSpeakInChannel(channel) {
  if (!channel || !channel.guild || !channel.isVoiceBased()) return false;
  const guild = channel.guild;
  const me = guild.members.me || (await guild.members.fetchMe().catch(() => null));
  if (!me) return false;

  const perms = channel.permissionsFor(me);
  if (!perms) return false;
  if (
    !perms.has(PermissionFlagsBits.ViewChannel) ||
    !perms.has(PermissionFlagsBits.Connect) ||
    !perms.has(PermissionFlagsBits.Speak)
  ) {
    return false;
  }

  if (
    channel.userLimit > 0 &&
    channel.members.size >= channel.userLimit &&
    !perms.has(PermissionFlagsBits.MoveMembers)
  ) {
    return false;
  }
  return true;
}

async function announceVoiceJoin(channel, member, { forceTest = false } = {}) {
  if (!channel || !member || !channel.guild) return { ok: false, reason: 'missing_context' };
  const guild = channel.guild;
  const cfg = getVcConfig(guild.id);

  if (!forceTest) {
    if (!cfg.enabled) return { ok: false, reason: 'disabled' };
    if (cfg.channelId && cfg.channelId !== channel.id) return { ok: false, reason: 'wrong_channel' };
    if (guild.afkChannelId && guild.afkChannelId === channel.id) return { ok: false, reason: 'afk_channel' };
  }

  const permitted = await canSpeakInChannel(channel);
  if (!permitted) return { ok: false, reason: 'missing_permissions' };

  const spokenName = getSpokenDisplayName(member);
  const template = cfg.phrase || 'Welcome, {name}';
  const text = template.includes('{name}') ? template.replace(/\{name\}/g, spokenName) : `${template} ${spokenName}`;

  const state = getGuildState(guild.id);
  if (state.queue.length >= 5) {
    state.queue.shift();
  }
  state.queue.push({
    channel,
    memberId: member.id,
    spokenName,
    text,
    voiceId: cfg.voiceId,
    forceTest,
  });

  processGuildQueue(guild.id);
  return { ok: true, spokenName, text, voiceLabel: cfg.voiceLabel };
}

module.exports = {
  announceVoiceJoin,
  getSpokenDisplayName,
  synthesizeGirlVoiceMp3,
};
