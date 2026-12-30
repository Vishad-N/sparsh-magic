/**
 * Fetches one day of Microsoft Clarity figures and stores the raw responses. Server only.
 * Clarity allows 10 requests a project a day and only offers "the last 24 hours", so: a stored breakdown is never
 * asked for again, every request is counted before it is made, and a refusal stops the run.
 * No sample data passes through here: only real responses are ever stored.
 */
import { DAY } from './clock';

export const DIMENSIONS = ['ALL', 'Device', 'Source', 'URL', 'Country/Region', 'Browser'] as const;
/** Stop two short of Clarity's limit, so someone can still try by hand. */
export const DAILY_CALLS = 8;
const ENDPOINT = 'https://www.clarity.ms/export-data/api/v1/project-live-insights';

export type ClarityStore = {
  /** dimension → whether it was fetched on schedule */
  stored(day: string): Promise<Map<string, boolean>>;
  /** counts one request against `date`; false when the day's budget is used up */
  takeCall(date: string): Promise<boolean>;
  save(row: { day: string; dimension: string; fetchedAt: string; onSchedule: boolean; raw: unknown }): Promise<void>;
  /** what the last run did, for the page */
  report(status: ClarityStatus): Promise<void>;
};

export type ClarityStatus = { at: string; day: string; onSchedule: boolean; error: string | null };

export type ClarityRun = ClarityStatus & { ok: boolean; calls: number; stored: string[]; skipped: string[]; failed: string[] };

/**
 * Only a run between 00:00 and 03:00 UTC covers (nearly) one UTC day, so only its figures are added up.
 * Any other run is kept as "latest 24 hours".
 */
export const onSchedule = (now: number) => new Date(now).getUTCHours() < 3;

export async function fetchClarity({ store, token, now, fetcher = fetch }: { store: ClarityStore; token: string; now: number; fetcher?: typeof fetch }): Promise<ClarityRun> {
  const day = new Date(now - DAY).toISOString().slice(0, 10);
  const today = new Date(now).toISOString().slice(0, 10);
  const scheduled = onSchedule(now);
  const fetchedAt = new Date(now).toISOString();
  const have = await store.stored(day);
  const run: ClarityRun = { ok: true, at: fetchedAt, day, onSchedule: scheduled, error: null, calls: 0, stored: [], skipped: [], failed: [] };

  for (const dimension of DIMENSIONS) {
    // a scheduled run may replace a reading taken by hand; anything else already stored is left alone
    if (have.has(dimension) && (have.get(dimension) || !scheduled)) {
      run.skipped.push(dimension);
      continue;
    }
    if (!(await store.takeCall(today))) {
      run.error = `Stopped: ${DAILY_CALLS} Clarity requests have been made today. Try again tomorrow.`;
      break;
    }
    run.calls++;

    const url = `${ENDPOINT}?numOfDays=1${dimension === 'ALL' ? '' : `&dimension1=${encodeURIComponent(dimension)}`}`;
    let status = 0;
    let raw: unknown;
    try {
      const res = await fetcher(url, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', signal: AbortSignal.timeout(8000) });
      status = res.status;
      if (res.ok) raw = await res.json();
    } catch {
      // the error object is not logged: nothing about the request belongs in the logs
    }
    if (status === 401 || status === 403) {
      run.error = `Clarity refused the token (${status}). Make a new one in Clarity (Settings, Data Export) and set CLARITY_API_TOKEN.`;
      break;
    }
    if (status === 429) {
      run.error = "Clarity's limit of 10 requests a day has been reached. Try again tomorrow.";
      break;
    }
    if (!Array.isArray(raw)) {
      run.failed.push(dimension);
      run.error = `Clarity did not send figures for ${run.failed.join(', ')} (${status ? `response ${status}` : 'no answer'}).`;
      continue;
    }
    await store.save({ day, dimension, fetchedAt, onSchedule: scheduled, raw });
    run.stored.push(dimension);
  }

  run.ok = run.error === null;
  await store.report({ at: run.at, day, onSchedule: scheduled, error: run.error });
  return run;
}

type Db = { query(sql: string, params?: unknown[]): Promise<{ rows: any[] }> };

export function dbStore(db: Db): ClarityStore {
  return {
    async stored(day) {
      const { rows } = await db.query('SELECT dimension, on_schedule FROM clarity_snapshots WHERE day = $1', [day]);
      return new Map(rows.map((r) => [r.dimension, r.on_schedule]));
    },
    async takeCall(date) {
      // one statement, so two runs at once cannot both take the last request
      const { rows } = await db.query(
        `INSERT INTO insight_state (key, value) VALUES ($1, '1')
         ON CONFLICT (key) DO UPDATE SET value = to_jsonb((insight_state.value)::int + 1), updated_at = now()
         WHERE (insight_state.value)::int < $2
         RETURNING value`,
        [`clarity-calls-${date}`, DAILY_CALLS],
      );
      return rows.length > 0;
    },
    async save({ day, dimension, fetchedAt, onSchedule, raw }) {
      await db.query(
        `INSERT INTO clarity_snapshots (day, dimension, fetched_at, on_schedule, raw) VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (day, dimension) DO UPDATE SET fetched_at = EXCLUDED.fetched_at, on_schedule = EXCLUDED.on_schedule, raw = EXCLUDED.raw
         WHERE NOT clarity_snapshots.on_schedule AND EXCLUDED.on_schedule`,
        [day, dimension, fetchedAt, onSchedule, JSON.stringify(raw)],
      );
    },
    async report(status) {
      await db.query(
        `INSERT INTO insight_state (key, value) VALUES ('clarity-status', $1)
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
        [JSON.stringify(status)],
      );
    },
  };
}
