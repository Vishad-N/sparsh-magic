import { NextResponse } from 'next/server';
import { dbStore, fetchClarity } from '@/lib/insights/clarity';
import { getDb } from '@/lib/payments/db';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/** Stores the last 24 hours of Clarity figures. Called once a day at 00:05 UTC, so they match one UTC day. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ ok: false }, { status: 401 });
  const db = getDb();
  const token = process.env.CLARITY_API_TOKEN?.trim();
  if (!db || !token) return NextResponse.json({ ok: false, error: 'DATABASE_URL or CLARITY_API_TOKEN is not set' }, { status: 503 });
  const result = await fetchClarity({ store: dbStore(db), token, now: Date.now() });
  // a failed run answers 502, so `curl -f` in the cron line reports it
  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}
