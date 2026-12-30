import { NextResponse } from 'next/server';
import { crmConfigured } from '@/lib/crm';
import { syncPending } from '@/lib/crm-sync';
import { getDb } from '@/lib/payments/db';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/** Retries leads the CRM has not received. Called every 5 minutes by cron on the CRM server. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return NextResponse.json({ ok: false }, { status: 401 });
  const db = getDb();
  if (!db || !crmConfigured()) return NextResponse.json({ ok: false, error: 'DATABASE_URL or TWENTY_* is not set' }, { status: 503 });
  return NextResponse.json({ ok: true, ...(await syncPending(db)) });
}
