const { EmbedBuilder, AttachmentBuilder } = require('discord.js');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const path = require('path');
const fs = require('fs');

const WELCOME_CHANNEL_ID = '1413956596639207550'; // 👋・welcome
const TEMPLATE_PATH = path.join(__dirname, '..', 'assets', 'welcome_template.jpg');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member) {
    if (process.env.GUILD_ID && member.guild.id !== process.env.GUILD_ID) return;

    try {
      const channel = member.guild.channels.cache.get(WELCOME_CHANNEL_ID);
      if (!channel) return;

      const memberNumStr = String(member.guild.memberCount).padStart(4, '0');
      let attachment = null;

      if (fs.existsSync(TEMPLATE_PATH)) {
        try {
          const bg = await loadImage(TEMPLATE_PATH);
          const canvas = createCanvas(bg.width, bg.height);
          const ctx = canvas.getContext('2d');

          // 1. Draw Template Background
          ctx.drawImage(bg, 0, 0);

          // 2. Erase any placeholder traces cleanly (matching dark background)
          ctx.save();
          ctx.fillStyle = '#020612';
          // Erase circle inner area
          ctx.beginPath();
          ctx.arc(174, 292, 38.5, 0, Math.PI * 2);
          ctx.closePath();
          ctx.fill();

          // Erase username area
          ctx.fillRect(236, 280, 194, 22);

          // Erase pill member area
          ctx.fillRect(242, 305, 134, 29);
          ctx.restore();

          // 3. Draw User Avatar inside glowing circle
          const cx = 174, cy = 292, r = 38.5;
          try {
            const avatarUrl = member.user.displayAvatarURL({ extension: 'png', size: 128 });
            const avatarImg = await loadImage(avatarUrl);

            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(avatarImg, cx - r, cy - r, r * 2, r * 2);
            ctx.restore();

            // Glowing cyan border
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 2.5;
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 10;
            ctx.stroke();
            ctx.restore();
          } catch (e) {
            console.error('Avatar load error:', e.message);
          }

          // 4. Draw dynamic Username cleanly
          const username = member.user.username.length > 15
            ? member.user.username.slice(0, 15) + '...'
            : member.user.username;

          ctx.save();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 15px Arial, sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText('@' + username, 244, 292);
          ctx.restore();

          // 5. Draw dynamic Member Number cleanly centered in pill
          ctx.save();
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#00f0ff';
          ctx.font = 'bold 11px Arial, sans-serif';
          ctx.shadowColor = '#00f0ff';
          ctx.shadowBlur = 6;
          ctx.fillText('MEMBER #' + memberNumStr, 308, 320);
          ctx.restore();

          const buffer = canvas.toBuffer('image/jpeg');
          attachment = new AttachmentBuilder(buffer, { name: 'welcome_card.jpg' });
        } catch (canvasErr) {
          console.error('Canvas render error, fallback:', canvasErr);
          attachment = new AttachmentBuilder(TEMPLATE_PATH, { name: 'welcome_card.jpg' });
        }
      }

      const welcomeEmbed = new EmbedBuilder()
        .setColor(0x00f0ff) // Neon Electric Cyan
        .setTitle('⚡ WELCOME TO XON OFFICIAL!')
        .setDescription(
          `Welcome ${member} to the server!\n` +
          `You are our **#${memberNumStr}** member. Enjoy your stay! 🎉`
        );

      const files = [];
      if (attachment) {
        welcomeEmbed.setImage('attachment://welcome_card.jpg');
        files.push(attachment);
      }

      await channel.send({
        content: `Hey ${member}, welcome to **${member.guild.name}**! 👋`,
        embeds: [welcomeEmbed],
        files: files,
      });

      console.log(`👋 [JOIN EVENT] Clean dynamic welcome card sent for ${member.user.tag} (#${memberNumStr})`);
    } catch (err) {
      console.error('Welcome event error:', err);
    }
  },
};
