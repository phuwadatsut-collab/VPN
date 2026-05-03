import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { updateUserBalance, createTransaction, getUserById } from '@/lib/db';

export async function POST(request) {
  try {
    const user = await requireAuth(request);
    const { amount } = await request.json();

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'จำนวนเงินไม่ถูกต้อง' }, { status: 400 });
    }

    if (amount > 10000) {
      return NextResponse.json({ error: 'จำนวนเงินสูงสุด 10,000 บาท' }, { status: 400 });
    }

    // In production, integrate with payment gateway here
    // For demo, we auto-approve the topup
    await updateUserBalance(user.id, amount);
    await createTransaction(user.id, amount, 'topup', `เติมเงิน ${amount} บาท`);

    const updatedUser = await getUserById(user.id);

    return NextResponse.json({
      message: `เติมเงินสำเร็จ ${amount} บาท`,
      balance: updatedUser.balance,
    });
  } catch (err) {
    if (err.message === 'Unauthorized') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
