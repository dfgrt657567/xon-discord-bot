const path = require('path');
const fs = require('fs');
const { EmbedBuilder, AttachmentBuilder } = require('discord.js');
const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');
const { parseGIF, decompressFrame } = require('gifuct-js');
const { GIFEncoder, quantize, applyPalette } = require('gifenc');

const GIF_TEMPLATE_PATH = path.join(__dirname, '..', 'assets', 'welcome_template.gif');
const STATIC_TEMPLATE_PATH = path.join(__dirname, '..', 'assets', 'welcome_template.jpg');
const FONT_PATH = path.join(__dirname, '..', 'assets', 'fonts', 'PlayfairDisplay-Italic.ttf');

let fontRegistered = false;
function ensureFont() {
  if (!fontRegistered && fs.existsSync(FONT_PATH)) {
    GlobalFonts.registerFromPath(FONT_PATH, 'PlayfairItalic');
    fontRegistered = true;
  }
}

// Serialize heavy GIF renders one at a time to protect memory on 512MB containers
let renderQueue = Promise.resolve();
function enqueueRender(task) {
  const run = renderQueue.then(task, task);
  renderQueue = run.catch(() => {});
  return run;
}

/**
 * Resolve clean user display name (avoid showing numbered @username handles when possible).
 */
function getCleanDisplayName(member) {
  let rawDisplay = member.nickname || member.user.globalName;
  if (!rawDisplay) {
    const stripped = member.user.username.replace(/[_\d]+$/g, '').trim();
    rawDisplay = stripped.length >= 2 ? stripped : member.user.username;
  }
  return rawDisplay.length > 16 ? rawDisplay.slice(0, 16) + '...' : rawDisplay;
}

/**
 * Pre-renders the member's circular mirror avatar and Playfair Italic display name.
 */
async function createWelcomeOverlay(member, W, H) {
  ensureFont();
  const overlayCanvas = createCanvas(W, H);
  const oCtx = overlayCanvas.getContext('2d');
  oCtx.imageSmoothingEnabled = true;
  oCtx.imageSmoothingQuality = 'high';

  // Enlarged full mirror circle fit (normalized from 1280x720 v8.mp4 source coordinates)
  const cx = (848 / 1280) * W;
  const cy = (384 / 720) * H;
  const rx = (146 / 1280) * W;
  const ry = (146 / 720) * H;

  try {
    const avatarUrl = member.user.displayAvatarURL({ extension: 'png', size: 256 });
    const avatarImg = await loadImage(avatarUrl);

    oCtx.save();
    oCtx.beginPath();
    oCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    oCtx.closePath();
    oCtx.clip();
    oCtx.drawImage(avatarImg, cx - rx, cy - ry, rx * 2, ry * 2);

    const edgeGrad = oCtx.createRadialGradient(cx, cy, rx * 0.80, cx, cy, ry);
    edgeGrad.addColorStop(0, 'rgba(255, 240, 235, 0)');
    edgeGrad.addColorStop(1, 'rgba(110, 42, 42, 0.45)');
    oCtx.fillStyle = edgeGrad;
    oCtx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    oCtx.restore();
  } catch (e) {
    console.error('Avatar load error:', e.message);
  }

  // Stylish display name right under cursive "Welcome"
  const displayName = getCleanDisplayName(member);
  const tx = (227 / 1280) * W;
  const ty = (468 / 720) * H;
  const maxW = (340 / 1280) * W;

  oCtx.save();
  oCtx.textAlign = 'center';
  oCtx.textBaseline = 'middle';
  oCtx.font = `bold ${Math.round((54 / 1280) * W)}px PlayfairItalic, Georgia, sans-serif`;

  oCtx.shadowColor = 'rgba(65, 16, 38, 0.95)';
  oCtx.shadowBlur = 9;
  oCtx.lineWidth = 2.8;
  oCtx.strokeStyle = 'rgba(92, 24, 52, 0.92)';
  oCtx.strokeText(displayName, tx, ty, maxW);

  const tGrad = oCtx.createLinearGradient(0, ty - 9, 0, ty + 9);
  tGrad.addColorStop(0, '#fff7f5');
  tGrad.addColorStop(0.55, '#ffe0e8');
  tGrad.addColorStop(1, '#f7adc4');
  oCtx.shadowColor = 'rgba(255, 170, 200, 0.85)';
  oCtx.shadowBlur = 5;
  oCtx.fillStyle = tGrad;
  oCtx.fillText(displayName, tx, ty, maxW);
  oCtx.restore();

  return overlayCanvas;
}

