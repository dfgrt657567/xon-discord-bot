module.exports = {
  name: 'guildCreate',
  async execute(guild, client) {
    console.log(`📥 Joined new server: ${guild.name} (${guild.id}) — ${guild.memberCount} members`);
  },
};
