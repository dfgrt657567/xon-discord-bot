const { syncGuildCommands } = require('../handlers/commandHandler');

module.exports = {
  name: 'guildCreate',
  async execute(guild, client) {
    console.log(`📥 Joined new server: ${guild.name} (${guild.id}) — ${guild.memberCount} members`);
    if (client?.commands?.size) {
      const payload = [...client.commands.values()].map(c => c.data.toJSON());
      await syncGuildCommands(guild, payload);
    }
  },
};
