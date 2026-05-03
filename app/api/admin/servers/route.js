import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { getAllServers, createServer, updateServer, deleteServer } from '@/lib/db';

export async function GET(request) {
  try {
    await requireAdmin(request);
    const servers = await getAllServers();
    return NextResponse.json({ servers });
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

    const required = ['name', 'ip', 'port', 'host'];
    for (const field of required) {
      if (!data[field]) {
        return NextResponse.json({ error: `Missing field: ${field}` }, { status: 400 });
      }
    }

    const result = await createServer({
      name: data.name,
      ip: data.ip,
      port: data.port || 80,
      host: data.host,
      path: data.path || '/',
      protocol: data.protocol || 'vless',
      transport: data.transport || 'ws',
      security: data.security || 'none',
      encryption: data.encryption || 'none',
      max_users: data.max_users || 50,
      country: data.country || 'TH',
    });

    return NextResponse.json({ message: 'Server created', id: result.id }, { status: 201 });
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
      return NextResponse.json({ error: 'Missing server ID' }, { status: 400 });
    }

    await updateServer(data.id, {
      name: data.name,
      ip: data.ip,
      port: data.port,
      host: data.host,
      path: data.path,
      protocol: data.protocol,
      transport: data.transport,
      security: data.security,
      encryption: data.encryption,
      max_users: data.max_users,
      country: data.country,
      enabled: !!data.enabled,
    });

    return NextResponse.json({ message: 'Server updated' });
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
      return NextResponse.json({ error: 'Missing server ID' }, { status: 400 });
    }

    await deleteServer(id);
    return NextResponse.json({ message: 'Server deleted' });
  } catch (err) {
    if (err.message === 'Unauthorized') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (err.message === 'Forbidden') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
