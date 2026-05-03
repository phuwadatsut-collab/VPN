import { NextResponse } from 'next/server';
import { getEnabledServers } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export async function GET(request) {
  try {
    await requireAuth(request);
    const servers = await getEnabledServers();
    // Don't expose full server details to users
    const safeServers = servers.map(s => ({
      id: s.id,
      name: s.name,
      country: s.country,
      current_users: s.current_users,
      max_users: s.max_users,
    }));
    return NextResponse.json({ servers: safeServers });
  } catch (err) {
    if (err.message === 'Unauthorized') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
