import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/vpn_rental';

let cached = global._mongoose;
if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI).then((m) => m);
  }
  cached.conn = await cached.promise;
  await seedDefaults();
  return cached.conn;
}

// ==================== Schemas ====================
const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, required: true },
  email:    { type: String, unique: true, required: true },
  password: { type: String, required: true },
  role:     { type: String, enum: ['user', 'admin'], default: 'user' },
  balance:  { type: Number, default: 0 },
}, { timestamps: true });

const serverSchema = new mongoose.Schema({
  name:          { type: String, required: true },
  ip:            { type: String, required: true },
  port:          { type: Number, default: 80 },
  host:          { type: String, required: true },
  path:          { type: String, default: '/' },
  protocol:      { type: String, default: 'vless' },
  transport:     { type: String, default: 'ws' },
  security:      { type: String, default: 'none' },
  encryption:    { type: String, default: 'none' },
  max_users:     { type: Number, default: 50 },
  current_users: { type: Number, default: 0 },
  enabled:       { type: Boolean, default: true },
  country:       { type: String, default: 'TH' },
}, { timestamps: true });

const planSchema = new mongoose.Schema({
  name:            { type: String, required: true },
  duration_days:   { type: Number, required: true },
  price:           { type: Number, required: true },
  description:     { type: String, default: '' },
  max_connections: { type: Number, default: 1 },
  bandwidth_limit: { type: String, default: 'Unlimited' },
  speed_limit:     { type: String, default: 'Unlimited' },
  enabled:         { type: Boolean, default: true },
}, { timestamps: true });

const subscriptionSchema = new mongoose.Schema({
  user_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
  server_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Server', required: true },
  uuid:      { type: String, required: true },
  vless_url: { type: String, required: true },
  label:     { type: String, default: '' },
  start_date:{ type: Date, default: Date.now },
  end_date:  { type: Date, required: true },
  status:    { type: String, enum: ['active', 'expired', 'cancelled'], default: 'active' },
}, { timestamps: true });

const transactionSchema = new mongoose.Schema({
  user_id:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount:      { type: Number, required: true },
  type:        { type: String, enum: ['topup', 'purchase', 'refund'], required: true },
  description: { type: String, default: '' },
}, { timestamps: true });

// Virtuals to expose `id` alongside `_id` in JSON
for (const schema of [userSchema, serverSchema, planSchema, subscriptionSchema, transactionSchema]) {
  schema.set('toJSON', {
    virtuals: true,
    transform: (_doc, ret) => { ret.id = ret._id; return ret; },
  });
  schema.set('toObject', {
    virtuals: true,
    transform: (_doc, ret) => { ret.id = ret._id; return ret; },
  });
}

const User         = mongoose.models.User         || mongoose.model('User', userSchema);
const Server       = mongoose.models.Server       || mongoose.model('Server', serverSchema);
const Plan         = mongoose.models.Plan         || mongoose.model('Plan', planSchema);
const Subscription = mongoose.models.Subscription || mongoose.model('Subscription', subscriptionSchema);
const Transaction  = mongoose.models.Transaction  || mongoose.model('Transaction', transactionSchema);

// ==================== Seed Defaults ====================
async function seedDefaults() {
  // Default admin
  const adminExists = await User.findOne({ role: 'admin' });
  if (!adminExists) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    await User.create({ username: 'admin', email: 'admin@vpn.com', password: hashedPassword, role: 'admin' });
  }

  // Default plans
  const planCount = await Plan.countDocuments();
  if (planCount === 0) {
    await Plan.insertMany([
      { name: 'ทดลอง 1 วัน', duration_days: 1, price: 10, description: 'แพ็กเกจทดลองใช้ 1 วัน', max_connections: 1, bandwidth_limit: 'Unlimited', speed_limit: '100 Mbps' },
      { name: 'รายสัปดาห์', duration_days: 7, price: 49, description: 'แพ็กเกจรายสัปดาห์ 7 วัน', max_connections: 2, bandwidth_limit: 'Unlimited', speed_limit: '200 Mbps' },
      { name: 'รายเดือน', duration_days: 30, price: 149, description: 'แพ็กเกจรายเดือน 30 วัน', max_connections: 3, bandwidth_limit: 'Unlimited', speed_limit: '500 Mbps' },
      { name: 'VIP 3 เดือน', duration_days: 90, price: 349, description: 'แพ็กเกจ VIP 3 เดือน', max_connections: 5, bandwidth_limit: 'Unlimited', speed_limit: 'Unlimited' },
    ]);
  }

  // Default server
  const serverCount = await Server.countDocuments();
  if (serverCount === 0) {
    await Server.create({
      name: 'VIP Server TH-1', ip: 'home.kaizermc.xyz', port: 2123,
      host: 'home.kaizermc.xyz', path: '/', protocol: 'vless',
      transport: 'ws', security: 'none', encryption: 'none',
      max_users: 50, country: 'TH',
    });
  }
}

// ==================== User Operations ====================
export async function createUser(username, email, password) {
  await connectDB();
  const hashedPassword = bcrypt.hashSync(password, 10);
  try {
    const user = await User.create({ username, email, password: hashedPassword });
    return { id: user._id, username: user.username, email: user.email };
  } catch (err) {
    if (err.code === 11000) {
      throw new Error('Username or email already exists');
    }
    throw err;
  }
}

export async function getUserByEmail(email) {
  await connectDB();
  const user = await User.findOne({ email }).lean();
  if (user) { user.id = user._id; }
  return user;
}

