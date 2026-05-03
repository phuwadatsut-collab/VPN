import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getAdminStats } from '@/lib/db';

export async function GET(request) {
  try {
    await requireAdmin(request);
    const stats = await getAdminStats();
    return NextResponse.json(stats);
  } catch (err) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (err.message === 'Forbidden') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
