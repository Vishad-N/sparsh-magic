/**
 * Per-visitor limit on the public POST routes, to keep spam out.
 *
 * Counts are kept in Postgres (the `rate_limits` table, db/schema.sql) so that every server
 * instance shares them, which matters on Vercel. With no database, or if the query fails,
 * each instance counts in memory instead: weaker, but a visitor is never turned away
 * because the limiter itself broke.
 */
import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/payments/db';

/** [requests allowed, per this many seconds]. Generous: an office or a mobile network can share one address. */
const RULES = {
  forms: [5, 600], // lead and diagnostic submissions, counted together
  preview: [60, 600], // diagnostic previews, which store nothing
  order: [10, 600],
  verify: [30, 600],
} as const;

// made on first use, so a deploy needs no separate database step (db/schema.sql has the same table)
const TABLE = `CREATE TABLE IF NOT EXISTS rate_limits (
  key text PRIMARY KEY, hits integer NOT NULL, reset_at timestamptz NOT NULL
)`;
let made: Promise<unknown> | undefined;

const memory = new Map<string, { hits: number; resetAt: number }>();

function countInMemory(key: string, seconds: number) {
  const now = Date.now();
  if (memory.size > 5000) for (const [k, v] of memory) if (v.resetAt <= now) memory.delete(k);
  let entry = memory.get(key);
  if (!entry || entry.resetAt <= now) memory.set(key, (entry = { hits: 0, resetAt: now + seconds * 1000 }));
  entry.hits++;
  return { hits: entry.hits, wait: Math.ceil((entry.resetAt - now) / 1000) };
}

async function count(key: string, seconds: number) {
  const db = getDb();
  if (db) {
    try {
      // a database that hangs must not hang the form with it
      let timer: ReturnType<typeof setTimeout> | undefined;
      const slow = new Promise<never>((_, reject) => (timer = setTimeout(() => reject(new Error('timed out')), 3000)));
      made ??= db.query(TABLE).catch((err) => {
        made = undefined;
        throw err;
      });
      const query = made.then(() => db.query(
        `INSERT INTO rate_limits AS r (key, hits, reset_at) VALUES ($1, 1, now() + make_interval(secs => $2))
         ON CONFLICT (key) DO UPDATE SET
           hits = CASE WHEN r.reset_at <= now() THEN 1 ELSE r.hits + 1 END,
           reset_at = CASE WHEN r.reset_at <= now() THEN excluded.reset_at ELSE r.reset_at END
         RETURNING hits, ceil(extract(epoch FROM reset_at - now()))::int AS wait`,
        [key, seconds],
      ));
      const { rows } = await Promise.race([query, slow]).finally(() => clearTimeout(timer));
      // now and then, drop finished windows so the table stays small
      if (Math.random() < 0.01) await db.query('DELETE FROM rate_limits WHERE reset_at <= now()');
      const row = rows[0] as { hits: number; wait: number };
      return { hits: Number(row.hits), wait: Number(row.wait) };
    } catch (err) {
      console.error('[rate-limit] database count failed, counting in memory', err);
    }
  }
  return countInMemory(key, seconds);
}

/** A 429 response when this visitor has sent too much, otherwise null. */
export async function tooMany(req: Request, rule: keyof typeof RULES): Promise<NextResponse | null> {
  const [max, seconds] = RULES[rule];
  // Vercel sets these itself; a visitor cannot choose them there
  const ip = req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  // hashed: the table has no use for the address itself
  const { hits, wait } = await count(`${rule}:${createHash('sha256').update(ip).digest('hex').slice(0, 32)}`, seconds);
  if (hits <= max) return null;
  return NextResponse.json({ ok: false, error: 'Too many requests. Please wait a few minutes and try again.' }, { status: 429, headers: { 'Retry-After': String(Math.max(wait, 1)) } });
}
