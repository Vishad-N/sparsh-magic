import { NextResponse } from 'next/server';
import { asIndustry } from '@/lib/industry';
import { run } from '@/lib/payments/route';
import { startCheckout } from '@/lib/payments/service';
import { cleanUtm } from '@/lib/utm';

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  // checked here: the payment library does not import from outside lib/payments
  const input = { ...body, industry: asIndustry(body.industry), utm: cleanUtm(body.utm) };
  return run((deps) => startCheckout(input, deps));
}
