const { announceVoiceJoin } = require('../utils/vcAnnouncer');

module.exports = {
  name: 'voiceStateUpdate',
  async execute(oldState, newState) {
    try {
      const member = newState?.member;
      if (!member || member.user?.bot) return;

      const joinedChannel = newState.channel;
      if (!joinedChannel) return;

      // Only announce when entering or switching to a different voice channel (ignore mute/deaf/stream toggles)
      if (oldState?.channelId === newState.channelId) return;

      await announceVoiceJoin(joinedChannel, member);
    } catch (err) {
      console.error('voiceStateUpdate error:', err?.message || err);
    }
  },
};
