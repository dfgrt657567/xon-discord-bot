const { getWelcomeConfig } = require('../utils/welcomeConfig');
const { buildWelcomePayload } = require('../utils/welcomeCard');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member) {
    if (!member?.guild || member.user?.bot) return;

    const cfg = getWelcomeConfig(member.guild.id);
    if (!cfg || !cfg.enabled || !cfg.channelId) return;

    try {
      const channel =
        member.guild.channels.cache.get(cfg.channelId) ||
        (await member.guild.channels.fetch(cfg.channelId).catch(() => null));
      if (!channel || !channel.isTextBased()) return;

      const payload = await buildWelcomePayload(member);
      await channel.send(payload);
    } catch (err) {
      console.error(`Welcome event error (${member.guild.name}):`, err);
    }
  },
};