export async function getUserById(id) {
  await connectDB();
  const user = await User.findById(id).select('username email role balance createdAt').lean();
  if (user) { user.id = user._id; user.created_at = user.createdAt; }
  return user;
}

export async function getAllUsers() {
  await connectDB();
  const users = await User.find().select('username email role balance createdAt').sort({ createdAt: -1 }).lean();
  return users.map(u => ({ ...u, id: u._id, created_at: u.createdAt }));
}

export async function updateUserBalance(userId, amount) {
  await connectDB();
  return User.findByIdAndUpdate(userId, { $inc: { balance: amount } });
}

// ==================== Server Operations ====================
export async function getAllServers() {
  await connectDB();
  const servers = await Server.find().sort({ createdAt: -1 }).lean();
  return servers.map(s => ({ ...s, id: s._id, created_at: s.createdAt }));
}

export async function getEnabledServers() {
  await connectDB();
  const servers = await Server.find({
    enabled: true,
    $expr: { $lt: ['$current_users', '$max_users'] },
  }).sort({ current_users: 1 }).lean();
  return servers.map(s => ({ ...s, id: s._id }));
}

export async function getServerById(id) {
  await connectDB();
  const s = await Server.findById(id).lean();
  if (s) { s.id = s._id; }
  return s;
}

export async function createServer(data) {
  await connectDB();
  const server = await Server.create(data);
  return { _id: server._id, id: server._id };
}

export async function updateServer(id, data) {
  await connectDB();
  return Server.findByIdAndUpdate(id, data);
}

export async function deleteServer(id) {
  await connectDB();
  return Server.findByIdAndDelete(id);
}

export async function incrementServerUsers(serverId) {
  await connectDB();
  return Server.findByIdAndUpdate(serverId, { $inc: { current_users: 1 } });
}

export async function decrementServerUsers(serverId) {
  await connectDB();
  return Server.findByIdAndUpdate(serverId, { $inc: { current_users: -1 } });
}

// ==================== Plan Operations ====================
export async function getAllPlans() {
  await connectDB();
  const plans = await Plan.find().sort({ price: 1 }).lean();
  return plans.map(p => ({ ...p, id: p._id, created_at: p.createdAt }));
}

export async function getEnabledPlans() {
  await connectDB();
  const plans = await Plan.find({ enabled: true }).sort({ price: 1 }).lean();
  return plans.map(p => ({ ...p, id: p._id }));
}

export async function getPlanById(id) {
  await connectDB();
  const p = await Plan.findById(id).lean();
  if (p) { p.id = p._id; }
  return p;
}

export async function createPlan(data) {
  await connectDB();
  const plan = await Plan.create(data);
  return { _id: plan._id, id: plan._id };
}

export async function updatePlan(id, data) {
  await connectDB();
  return Plan.findByIdAndUpdate(id, data);
}

export async function deletePlan(id) {
  await connectDB();
  return Plan.findByIdAndDelete(id);
}

// ==================== Subscription Operations ====================
export async function getUserSubscriptions(userId) {
  await connectDB();
  const subs = await Subscription.find({ user_id: userId })
    .populate('plan_id', 'name duration_days max_connections')
    .populate('server_id', 'name country')
    .sort({ createdAt: -1 })
    .lean();

  return subs.map(s => ({
    ...s,
    id: s._id,
    plan_name: s.plan_id?.name,
    duration_days: s.plan_id?.duration_days,
    max_connections: s.plan_id?.max_connections,
    server_name: s.server_id?.name,
    server_country: s.server_id?.country,
    created_at: s.createdAt,
  }));
}

export async function createSubscription(data) {
  await connectDB();
  const sub = await Subscription.create(data);
  return { _id: sub._id, id: sub._id };
}

export async function getAllSubscriptions() {
  await connectDB();
  const subs = await Subscription.find()
    .populate('user_id', 'username email')
    .populate('plan_id', 'name')
    .populate('server_id', 'name')
    .sort({ createdAt: -1 })
    .lean();

  return subs.map(s => ({
    ...s,
    id: s._id,
    username: s.user_id?.username,
    email: s.user_id?.email,
    plan_name: s.plan_id?.name,
    server_name: s.server_id?.name,
    created_at: s.createdAt,
  }));
}

export async function expireOldSubscriptions() {
  await connectDB();
  const now = new Date();
  const expired = await Subscription.find({ status: 'active', end_date: { $lt: now } });

  if (expired.length > 0) {
    await Subscription.updateMany(
      { status: 'active', end_date: { $lt: now } },
      { $set: { status: 'expired' } }
    );
    for (const sub of expired) {
      await decrementServerUsers(sub.server_id);
    }
  }

  return expired.length;
}

// ==================== Transaction Operations ====================
export async function createTransaction(userId, amount, type, description) {
  await connectDB();
  return Transaction.create({ user_id: userId, amount, type, description });
}

export async function getUserTransactions(userId) {
  await connectDB();
  return Transaction.find({ user_id: userId }).sort({ createdAt: -1 }).lean();
}

// ==================== Stats ====================
export async function getAdminStats() {
  await connectDB();
  const totalUsers = await User.countDocuments({ role: 'user' });
  const activeSubscriptions = await Subscription.countDocuments({ status: 'active' });
  const revenueAgg = await Transaction.aggregate([
    { $match: { type: 'purchase' } },
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);
  const totalRevenue = Math.abs(revenueAgg[0]?.total || 0);
  const totalServers = await Server.countDocuments({ enabled: true });
  return { totalUsers, activeSubscriptions, totalRevenue, totalServers };
}

export default connectDB;
