/** Recorded page views in Postgres. Server only. */
import type { Db } from '@/lib/payments/store';
import { KEEP_DAYS, type StoredView, type View } from './live';

const TABLE = [
  `CREATE TABLE IF NOT EXISTS heatmap_views (
  id text PRIMARY KEY, day date NOT NULL, path text NOT NULL, device text NOT NULL,
  depth smallint NOT NULL, seconds int NOT NULL, bands jsonb NOT NULL, clicks jsonb NOT NULL
)`,
  `CREATE INDEX IF NOT EXISTS heatmap_views_day ON heatmap_views (day)`,
];
/** A ceiling on new views a day, so nobody can fill the database by posting to the address. */
const DAY_LIMIT = 5000;

/** Days as India counts them. */
export const today = (now = Date.now()) => new Date(now + 19_800_000).toISOString().slice(0, 10);

const ready = new WeakMap<Db, Promise<unknown>>();
async function table(db: Db) {
  let made = ready.get(db);
  if (!made) {
    made = (async () => {
      for (const sql of TABLE) await db.query(sql);
      // once per server start is often enough to drop old views
      await db.query(`DELETE FROM heatmap_views WHERE day < $1::date - ${KEEP_DAYS}`, [today()]);
    })();
    ready.set(db, made);
  }
  try {
    await made;
  } catch (err) {
    ready.delete(db);
    throw err;
  }
}

/** A page sends the same view again as it goes on, so each figure only ever grows. */
export async function saveView(db: Db, view: View) {
  await table(db);
  await db.query(
    `INSERT INTO heatmap_views (id, day, path, device, depth, seconds, bands, clicks)
     SELECT $1::text, $2::date, $3::text, $4::text, $5::smallint, $6::int, $7::jsonb, $8::jsonb
     WHERE EXISTS (SELECT 1 FROM heatmap_views WHERE id = $1) OR (SELECT count(*) FROM heatmap_views WHERE day = $2::date) < ${DAY_LIMIT}
     ON CONFLICT (id) DO UPDATE SET
       depth = GREATEST(heatmap_views.depth, EXCLUDED.depth),
       bands = CASE WHEN EXCLUDED.seconds >= heatmap_views.seconds THEN EXCLUDED.bands ELSE heatmap_views.bands END,
       seconds = GREATEST(heatmap_views.seconds, EXCLUDED.seconds),
       clicks = heatmap_views.clicks || EXCLUDED.clicks
     WHERE heatmap_views.path = EXCLUDED.path`,
    [view.id, today(), view.path, view.device, view.depth, view.seconds, JSON.stringify(view.bands), JSON.stringify(view.clicks)],
  );
}

export async function listViews(db: Db): Promise<StoredView[]> {
  await table(db);
  const { rows } = await db.query(
    `SELECT id, to_char(day, 'YYYY-MM-DD') AS day, path, device, depth, seconds, bands, clicks FROM heatmap_views
     WHERE day > $1::date - 90 ORDER BY day DESC LIMIT 40000`,
    [today()],
  );
  return rows as StoredView[];
}
