import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import {
  getUserSubscriptions,
  createSubscription,
  getPlanById,
  getServerById,
  getEnabledServers,
  getUserById,
  updateUserBalance,
  incrementServerUsers,
  createTransaction,
  expireOldSubscriptions,
} from '@/lib/db';
import { generateVlessUrl, generateUuid, calculateEndDate, generateLabel } from '@/lib/vpn';
import { addUser } from '@/lib/xray-api';

export async function GET(request) {
  try {
    const user = await requireAuth(request);
    await expireOldSubscriptions();
    const subscriptions = await getUserSubscriptions(user.id);
    return NextResponse.json({ subscriptions });
  } catch (err) {
    if (err.message === 'Unauthorized') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await requireAuth(request);
    const { plan_id, server_id } = await request.json();

    if (!plan_id || !server_id) {
      return NextResponse.json({ error: 'กรุณาเลือกแพ็กเกจและเซิร์ฟเวอร์' }, { status: 400 });
    }

    const plan = await getPlanById(plan_id);
    if (!plan || !plan.enabled) {
      return NextResponse.json({ error: 'แพ็กเกจไม่พร้อมใช้งาน' }, { status: 400 });
    }

    const server = await getServerById(server_id);
    if (!server || !server.enabled) {
      return NextResponse.json({ error: 'เซิร์ฟเวอร์ไม่พร้อมใช้งาน' }, { status: 400 });
    }

    if (server.current_users >= server.max_users) {
      return NextResponse.json({ error: 'เซิร์ฟเวอร์เต็มแล้ว กรุณาเลือกเซิร์ฟเวอร์อื่น' }, { status: 400 });
    }

    // Check user balance
    const freshUser = await getUserById(user.id);
    if (freshUser.balance < plan.price) {
      return NextResponse.json({
        error: `ยอดเงินไม่เพียงพอ (คงเหลือ ${freshUser.balance} บาท, ต้องการ ${plan.price} บาท)`,
      }, { status: 400 });
    }

    // Generate VPN config
    const uuid = generateUuid();
    const label = generateLabel(plan.name, server.name);
    const vlessUrl = generateVlessUrl(server, uuid, label);
    const endDate = calculateEndDate(plan.duration_days);

    // Deduct balance
    await updateUserBalance(user.id, -plan.price);

    // Create transaction
    await createTransaction(user.id, -plan.price, 'purchase', `ซื้อแพ็กเกจ ${plan.name} - ${server.name}`);

    // Create subscription
    const result = await createSubscription({
      user_id: user.id,
      plan_id: plan.id,
      server_id: server.id,
      uuid,
      vless_url: vlessUrl,
      label,
      end_date: endDate,
    });

    // Increment server users
    await incrementServerUsers(server.id);

    // Add user to Xray server
    await addUser(uuid, `user-${uuid}`);

    return NextResponse.json({
      message: 'สมัครสำเร็จ!',
      subscription: {
        id: result.id,
        vless_url: vlessUrl,
        end_date: endDate,
        plan_name: plan.name,
        server_name: server.name,
      },
    }, { status: 201 });
  } catch (err) {
    if (err.message === 'Unauthorized') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }
    console.error('Subscription error:', err);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
