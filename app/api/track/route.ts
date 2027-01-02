/**
 * Takes what components/Track.tsx sends while a page is read. Open to anyone, so it accepts only this site's own
 * pages, small bodies and the exact shape, and it never stores the sender's address.
 */
import { MAX_BODY, parseView } from '@/lib/heatmap/live';
import { saveView } from '@/lib/heatmap/views';
import { getDb } from '@/lib/payments/db';

export const dynamic = 'force-dynamic';

const done = (status = 204) => new Response(null, { status });

// held in memory for a minute to slow down floods; never written anywhere
const seen = new Map<string, number>();
let minute = 0;
function tooMany(who: string) {
  const now = Math.floor(Date.now() / 60_000);
  if (now !== minute) {
    minute = now;
    seen.clear();
  }
  const hits = (seen.get(who) ?? 0) + 1;
  seen.set(who, hits);
  return hits > 90;
}

function sameSite(req: Request) {
  try {
    return new URL(req.headers.get('origin')!).host === req.headers.get('host');
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!sameSite(req)) return done(403);
  if (tooMany(req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? '')) return done(429);
  const text = await req.text();
  if (text.length > MAX_BODY) return done(413);
  let view = null;
  try {
    view = parseView(JSON.parse(text));
  } catch {
    // not JSON
  }
  if (!view) return done(400);
  // crawlers and speed tests run the page too; they are not visitors
  if (/bot|crawl|spider|headless|lighthouse|preview/i.test(req.headers.get('user-agent') ?? '')) return done();
  const db = getDb();
  if (!db) return done();
  try {
    await saveView(db, view);
  } catch (err) {
    console.error('[heatmaps] could not save a view', err);
    return done(503);
  }
  return done();
}
