import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getAllPlans, createPlan, updatePlan, deletePlan } from '@/lib/db';

export async function GET(request) {
  try {
    await requireAdmin(request);
    const plans = await getAllPlans();
    return NextResponse.json({ plans });
  } catch (err) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (err.message === 'Forbidden') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await requireAdmin(request);
    const data = await request.json();

    const result = await createPlan({
      name: data.name,
      duration_days: data.duration_days,
      price: data.price,
      description: data.description || '',
      max_connections: data.max_connections || 1,
      bandwidth_limit: data.bandwidth_limit || 'Unlimited',
      speed_limit: data.speed_limit || 'Unlimited',
    });

    return NextResponse.json({ message: 'Plan created', id: result.id }, { status: 201 });
  } catch (err) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (err.message === 'Forbidden') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    await requireAdmin(request);
    const data = await request.json();

    if (!data.id) {
      return NextResponse.json({ error: 'Missing plan ID' }, { status: 400 });
    }

    await updatePlan(data.id, {
      name: data.name,
      duration_days: data.duration_days,
      price: data.price,
      description: data.description,
      max_connections: data.max_connections,
      bandwidth_limit: data.bandwidth_limit,
      speed_limit: data.speed_limit,
      enabled: !!data.enabled,
    });

    return NextResponse.json({ message: 'Plan updated' });
  } catch (err) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (err.message === 'Forbidden') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    await requireAdmin(request);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing plan ID' }, { status: 400 });
    }

    await deletePlan(id);
    return NextResponse.json({ message: 'Plan deleted' });
  } catch (err) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (err.message === 'Forbidden') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
