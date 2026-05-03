const fs = require('fs');
const mongoose = require('mongoose');

async function main() {
  let output = '';
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/vpn_rental', { serverSelectionTimeoutMS: 3000 });
    output += 'CONNECTED\n';

    const db = mongoose.connection.db;
    const servers = await db.collection('servers').find({}).toArray();
    output += `Servers: ${servers.length}\n`;
    for (const s of servers) {
      output += `  ${s.name} | ip=${s.ip} | port=${s.port} | host=${s.host}\n`;
    }

    const subs = await db.collection('subscriptions').find({}).toArray();
    output += `Subscriptions: ${subs.length}\n`;
    for (const s of subs) {
      output += `  ${s.vless_url}\n`;
    }

    await mongoose.disconnect();
  } catch (e) {
    output += 'ERROR: ' + e.message + '\n';
  }
  fs.writeFileSync('scripts/result.txt', output);
}

main().then(() => process.exit(0)).catch(e => {
  require('fs').writeFileSync('scripts/result.txt', 'CRASH: ' + e.message);
  process.exit(1);
});
