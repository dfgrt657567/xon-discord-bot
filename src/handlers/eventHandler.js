const events = [
  require('../events/ready'),
  require('../events/interactionCreate'),
  require('../events/guildCreate'),
  require('../events/guildMemberAdd'),
  require('../events/voiceStateUpdate'),
];

function loadEvents(client) {
  for (const event of events) {
    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args, client));
    } else {
      client.on(event.name, (...args) => event.execute(...args, client));
    }
    console.log(`✅ Loaded event: ${event.name}`);
  }
}

module.exports = { loadEvents };
