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
  require('../commands/utility/welcome'),
  require('../commands/utility/vc'),
];

async function syncGuildCommands(guild, commandsPayload) {
  if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID) return;
  try {
    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
    const guildId = typeof guild === 'string' ? guild : guild.id;
    const guildLabel = typeof guild === 'string' ? guild : `${guild.name} (${guild.id})`;
    console.log(`🔄 Registering ${commandsPayload.length} commands to guild: ${guildLabel}`);
    await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, guildId), { body: commandsPayload });
    console.log(`✅ Slash commands registered to ${guildLabel}!`);
  } catch (error) {
    console.error(`❌ Error registering commands for guild ${guild?.id || guild}:`, error.message);
  }
}

function loadCommands(client) {
  const commands = [];

  for (const command of commandList) {
    if (command.data && command.execute) {
      client.commands.set(command.data.name, command);
      commands.push(command.data.toJSON());
      console.log(`✅ Loaded command: /${command.data.name}`);
    }
  }

  // Register slash commands to every active guild
  client.once('ready', async () => {
    for (const [, guild] of client.guilds.cache) {
      await syncGuildCommands(guild, commands);
    }
  });
}

module.exports = { loadCommands, syncGuildCommands };
