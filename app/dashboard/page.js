'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [plans, setPlans] = useState([]);
  const [servers, setServers] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [topupAmount, setTopupAmount] = useState('');
  const [showTopup, setShowTopup] = useState(false);
  const [showBuy, setShowBuy] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [selectedServer, setSelectedServer] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [userRes, plansRes, serversRes, subsRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/plans'),
        fetch('/api/servers'),
        fetch('/api/subscriptions'),
      ]);

      const userData = await userRes.json();
      if (!userData.user) {
        router.push('/login');
        return;
      }
      setUser(userData.user);

      const plansData = await plansRes.json();
      setPlans(plansData.plans || []);

      const serversData = await serversRes.json();
      setServers(serversData.servers || []);

      const subsData = await subsRes.json();
      setSubscriptions(subsData.subscriptions || []);
    } catch {
      router.push('/login');
    } finally {
      setLoading(false);
    }
  }

  async function handleTopup() {
    const amount = parseFloat(topupAmount);
    if (!amount || amount <= 0) return;

    try {
      const res = await fetch('/api/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage({ type: 'error', text: data.error });
        return;
      }

      setMessage({ type: 'success', text: data.message });
      setUser({ ...user, balance: data.balance });
      setTopupAmount('');
      setShowTopup(false);
    } catch {
      setMessage({ type: 'error', text: 'เกิดข้อผิดพลาด' });
    }
  }

  async function handleBuy() {
    if (!selectedPlan || !selectedServer) {
      setMessage({ type: 'error', text: 'กรุณาเลือกแพ็กเกจและเซิร์ฟเวอร์' });
      return;
    }

    setBuying(true);
    try {
      const res = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan_id: selectedPlan, server_id: selectedServer }),
      });
      const data = await res.json();

      if (!res.ok) {
        setMessage({ type: 'error', text: data.error });
        return;
      }

      setMessage({ type: 'success', text: 'สมัครแพ็กเกจสำเร็จ!' });
      setShowBuy(false);
      setSelectedPlan(null);
      setSelectedServer(null);
      loadData();
    } catch {
      setMessage({ type: 'error', text: 'เกิดข้อผิดพลาด' });
    } finally {
      setBuying(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/me', { method: 'DELETE' });
    router.push('/');
  }

  function copyToClipboard(text, id) {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  function getStatusBadge(sub) {
    const now = new Date();
    const end = new Date(sub.end_date);
    if (sub.status === 'expired' || end < now) {
      return <span className="badge-expired">หมดอายุ</span>;
    }
    if (sub.status === 'cancelled') {
      return <span className="badge-cancelled">ยกเลิก</span>;
    }
    return <span className="badge-active">ใช้งานได้</span>;
  }

  function getRemainingDays(endDate) {
    const now = new Date();
    const end = new Date(endDate);
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">กำลังโหลด...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <span className="text-xl font-bold gradient-text">VPN Premium</span>
            </Link>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-400">
                สวัสดี, <strong className="text-white">{user?.username}</strong>
              </span>
              {user?.role === 'admin' && (
                <Link href="/admin" className="btn-secondary text-xs py-1.5 px-3">Admin</Link>
              )}
              <button onClick={handleLogout} className="text-sm text-gray-400 hover:text-red-400 transition-colors">
                ออกจากระบบ
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Message */}
        {message.text && (
          <div className={`mb-6 p-4 rounded-lg text-sm ${
            message.type === 'error'
              ? 'bg-red-500/10 border border-red-500/30 text-red-400'
              : 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
          }`}>
            {message.text}
            <button onClick={() => setMessage({ type: '', text: '' })} className="float-right font-bold">&times;</button>
          </div>
        )}

        {/* Balance & Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="text-sm text-gray-400 mb-1">ยอดเงินคงเหลือ</div>
            <div className="text-3xl font-bold text-white">{user?.balance?.toFixed(2)} <span className="text-lg text-gray-400">บาท</span></div>
            <button onClick={() => setShowTopup(!showTopup)} className="btn-success text-sm mt-4 w-full">
              เติมเงิน
            </button>
          </div>

          <div className="card">
            <div className="text-sm text-gray-400 mb-1">แพ็กเกจที่ใช้งาน</div>
            <div className="text-3xl font-bold text-white">
              {subscriptions.filter(s => s.status === 'active' && getRemainingDays(s.end_date) > 0).length}
            </div>
            <button onClick={() => setShowBuy(!showBuy)} className="btn-primary text-sm mt-4 w-full">
              ซื้อแพ็กเกจใหม่
            </button>
          </div>

          <div className="card">
            <div className="text-sm text-gray-400 mb-1">แพ็กเกจทั้งหมด</div>
            <div className="text-3xl font-bold text-white">{subscriptions.length}</div>
            <div className="text-xs text-gray-500 mt-4">สมาชิกตั้งแต่ {new Date(user?.created_at).toLocaleDateString('th-TH')}</div>
          </div>
        </div>

        {/* Topup Modal */}
        {showTopup && (
          <div className="card mb-6">
            <h3 className="text-lg font-semibold mb-4">เติมเงิน</h3>
            <div className="flex gap-2 mb-4 flex-wrap">
              {[50, 100, 200, 500, 1000].map(amt => (
                <button
                  key={amt}
                  onClick={() => setTopupAmount(String(amt))}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    topupAmount === String(amt)
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  }`}
                >
                  {amt} บาท
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <input
                type="number"
                className="input-field flex-1"
                placeholder="จำนวนเงิน (บาท)"
                value={topupAmount}
                onChange={(e) => setTopupAmount(e.target.value)}
              />
              <button onClick={handleTopup} className="btn-success">เติมเงิน</button>
              <button onClick={() => setShowTopup(false)} className="btn-secondary">ยกเลิก</button>
            </div>
            <p className="text-xs text-gray-500 mt-2">* ระบบ Demo: เติมเงินอัตโนมัติ (ในระบบจริงจะเชื่อมต่อกับ Payment Gateway)</p>
          </div>
        )}

        {/* Buy Modal */}
        {showBuy && (
          <div className="card mb-6">
            <h3 className="text-lg font-semibold mb-4">ซื้อแพ็กเกจ VPN</h3>

            {/* Select Plan */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">เลือกแพ็กเกจ</label>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {plans.map(plan => (
                  <button
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`p-4 rounded-xl text-left transition-all border ${
                      selectedPlan === plan.id
                        ? 'border-primary-500 bg-primary-500/10'
                        : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                    }`}
                  >
                    <div className="font-semibold text-sm">{plan.name}</div>
                    <div className="text-xl font-bold text-primary-400 mt-1">{plan.price} บาท</div>
                    <div className="text-xs text-gray-400 mt-1">{plan.duration_days} วัน | {plan.max_connections} อุปกรณ์</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Select Server */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">เลือกเซิร์ฟเวอร์</label>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {servers.map(server => (
                  <button
                    key={server.id}
                    onClick={() => setSelectedServer(server.id)}
                    className={`p-4 rounded-xl text-left transition-all border ${
                      selectedServer === server.id
                        ? 'border-primary-500 bg-primary-500/10'
                        : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                    }`}
                  >
                    <div className="font-semibold text-sm flex items-center gap-2">
                      <span className="text-lg">{server.country === 'TH' ? '🇹🇭' : '🌍'}</span>
                      {server.name}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      ผู้ใช้: {server.current_users}/{server.max_users}
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-1.5 mt-2">
                      <div
                        className="bg-primary-500 h-1.5 rounded-full transition-all"
                        style={{ width: `${(server.current_users / server.max_users) * 100}%` }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={handleBuy} disabled={buying || !selectedPlan || !selectedServer} className="btn-primary">
                {buying ? 'กำลังซื้อ...' : 'ยืนยันซื้อแพ็กเกจ'}
              </button>
              <button onClick={() => { setShowBuy(false); setSelectedPlan(null); setSelectedServer(null); }} className="btn-secondary">
                ยกเลิก
              </button>
            </div>
          </div>
        )}

        {/* Active Subscriptions */}
        <h2 className="text-xl font-bold mb-4">แพ็กเกจของฉัน</h2>

        {subscriptions.length === 0 ? (
          <div className="card text-center py-12">
            <svg className="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p className="text-gray-400 mb-4">ยังไม่มีแพ็กเกจ</p>
            <button onClick={() => setShowBuy(true)} className="btn-primary">ซื้อแพ็กเกจแรก</button>
          </div>
        ) : (
          <div className="space-y-4">
            {subscriptions.map(sub => (
              <div key={sub.id} className="card">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold">{sub.plan_name}</h3>
                      {getStatusBadge(sub)}
                    </div>
                    <div className="text-sm text-gray-400 space-y-1">
                      <div>เซิร์ฟเวอร์: <span className="text-gray-300">{sub.server_name}</span> {sub.server_country === 'TH' ? '🇹🇭' : '🌍'}</div>
                      <div>เหลือ: <span className="text-gray-300">{getRemainingDays(sub.end_date)} วัน</span></div>
                      <div>หมดอายุ: <span className="text-gray-300">{new Date(sub.end_date).toLocaleString('th-TH')}</span></div>
                    </div>
                  </div>

                  <div className="flex-1">
                    <label className="block text-xs text-gray-500 mb-1">VLESS URL (คัดลอกไปใช้ในแอพ V2BOX)</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        readOnly
                        value={sub.vless_url}
                        className="input-field text-xs font-mono flex-1"
                      />
                      <button
                        onClick={() => copyToClipboard(sub.vless_url, sub.id)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          copiedId === sub.id
                            ? 'bg-emerald-600 text-white'
                            : 'bg-gray-700 hover:bg-gray-600 text-white'
                        }`}
                      >
                        {copiedId === sub.id ? 'คัดลอกแล้ว!' : 'คัดลอก'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