let cachedBuffers = null;
function getRenderBuffers(sw, sh, w, h) {
  if (
    cachedBuffers &&
    cachedBuffers.sw === sw &&
    cachedBuffers.sh === sh &&
    cachedBuffers.w === w &&
    cachedBuffers.h === h
  ) {
    return cachedBuffers;
  }
  const compCanvas = createCanvas(sw, sh);
  const patchCanvas = createCanvas(sw, sh);
  const patchCtx = patchCanvas.getContext('2d');
  const outCanvas = createCanvas(w, h);
  const outCtx = outCanvas.getContext('2d');
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'medium';
  cachedBuffers = {
    sw,
    sh,
    w,
    h,
    compCanvas,
    compCtx: compCanvas.getContext('2d'),
    patchCanvas,
    patchCtx,
    patchImageData: patchCtx.createImageData(sw, sh),
    outCanvas,
    outCtx,
  };
  return cachedBuffers;
}

async function generateAnimatedGifAttachment(member) {
  return enqueueRender(async () => {
    const raw = fs.readFileSync(GIF_TEMPLATE_PATH);
    const gif = parseGIF(raw);
    const imgFrames = gif.frames.filter(f => f.image);
    const SW = gif.lsd.width;
    const SH = gif.lsd.height;
    const W = 384;
    const H = 216;

    const overlayCanvas = await createWelcomeOverlay(member, W, H);
    const {
      compCanvas,
      compCtx,
      patchCanvas,
      patchCtx,
      patchImageData,
      outCanvas,
      outCtx,
    } = getRenderBuffers(SW, SH, W, H);
    compCtx.clearRect(0, 0, SW, SH);

    const encoder = GIFEncoder();
    let previousImageData = null;

    for (let i = 0; i < imgFrames.length; i++) {
      const f = decompressFrame(imgFrames[i], gif.gct, true);
      if (f.disposalType === 3) {
        previousImageData = compCtx.getImageData(0, 0, SW, SH);
      }

      const { width, height, left, top } = f.dims;
      const copyW = Math.min(width, SW);
      const copyH = Math.min(height, SH);
      const src = f.patch;
      for (let row = 0; row < copyH; row++) {
        patchImageData.data.set(
          src.subarray(row * width * 4, row * width * 4 + copyW * 4),
          row * SW * 4
        );
      }
      patchCtx.putImageData(patchImageData, 0, 0, 0, 0, copyW, copyH);
      compCtx.drawImage(patchCanvas, 0, 0, copyW, copyH, left, top, copyW, copyH);

      outCtx.clearRect(0, 0, W, H);
      outCtx.drawImage(compCanvas, 0, 0, W, H);
      outCtx.drawImage(overlayCanvas, 0, 0);

      const rgba = outCanvas.data();
      const palette = quantize(rgba, 128);
      const index = applyPalette(rgba, palette);
      encoder.writeFrame(index, W, H, {
        palette,
        delay: 40, // 25 FPS smooth real-time playback for v8 blink loop
        repeat: i === 0 ? 0 : undefined,
      });

      if (f.disposalType === 2) {
        compCtx.clearRect(left, top, width, height);
      } else if (f.disposalType === 3 && previousImageData) {
        compCtx.putImageData(previousImageData, 0, 0);
      }

      // Yield to the event loop every 4 frames so /userinfo, /ticket, /health & heartbeats stay responsive
      if ((i & 3) === 3) {
        await new Promise(resolve => setImmediate(resolve));
      }
    }

    encoder.finish();
    const bytes = encoder.bytes();
    const buffer = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    return new AttachmentBuilder(buffer, { name: 'welcome_card.gif' });
  });
}

/**
 * Builds the complete Discord welcome message payload tailored to the current server & bot nickname.
 */
async function buildWelcomePayload(member) {
  const guild = member.guild;
  const me = guild.members.me || await guild.members.fetchMe().catch(() => null);
  const botDisplayName = me?.displayName || member.client.user.username;
  const guildIcon = guild.iconURL({ dynamic: true }) || member.client.user.displayAvatarURL();

  let attachment = null;
  let imageName = 'welcome_card.gif';

  if (fs.existsSync(GIF_TEMPLATE_PATH)) {
    try {
      attachment = await generateAnimatedGifAttachment(member);
    } catch (err) {
      console.error('Animated GIF welcome fallback triggered:', err.message);
    }
  }

  if (!attachment && fs.existsSync(STATIC_TEMPLATE_PATH)) {
    attachment = new AttachmentBuilder(STATIC_TEMPLATE_PATH, { name: 'welcome_card.jpg' });
    imageName = 'welcome_card.jpg';
  }

  const embed = new EmbedBuilder()
    .setColor(0xff9ebb)
    .setDescription(`👋 Welcome ${member}!`)
    .setFooter({
      text: `${botDisplayName} • ${guild.name}`,
      iconURL: guildIcon,
    })
    .setTimestamp();

  const files = [];
  if (attachment) {
    embed.setImage(`attachment://${imageName}`);
    files.push(attachment);
  }

  return {
    content: `${member}`,
    embeds: [embed],
    files,
  };
}

module.exports = {
  buildWelcomePayload,
  getCleanDisplayName,
};
