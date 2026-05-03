'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function HomePage() {
  const [plans, setPlans] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch('/api/plans').then(r => r.json()).then(data => setPlans(data.plans || []));
    fetch('/api/auth/me').then(r => r.json()).then(data => {
      if (data.user) setUser(data.user);
    }).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <span className="text-xl font-bold gradient-text">VPN Premium</span>
            </div>
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <Link href="/dashboard" className="btn-primary text-sm">Dashboard</Link>
                  {user.role === 'admin' && (
                    <Link href="/admin" className="btn-secondary text-sm">Admin</Link>
                  )}
                </>
              ) : (
                <>
                  <Link href="/login" className="text-gray-300 hover:text-white transition-colors text-sm font-medium">
                    เข้าสู่ระบบ
                  </Link>
                  <Link href="/register" className="btn-primary text-sm">
                    สมัครสมาชิก
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary-900/20 via-transparent to-transparent" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary-600/10 rounded-full blur-3xl" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-primary-500/10 border border-primary-500/20 rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 bg-emerald-400 rounded-full pulse-dot" />
            <span className="text-sm text-primary-300">เซิร์ฟเวอร์ออนไลน์ พร้อมใช้งาน</span>
          </div>

          <h1 className="text-5xl sm:text-6xl font-extrabold mb-6 leading-tight">
            <span className="gradient-text">VPN Premium</span>
            <br />
            <span className="text-gray-100">บริการ VPN คุณภาพสูง</span>
          </h1>

          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            เชื่อมต่อได้ทุกที่ ทุกเวลา ด้วยเซิร์ฟเวอร์ความเร็วสูง
            รองรับ <strong className="text-gray-200">V2BOX</strong>, <strong className="text-gray-200">V2RayNG</strong>, <strong className="text-gray-200">Shadowrocket</strong> และแอพอื่นๆ
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register" className="btn-primary text-lg px-8 py-3 glow-effect">
              เริ่มใช้งานเลย
            </Link>
            <a href="#pricing" className="btn-secondary text-lg px-8 py-3">
              ดูแพ็กเกจ
            </a>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
            <div>
              <div className="text-3xl font-bold text-white">99.9%</div>
              <div className="text-sm text-gray-500">Uptime</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">500+</div>
              <div className="text-sm text-gray-500">ผู้ใช้งาน</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">24/7</div>
              <div className="text-sm text-gray-500">ซัพพอร์ต</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            ทำไมต้องเลือก <span className="gradient-text">VPN Premium</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                ),
                title: 'ความเร็วสูง',
                desc: 'เซิร์ฟเวอร์ประสิทธิภาพสูง รองรับ Bandwidth ไม่จำกัด',
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                ),
                title: 'ปลอดภัย 100%',
                desc: 'เข้ารหัสข้อมูลทุกการเชื่อมต่อ ปกป้องความเป็นส่วนตัว',
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                ),
                title: 'ใช้ง่าย',
                desc: 'คัดลอก URL แล้วนำไปวางในแอพ V2BOX หรือแอพอื่นๆ ได้ทันที',
              },
            ].map((f, i) => (
              <div key={i} className="glass-card p-8 hover:border-primary-500/30 transition-all duration-300">
                <div className="w-14 h-14 bg-primary-600/20 rounded-xl flex items-center justify-center text-primary-400 mb-4">
                  {f.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
                <p className="text-gray-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">
            <span className="gradient-text">แพ็กเกจราคา</span>
          </h2>
          <p className="text-center text-gray-400 mb-12">เลือกแพ็กเกจที่เหมาะกับคุณ</p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {plans.map((plan, i) => (
              <div
                key={plan.id}
                className={`glass-card p-6 relative ${i === 2 ? 'border-primary-500/50 glow-effect' : ''}`}
              >
                {i === 2 && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                    แนะนำ
                  </div>
                )}
                <h3 className="text-lg font-semibold mb-1">{plan.name}</h3>
                <p className="text-sm text-gray-500 mb-4">{plan.description}</p>
                <div className="mb-6">
                  <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                  <span className="text-gray-400 ml-1">บาท</span>
                </div>
                <ul className="space-y-2 mb-6 text-sm">
                  <li className="flex items-center gap-2 text-gray-300">
                    <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {plan.duration_days} วัน
                  </li>
                  <li className="flex items-center gap-2 text-gray-300">
                    <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {plan.max_connections} อุปกรณ์
                  </li>
                  <li className="flex items-center gap-2 text-gray-300">
                    <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {plan.bandwidth_limit}
                  </li>
                  <li className="flex items-center gap-2 text-gray-300">
                    <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Speed: {plan.speed_limit}
                  </li>
                </ul>
                <Link
                  href={user ? '/dashboard' : '/register'}
                  className={`w-full ${i === 2 ? 'btn-primary' : 'btn-secondary'} text-sm`}
                >
                  เลือกแพ็กเกจนี้
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 bg-gray-900/30">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            วิธีใช้งาน <span className="gradient-text">ง่ายๆ 3 ขั้นตอน</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '1', title: 'สมัครสมาชิก', desc: 'สร้างบัญชีผู้ใช้และเติมเงิน' },
              { step: '2', title: 'เลือกแพ็กเกจ', desc: 'เลือกแพ็กเกจและเซิร์ฟเวอร์ที่ต้องการ' },
              { step: '3', title: 'เชื่อมต่อ VPN', desc: 'คัดลอก URL ไปวางในแอพ V2BOX แล้วเชื่อมต่อ' },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-14 h-14 bg-primary-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                  {s.step}
                </div>
                <h3 className="text-lg font-semibold mb-2">{s.title}</h3>
                <p className="text-gray-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-4 border-t border-gray-800">
        <div className="max-w-6xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-6 h-6 bg-primary-600 rounded-md flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <span className="font-bold gradient-text">VPN Premium</span>
          </div>
          <p className="text-gray-500 text-sm">&copy; 2024 VPN Premium. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
