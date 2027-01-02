/** Uploaded heatmap files in Postgres. Server only. */
import type { Db } from '@/lib/payments/store';
import type { HeatmapFile } from './parse';
import type { StoredFile } from './read';

// made on first use, so a deploy needs no separate database step (db/schema.sql has the same table)
const TABLE = `CREATE TABLE IF NOT EXISTS heatmap_files (
  path text NOT NULL, device text NOT NULL, kind text NOT NULL, date_from date NOT NULL, date_to date NOT NULL,
  uploaded_at timestamptz NOT NULL DEFAULT now(), data jsonb NOT NULL,
  PRIMARY KEY (path, device, kind, date_from, date_to)
)`;

const ready = new WeakMap<Db, Promise<unknown>>();
async function table(db: Db) {
  let made = ready.get(db);
  if (!made) ready.set(db, (made = db.query(TABLE)));
  try {
    await made;
  } catch (err) {
    ready.delete(db);
    throw err;
  }
}

/** A file for the same page, device, map and dates replaces the earlier one. */
export async function saveHeatmap(db: Db, file: HeatmapFile) {
  await table(db);
  await db.query(
    `INSERT INTO heatmap_files (path, device, kind, date_from, date_to, data) VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (path, device, kind, date_from, date_to) DO UPDATE SET data = EXCLUDED.data, uploaded_at = now()`,
    [file.path, file.device, file.kind, file.from, file.to, JSON.stringify(file)],
  );
}

export async function listHeatmaps(db: Db): Promise<StoredFile[]> {
  await table(db);
  const { rows } = await db.query('SELECT data, uploaded_at FROM heatmap_files ORDER BY date_to DESC, uploaded_at DESC LIMIT 600');
  return rows.map((r: any) => ({ ...(r.data as HeatmapFile), uploadedAt: new Date(r.uploaded_at).toISOString() }));
}

export async function deleteHeatmaps(db: Db, set: { path: string; device: string; from: string; to: string }) {
  await table(db);
  await db.query('DELETE FROM heatmap_files WHERE path = $1 AND device = $2 AND date_from = $3 AND date_to = $4', [set.path, set.device, set.from, set.to]);
}
