import mongoose from 'mongoose';

const MONGODB_URI = 'mongodb://127.0.0.1:27017/vpn_rental';
await mongoose.connect(MONGODB_URI);
const db = mongoose.connection.db;

// 1. Update all servers
const result = await db.collection('servers').updateMany(
  {},
  { $set: { ip: 'home.kaizermc.xyz', port: 2123, host: 'home.kaizermc.xyz' } }
);
console.log(`Updated ${result.modifiedCount} server(s)`);

// 2. Fix existing subscription VLESS URLs
const subs = await db.collection('subscriptions').find({}).toArray();
let fixed = 0;
for (const sub of subs) {
  if (sub.vless_url) {
    let newUrl = sub.vless_url
      .replace(/(@)[^:]+(:)\d+/, '$1home.kaizermc.xyz${2}2123')
      .replace(/host=[^&]+/, 'host=home.kaizermc.xyz');
    // fix with proper replacement
    newUrl = sub.vless_url
      .replace(/@[^:]+:\d+/, '@home.kaizermc.xyz:2123')
      .replace(/host=[^&]+/, 'host=home.kaizermc.xyz');
    if (newUrl !== sub.vless_url) {
      await db.collection('subscriptions').updateOne(
        { _id: sub._id },
        { $set: { vless_url: newUrl } }
      );
      fixed++;
    }
  }
}
console.log(`Fixed ${fixed} subscription URL(s)`);

// 3. Show current state
const servers = await db.collection('servers').find({}).toArray();
for (const s of servers) {
  console.log(`Server: ${s.name} | ip=${s.ip} port=${s.port} host=${s.host}`);
}

await mongoose.disconnect();
process.exit(0);
