import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getAllUsers, updateUserBalance, createTransaction } from '@/lib/db';

export async function GET(request) {
  try {
    await requireAdmin(request);
    const users = await getAllUsers();
    return NextResponse.json({ users });
  } catch (err) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (err.message === 'Forbidden') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    await requireAdmin(request);
    const { user_id, amount } = await request.json();

    if (!user_id || amount === undefined) {
      return NextResponse.json({ error: 'Missing user_id or amount' }, { status: 400 });
    }

    await updateUserBalance(user_id, amount);
    await createTransaction(user_id, amount, 'topup', `Admin เติมเงิน ${amount} บาท`);

    return NextResponse.json({ message: `เติมเงิน ${amount} บาทสำเร็จ` });
  } catch (err) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (err.message === 'Forbidden') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
