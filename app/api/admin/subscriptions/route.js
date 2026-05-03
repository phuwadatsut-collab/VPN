import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getAllSubscriptions, expireOldSubscriptions } from '@/lib/db';

export async function GET(request) {
  try {
    await requireAdmin(request);
    await expireOldSubscriptions();
    const subscriptions = await getAllSubscriptions();
    return NextResponse.json({ subscriptions });
  } catch (err) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (err.message === 'Forbidden') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
