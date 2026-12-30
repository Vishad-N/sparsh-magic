import { NextResponse } from 'next/server';
import { crmConfigured } from '@/lib/crm';
import { syncInsights } from '@/lib/insights/sync';
import { getDb } from '@/lib/payments/db';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/** Judges every lead's journey. Called every 5 minutes by cron, 2 minutes after crm-sync. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ ok: false }, { status: 401 });
  const db = getDb();
  if (!db || !crmConfigured()) return NextResponse.json({ ok: false, error: 'DATABASE_URL or TWENTY_* is not set' }, { status: 503 });
  const result = await syncInsights(db, {
    url: process.env.TWENTY_API_URL!,
    key: process.env.TWENTY_API_KEY!,
    siteKey: process.env.TWENTY_SITE_KEY,
  });
  // non-2xx so that `curl -f` in cron reports a setup that will not fix itself
  return NextResponse.json(result, { status: !result.ok && result.config ? 502 : 200 });
}
