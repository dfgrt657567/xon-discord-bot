const { REST } = require('@discordjs/rest');
const { Routes } = require('discord.js');
require('dotenv').config();

// Direct imports — 100% immune to filesystem/Docker/Linux scandir errors
const commandList = [
  require('../commands/fun/help'),
  require('../commands/fun/serverinfo'),
  require('../commands/fun/silentalm'),
  require('../commands/fun/userinfo'),
  require('../commands/moderation/ban'),
  require('../commands/moderation/kick'),
  require('../commands/moderation/timeout'),
  require('../commands/moderation/warn'),
  require('../commands/tickets/ticket'),
];

function loadCommands(client) {
  const commands = [];

  for (const command of commandList) {
    if (command.data && command.execute) {
      client.commands.set(command.data.name, command);
      commands.push(command.data.toJSON());
      console.log(`✅ Loaded command: /${command.data.name}`);
    }
  }

  // Register slash commands to XON OFFICIAL server
  client.once('ready', async () => {
    try {
      const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
      const guildId = process.env.GUILD_ID;

      console.log(`🔄 Registering ${commands.length} commands to guild: ${guildId}`);

      await rest.put(
        Routes.applicationGuildCommands(process.env.CLIENT_ID, guildId),
        { body: commands }
      );

      console.log(`✅ All slash commands registered to XON OFFICIAL!`);
    } catch (error) {
      console.error('❌ Error registering commands:', error);
    }
  });
}

module.exports = { loadCommands };
