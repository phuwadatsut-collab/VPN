import mongoose from 'mongoose';
await mongoose.connect('mongodb://127.0.0.1:27017/vpn_rental');
const db = mongoose.connection.db;

const servers = await db.collection('servers').find({}).toArray();
console.log('=== SERVERS ===');
for (const s of servers) {
  console.log(`  ${s.name} | ip=${s.ip} | port=${s.port} | host=${s.host}`);
}

const subs = await db.collection('subscriptions').find({}).toArray();
console.log(`\n=== SUBSCRIPTIONS (${subs.length}) ===`);
for (const s of subs) {
  console.log(`  ${s.vless_url}`);
}

await mongoose.disconnect();
process.exit(0);
