module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    console.log('');
    console.log('╔══════════════════════════════════════╗');
    console.log(`║  🤖 Bot Online: ${client.user.tag.padEnd(21)}║`);
    console.log(`║  📡 Servers: ${String(client.guilds.cache.size).padEnd(25)}║`);
    console.log(`║  👥 Users: ${String(client.users.cache.size).padEnd(27)}║`);
    console.log('╚══════════════════════════════════════╝');
    console.log('');

    // Set bot activity status
    client.user.setPresence({
      activities: [{ name: '/help | Ticket System', type: 3 }], // type 3 = Watching
      status: 'online',
    });
  },
};
