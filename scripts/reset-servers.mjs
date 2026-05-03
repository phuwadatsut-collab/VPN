import mongoose from 'mongoose';

const MONGODB_URI = 'mongodb://127.0.0.1:27017/vpn_rental';

await mongoose.connect(MONGODB_URI);
const db = mongoose.connection.db;

const delServers = await db.collection('servers').deleteMany({});
console.log(`Deleted ${delServers.deletedCount} servers`);

const delSubs = await db.collection('subscriptions').deleteMany({});
console.log(`Deleted ${delSubs.deletedCount} subscriptions`);

console.log('Done — new default server will be seeded on next app request.');
await mongoose.disconnect();
process.exit(0);
