const { Client, GatewayIntentBits, Collection, Partials } = require('discord.js');
const { loadCommands } = require('./handlers/commandHandler');
const { loadEvents } = require('./handlers/eventHandler');
const { startDashboard } = require('../dashboard/server');
require('dotenv').config();

// ✅ Create Discord Client
const client = new Client({
  rest: { timeout: 60_000 },
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.DirectMessages,
  ],
  partials: [Partials.Channel, Partials.Message, Partials.Reaction],
});

// ✅ Collections for commands and cooldowns
client.commands = new Collection();
client.cooldowns = new Collection();

// ✅ Load Commands and Events
loadCommands(client);
loadEvents(client);

// ✅ Start Dashboard
client.once('ready', () => {
  startDashboard(client);
});

// ✅ Login
client.login(process.env.DISCORD_TOKEN);
