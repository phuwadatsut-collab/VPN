'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState({ totalUsers: 0, activeSubscriptions: 0, totalRevenue: 0, totalServers: 0 });
  const [users, setUsers] = useState([]);
  const [servers, setServers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Server form
  const [showServerForm, setShowServerForm] = useState(false);
  const [serverForm, setServerForm] = useState({
    name: '', ip: '', port: 80, host: '', path: '/',
    protocol: 'vless', transport: 'ws', security: 'none',
    encryption: 'none', max_users: 50, country: 'TH',
  });

  // Plan form
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [planForm, setPlanForm] = useState({
    name: '', duration_days: 30, price: 100, description: '',
    max_connections: 1, bandwidth_limit: 'Unlimited', speed_limit: 'Unlimited',
  });

  // Topup form
  const [topupUserId, setTopupUserId] = useState(null);
  const [topupAmount, setTopupAmount] = useState('');

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    try {
      const userRes = await fetch('/api/auth/me');
      const userData = await userRes.json();
      if (!userData.user || userData.user.role !== 'admin') {
        router.push('/login');
        return;
      }
      setUser(userData.user);

      const [statsRes, usersRes, serversRes, plansRes, subsRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/users'),
        fetch('/api/admin/servers'),
        fetch('/api/admin/plans'),
        fetch('/api/admin/subscriptions'),
      ]);

      setStats(await statsRes.json());
      setUsers((await usersRes.json()).users || []);
      setServers((await serversRes.json()).servers || []);
      setPlans((await plansRes.json()).plans || []);
      setSubscriptions((await subsRes.json()).subscriptions || []);
    } catch {
      router.push('/login');
    } finally {
      setLoading(false);
    }
  }

  async function handleAddServer() {
    try {
      const res = await fetch('/api/admin/servers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(serverForm),
      });
      const data = await res.json();
      if (!res.ok) { setMessage({ type: 'error', text: data.error }); return; }
      setMessage({ type: 'success', text: 'เพิ่มเซิร์ฟเวอร์สำเร็จ' });
      setShowServerForm(false);
      setServerForm({ name: '', ip: '', port: 80, host: '', path: '/', protocol: 'vless', transport: 'ws', security: 'none', encryption: 'none', max_users: 50, country: 'TH' });
      loadAll();
    } catch { setMessage({ type: 'error', text: 'เกิดข้อผิดพลาด' }); }
  }

  async function handleDeleteServer(id) {
    if (!confirm('ต้องการลบเซิร์ฟเวอร์นี้?')) return;
    try {
      await fetch(`/api/admin/servers?id=${id}`, { method: 'DELETE' });
      setMessage({ type: 'success', text: 'ลบเซิร์ฟเวอร์สำเร็จ' });
      loadAll();
    } catch { setMessage({ type: 'error', text: 'เกิดข้อผิดพลาด' }); }
  }

  async function handleToggleServer(server) {
    try {
      await fetch('/api/admin/servers', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...server, enabled: !server.enabled }),
      });
      loadAll();
    } catch { setMessage({ type: 'error', text: 'เกิดข้อผิดพลาด' }); }
  }

  async function handleAddPlan() {
    try {
      const res = await fetch('/api/admin/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(planForm),
      });
      const data = await res.json();
      if (!res.ok) { setMessage({ type: 'error', text: data.error }); return; }
      setMessage({ type: 'success', text: 'เพิ่มแพ็กเกจสำเร็จ' });
      setShowPlanForm(false);
      setPlanForm({ name: '', duration_days: 30, price: 100, description: '', max_connections: 1, bandwidth_limit: 'Unlimited', speed_limit: 'Unlimited' });
      loadAll();
    } catch { setMessage({ type: 'error', text: 'เกิดข้อผิดพลาด' }); }
  }

  async function handleDeletePlan(id) {
    if (!confirm('ต้องการลบแพ็กเกจนี้?')) return;
    try {
      await fetch(`/api/admin/plans?id=${id}`, { method: 'DELETE' });
      setMessage({ type: 'success', text: 'ลบแพ็กเกจสำเร็จ' });
      loadAll();
    } catch { setMessage({ type: 'error', text: 'เกิดข้อผิดพลาด' }); }
  }

  async function handleTopupUser() {
    const amount = parseFloat(topupAmount);
    if (!amount || !topupUserId) return;
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: topupUserId, amount }),
      });
      const data = await res.json();
      if (!res.ok) { setMessage({ type: 'error', text: data.error }); return; }
      setMessage({ type: 'success', text: data.message });
      setTopupUserId(null);
      setTopupAmount('');
      loadAll();
    } catch { setMessage({ type: 'error', text: 'เกิดข้อผิดพลาด' }); }
  }

  async function handleLogout() {
    await fetch('/api/auth/me', { method: 'DELETE' });
    router.push('/');
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const tabs = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'servers', label: 'เซิร์ฟเวอร์' },
    { id: 'plans', label: 'แพ็กเกจ' },
    { id: 'users', label: 'ผู้ใช้' },
    { id: 'subscriptions', label: 'การสมัคร' },
  ];

  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <span className="text-xl font-bold gradient-text">Admin Panel</span>
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/dashboard" className="text-sm text-gray-400 hover:text-white">User Dashboard</Link>
              <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-red-400">ออกจากระบบ</button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Message */}
        {message.text && (
          <div className={`mb-6 p-4 rounded-lg text-sm ${
            message.type === 'error' ? 'bg-red-500/10 border border-red-500/30 text-red-400' : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
          }`}>
            {message.text}
            <button onClick={() => setMessage({ type: '', text: '' })} className="float-right font-bold">&times;</button>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-gray-900 p-1 rounded-xl overflow-x-auto">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                tab === t.id ? 'bg-primary-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Dashboard Tab */}
        {tab === 'dashboard' && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="card">
              <div className="text-sm text-gray-400">ผู้ใช้ทั้งหมด</div>
              <div className="text-3xl font-bold mt-1">{stats.totalUsers}</div>
            </div>
            <div className="card">
              <div className="text-sm text-gray-400">แพ็กเกจที่ใช้งาน</div>
              <div className="text-3xl font-bold mt-1 text-emerald-400">{stats.activeSubscriptions}</div>
            </div>
            <div className="card">
              <div className="text-sm text-gray-400">รายได้รวม</div>
              <div className="text-3xl font-bold mt-1 text-primary-400">{stats.totalRevenue?.toFixed(2)} บาท</div>
            </div>
            <div className="card">
              <div className="text-sm text-gray-400">เซิร์ฟเวอร์ออนไลน์</div>
              <div className="text-3xl font-bold mt-1">{stats.totalServers}</div>
            </div>
          </div>
        )}

        {/* Servers Tab */}
        {tab === 'servers' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">จัดการเซิร์ฟเวอร์</h2>
              <button onClick={() => setShowServerForm(!showServerForm)} className="btn-primary text-sm">
                + เพิ่มเซิร์ฟเวอร์
              </button>
            </div>

            {showServerForm && (
              <div className="card mb-6">
                <h3 className="text-lg font-semibold mb-4">เพิ่มเซิร์ฟเวอร์ใหม่</h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">ชื่อเซิร์ฟเวอร์</label>
                    <input className="input-field" value={serverForm.name} onChange={e => setServerForm({...serverForm, name: e.target.value})} placeholder="VIP Server TH-1" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">IP Address</label>
                    <input className="input-field" value={serverForm.ip} onChange={e => setServerForm({...serverForm, ip: e.target.value})} placeholder="170.114.45.1" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Port</label>
                    <input type="number" className="input-field" value={serverForm.port} onChange={e => setServerForm({...serverForm, port: parseInt(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Host (Domain)</label>
                    <input className="input-field" value={serverForm.host} onChange={e => setServerForm({...serverForm, host: e.target.value})} placeholder="vipvpn1.didsapong.online" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Path</label>
                    <input className="input-field" value={serverForm.path} onChange={e => setServerForm({...serverForm, path: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Transport</label>
                    <select className="input-field" value={serverForm.transport} onChange={e => setServerForm({...serverForm, transport: e.target.value})}>
                      <option value="ws">WebSocket (ws)</option>
                      <option value="tcp">TCP</option>
                      <option value="grpc">gRPC</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Security</label>
                    <select className="input-field" value={serverForm.security} onChange={e => setServerForm({...serverForm, security: e.target.value})}>
                      <option value="none">None</option>
                      <option value="tls">TLS</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Max Users</label>
                    <input type="number" className="input-field" value={serverForm.max_users} onChange={e => setServerForm({...serverForm, max_users: parseInt(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Country</label>
                    <input className="input-field" value={serverForm.country} onChange={e => setServerForm({...serverForm, country: e.target.value})} placeholder="TH" />
                  </div>
                </div>
                <div className="flex gap-3 mt-4">
                  <button onClick={handleAddServer} className="btn-primary">บันทึก</button>
                  <button onClick={() => setShowServerForm(false)} className="btn-secondary">ยกเลิก</button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {servers.map(server => (
                <div key={server.id} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${server.enabled ? 'bg-emerald-400' : 'bg-red-400'}`} />
                      <span className="font-semibold">{server.name}</span>
                      <span className="text-sm text-gray-500">{server.country === 'TH' ? '🇹🇭' : '🌍'}</span>
                    </div>
                    <div className="text-sm text-gray-400 mt-1">
                      {server.ip}:{server.port} | Host: {server.host} | Users: {server.current_users}/{server.max_users}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleToggleServer(server)} className={server.enabled ? 'btn-secondary text-xs' : 'btn-success text-xs'}>
                      {server.enabled ? 'ปิด' : 'เปิด'}
                    </button>
                    <button onClick={() => handleDeleteServer(server.id)} className="btn-danger text-xs">ลบ</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Plans Tab */}
        {tab === 'plans' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">จัดการแพ็กเกจ</h2>
              <button onClick={() => setShowPlanForm(!showPlanForm)} className="btn-primary text-sm">
                + เพิ่มแพ็กเกจ
              </button>
            </div>

            {showPlanForm && (
              <div className="card mb-6">
                <h3 className="text-lg font-semibold mb-4">เพิ่มแพ็กเกจใหม่</h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">ชื่อแพ็กเกจ</label>
                    <input className="input-field" value={planForm.name} onChange={e => setPlanForm({...planForm, name: e.target.value})} placeholder="รายเดือน" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">จำนวนวัน</label>
                    <input type="number" className="input-field" value={planForm.duration_days} onChange={e => setPlanForm({...planForm, duration_days: parseInt(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">ราคา (บาท)</label>
                    <input type="number" className="input-field" value={planForm.price} onChange={e => setPlanForm({...planForm, price: parseFloat(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">คำอธิบาย</label>
                    <input className="input-field" value={planForm.description} onChange={e => setPlanForm({...planForm, description: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">จำนวนอุปกรณ์</label>
                    <input type="number" className="input-field" value={planForm.max_connections} onChange={e => setPlanForm({...planForm, max_connections: parseInt(e.target.value)})} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">Speed Limit</label>
                    <input className="input-field" value={planForm.speed_limit} onChange={e => setPlanForm({...planForm, speed_limit: e.target.value})} />
                  </div>
                </div>
                <div className="flex gap-3 mt-4">
                  <button onClick={handleAddPlan} className="btn-primary">บันทึก</button>
                  <button onClick={() => setShowPlanForm(false)} className="btn-secondary">ยกเลิก</button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {plans.map(plan => (
                <div key={plan.id} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${plan.enabled ? 'bg-emerald-400' : 'bg-red-400'}`} />
                      <span className="font-semibold">{plan.name}</span>
                    </div>
                    <div className="text-sm text-gray-400 mt-1">
                      {plan.price} บาท | {plan.duration_days} วัน | {plan.max_connections} อุปกรณ์ | {plan.speed_limit}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleDeletePlan(plan.id)} className="btn-danger text-xs">ลบ</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Users Tab */}
        {tab === 'users' && (
          <div>
            <h2 className="text-xl font-bold mb-4">จัดการผู้ใช้ ({users.length})</h2>
            <div className="space-y-3">
              {users.map(u => (
                <div key={u.id} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{u.username}</span>
                      {u.role === 'admin' && <span className="text-xs bg-primary-500/20 text-primary-300 px-2 py-0.5 rounded-full">Admin</span>}
                    </div>
                    <div className="text-sm text-gray-400 mt-1">
                      {u.email} | ยอดเงิน: {u.balance?.toFixed(2)} บาท | สมัคร: {new Date(u.created_at).toLocaleDateString('th-TH')}
                    </div>
                  </div>
                  <div className="flex gap-2 items-center">
                    {topupUserId === u.id ? (
                      <>
                        <input
                          type="number"
                          className="input-field w-32 text-sm"
                          placeholder="จำนวนเงิน"
                          value={topupAmount}
                          onChange={e => setTopupAmount(e.target.value)}
                        />
                        <button onClick={handleTopupUser} className="btn-success text-xs">เติม</button>
                        <button onClick={() => { setTopupUserId(null); setTopupAmount(''); }} className="btn-secondary text-xs">ยกเลิก</button>
                      </>
                    ) : (
                      <button onClick={() => setTopupUserId(u.id)} className="btn-success text-xs">เติมเงิน</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Subscriptions Tab */}
        {tab === 'subscriptions' && (
          <div>
            <h2 className="text-xl font-bold mb-4">การสมัครทั้งหมด ({subscriptions.length})</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400">
                    <th className="text-left py-3 px-4">ผู้ใช้</th>
                    <th className="text-left py-3 px-4">แพ็กเกจ</th>
                    <th className="text-left py-3 px-4">เซิร์ฟเวอร์</th>
                    <th className="text-left py-3 px-4">สถานะ</th>
                    <th className="text-left py-3 px-4">หมดอายุ</th>
                    <th className="text-left py-3 px-4">VLESS URL</th>
                  </tr>
                </thead>
                <tbody>
                  {subscriptions.map(sub => (
                    <tr key={sub.id} className="border-b border-gray-800/50 hover:bg-gray-800/30">
                      <td className="py-3 px-4">{sub.username}</td>
                      <td className="py-3 px-4">{sub.plan_name}</td>
                      <td className="py-3 px-4">{sub.server_name}</td>
                      <td className="py-3 px-4">
                        <span className={`${sub.status === 'active' ? 'badge-active' : sub.status === 'expired' ? 'badge-expired' : 'badge-cancelled'}`}>
                          {sub.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-400">{new Date(sub.end_date).toLocaleString('th-TH')}</td>
                      <td className="py-3 px-4">
                        <code className="text-xs bg-gray-800 px-2 py-1 rounded max-w-[200px] truncate block">
                          {sub.vless_url.substring(0, 40)}...
                        </code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
