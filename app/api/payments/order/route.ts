import { NextResponse } from 'next/server';
import { run } from '@/lib/payments/route';
import { startCheckout } from '@/lib/payments/service';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  return run((deps) => startCheckout(body, deps));
}
