import { NextResponse } from 'next/server';
import { syncAllUsers } from '@/lib/xray-api';

export async function POST() {
  try {
    const count = await syncAllUsers();
    return NextResponse.json({ message: `Synced ${count} users to Xray` });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
