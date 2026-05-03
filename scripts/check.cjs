const mongoose = require('mongoose');

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/vpn_rental');
  const db = mongoose.connection.db;

  const servers = await db.collection('servers').find({}).toArray();
  process.stdout.write('=== SERVERS ===\n');
  for (const s of servers) {
    process.stdout.write(`  ${s.name} | ip=${s.ip} | port=${s.port} | host=${s.host}\n`);
  }

  const subs = await db.collection('subscriptions').find({}).toArray();
  process.stdout.write(`\n=== SUBSCRIPTIONS (${subs.length}) ===\n`);
  for (const s of subs) {
    process.stdout.write(`  ${s.vless_url}\n`);
  }

  await mongoose.disconnect();
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });
