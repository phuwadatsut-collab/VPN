/**
 * Xray config manager
 * Adds/removes VLESS users by editing config.json and restarting Xray
 */
import { readFileSync, writeFileSync } from 'fs';
import { exec } from 'child_process';
import path from 'path';
import os from 'os';

const IS_LINUX = os.platform() === 'linux';
const CONFIG_PATH = process.env.XRAY_CONFIG || (IS_LINUX
  ? '/usr/local/etc/xray/config.json'
  : path.join(process.cwd(), 'VPN', 'Xray-windows-64', 'config.json'));
const XRAY_EXE = process.env.XRAY_EXE || (IS_LINUX
  ? '/usr/local/bin/xray'
  : path.join(process.cwd(), 'VPN', 'Xray-windows-64', 'xray.exe'));

function readConfig() {
  return JSON.parse(readFileSync(CONFIG_PATH, 'utf-8'));
}

function writeConfig(config) {
  writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2));
}

function restartXray() {
  return new Promise((resolve) => {
    if (IS_LINUX) {
      exec('systemctl restart xray', (err) => {
        if (err) console.error('Xray restart error:', err.message);
        else console.log('Xray: Restarted via systemctl');
        resolve(true);
      });
    } else {
      exec('taskkill /F /IM xray.exe 2>nul', () => {
        setTimeout(() => {
          const child = exec(`start /B "" "${XRAY_EXE}" run -config "${CONFIG_PATH}"`);
          child.unref();
          console.log('Xray: Restarted');
          resolve(true);
        }, 1000);
      });
    }
  });
}

export async function addUser(uuid, email) {
  try {
    const config = readConfig();
    const inbound = config.inbounds.find(i => i.tag === 'vless-in');
    if (!inbound) throw new Error('vless-in inbound not found');

    // Check if UUID already exists
    const exists = inbound.settings.clients.some(c => c.id === uuid);
    if (exists) {
      console.log(`Xray: User ${uuid} already exists`);
      return true;
    }

    inbound.settings.clients.push({
      id: uuid,
      email: email || `user-${uuid}`
    });

    writeConfig(config);
    await restartXray();
    console.log(`Xray: Added user ${uuid}`);
    return true;
  } catch (err) {
    console.error(`Xray: Failed to add user ${uuid}:`, err.message);
    return false;
  }
}

export async function removeUser(uuid) {
  try {
    const config = readConfig();
    const inbound = config.inbounds.find(i => i.tag === 'vless-in');
    if (!inbound) return false;

    inbound.settings.clients = inbound.settings.clients.filter(c => c.id !== uuid);
    writeConfig(config);
    await restartXray();
    console.log(`Xray: Removed user ${uuid}`);
    return true;
  } catch (err) {
    console.error(`Xray: Failed to remove user ${uuid}:`, err.message);
    return false;
  }
}

export async function syncAllUsers() {
  try {
    const mongoose = (await import('mongoose')).default;
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/vpn_rental';

    if (!mongoose.connection.readyState) {
      await mongoose.connect(MONGODB_URI);
    }

    const db = mongoose.connection.db;
    const subs = await db.collection('subscriptions').find({
      status: 'active',
      end_date: { $gt: new Date() }
    }).toArray();

    const config = readConfig();
    const inbound = config.inbounds.find(i => i.tag === 'vless-in');
    if (!inbound) throw new Error('vless-in inbound not found');

    // Keep default client, add all active subscription UUIDs
    const defaultClient = { id: '00000000-0000-0000-0000-000000000000', email: 'default@vpn' };
    const clients = [defaultClient];
    for (const sub of subs) {
      clients.push({ id: sub.uuid, email: `user-${sub.uuid}` });
    }

    inbound.settings.clients = clients;
    writeConfig(config);
    await restartXray();

    console.log(`Xray: Synced ${subs.length} active user(s)`);
    return subs.length;
  } catch (err) {
    console.error('Xray: Sync failed:', err.message);
    return 0;
  }
}
