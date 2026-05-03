import { NextResponse } from 'next/server';
import { getEnabledPlans } from '@/lib/db';

export async function GET() {
  try {
    const plans = await getEnabledPlans();
    return NextResponse.json({ plans });
  } catch {
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
