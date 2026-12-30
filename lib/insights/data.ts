/**
 * Reads the mirror the sync job fills (crm_leads, insight_state, clarity_snapshots). Never writes and never calls the CRM.
 * Server only.
 */
import { cache } from 'react';
import { industryCode, INDUSTRIES } from '@/lib/industry';
import { getDb } from '@/lib/payments/db';
import type { ClarityStatus } from './clarity';
import { claritySample } from './clarity-sample';
import { clarityDay } from './clarity-parse';
import { runReport } from './reports';
import { DAY, istDate, istDayNumber, istDayStart, toMs } from './clock';
import type { CampaignPlan, ClarityDay, ReportData, ReportId, Row } from './types';

/** The job runs every 5 minutes, so half an hour of silence means something is wrong. */
export const STALE_MS = 30 * 60_000;

export type Mirror = {
  /** nodb: DATABASE_URL unset. failed: tables unreadable. nosync: the job has never completed. */
  state: 'ok' | 'nodb' | 'failed' | 'nosync';
  data: ReportData;
  syncedAt: number | null;
  stale: boolean;
  /** why the last run of the job did not finish, or null */
  error: string | null;
  warnings: string[];
};

const industries = INDUSTRIES.map((label) => ({ value: industryCode(label), label }));
const list = (v: unknown): any[] => (Array.isArray(v) ? v : []);

function memberName(m: any): string {
  const n = m?.name;
  return typeof n === 'string' ? n : [n?.firstName, n?.lastName].filter(Boolean).join(' ');
}

/** One read per request, shared by the layout and the page. */
export const readMirror = cache(async (): Promise<Mirror> => {
  const data: ReportData = { leads: [], members: [], plans: [], industries, crmUrl: process.env.TWENTY_API_URL, dataAsOf: null };
  const empty = (state: Mirror['state']): Mirror => ({ state, data, syncedAt: null, stale: false, error: null, warnings: [] });
  const db = getDb();
  if (!db) return empty('nodb');
  try {
    const [leads, state] = await Promise.all([
      db.query('SELECT data, journey FROM crm_leads'),
      db.query("SELECT key, value FROM insight_state WHERE key IN ('plans','members','last_sync','last_error','warnings')"),
    ]);
    const kept = new Map<string, any>(state.rows.map((r: any) => [r.key, r.value]));
    const syncedAt = toMs(kept.get('last_sync')?.at);
    data.leads = leads.rows.map((r: any) => ({ lead: r.data, journey: r.journey?.status ? r.journey : null }));
    data.plans = list(kept.get('plans')) as CampaignPlan[];
    data.members = list(kept.get('members')).map((m) => ({ id: String(m.id), name: memberName(m) }));
    data.dataAsOf = syncedAt === null ? null : new Date(syncedAt).toISOString();
    return {
      state: syncedAt === null && !data.leads.length ? 'nosync' : 'ok',
      data,
      syncedAt,
      // never copied completely counts as old as soon as there is something to show
      stale: syncedAt === null ? data.leads.length > 0 : Date.now() - syncedAt > STALE_MS,
      error: kept.get('last_error')?.reason ?? null,
      warnings: list(kept.get('warnings')).filter((w) => typeof w === 'string'),
    };
  } catch (err) {
    console.error('[insights] could not read the mirror', err);
    return empty('failed');
  }
});

/** One stored day: the raw response of each dimension ('ALL', 'Device', 'Source', 'URL', 'Country/Region', 'Browser'). */
export type ClaritySnapshot = {
  day: string;
  /** of the `ALL` reading, which the totals use */
  onSchedule: boolean;
  fetchedAt: string;
  dimensions: Record<string, unknown>;
  /** breakdowns read at another time than the day's scheduled total, so they cover a different 24 hours */
  late?: string[];
};

/**
 * Stored Clarity days with each dimension's raw response. The built-in sample is used only when there is
 * no token and no stored snapshot.
 */
export async function readClarity(now: number): Promise<{ snapshots: ClaritySnapshot[]; days: ClarityDay[]; sample: boolean; failed?: boolean }> {
  const db = getDb();
  let rows: any[] = [];
  if (db) {
    try {
      rows = (await db.query("SELECT day::text AS day, dimension, fetched_at, on_schedule, raw FROM clarity_snapshots ORDER BY day, (dimension = 'ALL') DESC")).rows;
    } catch (err) {
      console.error('[insights] could not read Clarity snapshots', err);
      return { snapshots: [], days: [], sample: false, failed: true };
    }
  }
  if (!rows.length && !process.env.CLARITY_API_TOKEN) return { ...claritySample(now), sample: true };

  const byDay = new Map<string, ClaritySnapshot>();
  for (const r of rows) {
    const day: ClaritySnapshot = byDay.get(r.day) ?? { day: r.day, onSchedule: r.on_schedule, fetchedAt: new Date(r.fetched_at).toISOString(), dimensions: {} };
    day.dimensions[r.dimension] = r.raw;
    if (day.onSchedule && !r.on_schedule) (day.late ??= []).push(r.dimension);
    byDay.set(r.day, day);
  }
  const snapshots = [...byDay.values()];
  return { snapshots, days: snapshots.map((s) => clarityDay(s.dimensions.ALL, s)), sample: false };
}

/** What the last Clarity run did, or null before the first. */
export async function readClarityStatus(): Promise<ClarityStatus | null> {
  const db = getDb();
  if (!db) return null;
  try {
    const { rows } = await db.query("SELECT value FROM insight_state WHERE key = 'clarity-status'");
    return rows[0]?.value ?? null;
  } catch (err) {
    console.error('[insights] could not read the Clarity status', err);
    return null;
  }
}

/** The one way a page or an export builds a report, so their figures cannot differ. */
export async function buildReport(id: ReportId, query: Record<string, string | undefined>, now = Date.now()) {
  let mirror = await readMirror();
  let data = mirror.data;
  if (id === 'clarity') {
    const clarity = await readClarity(now);
    data = { ...data, clarity: clarity.days, claritySample: clarity.sample };
    // Clarity figures do not come from the CRM: only their own read can hide them
    mirror = { ...mirror, state: clarity.failed ? 'failed' : 'ok' };
  }
  return { mirror, report: runReport(id, data, query, new Date(now)) };
}

// ---------------------------------------------------------------- tallies for the charts (counting only; rates come from reports.ts)

/** Register rows per IST week (Monday start), oldest first, ending with the week of `to`. */
export function weeklyCounts(rows: Row[], from: string, to: string, weeks = 12) {
  // day 0 (1 Jan 1970) was a Thursday, so +3 puts week boundaries on Mondays
  const week = (ms: number) => Math.floor((istDayNumber(ms) + 3) / 7);
  const last = week(istDayStart(to)!);
  const counts = new Map<number, number>();
  for (const row of rows) {
    const ms = toMs(row.values.submitted as string);
    if (ms !== null) counts.set(week(ms), (counts.get(week(ms)) ?? 0) + 1);
  }
  return Array.from({ length: weeks }, (_, i) => {
    const w = last - weeks + 1 + i;
    const monday = (w * 7 - 3) * DAY;
    const start = new Date(monday).toISOString().slice(0, 10);
    const end = new Date(monday + 6 * DAY).toISOString().slice(0, 10);
    return { start, end, count: counts.get(w) ?? 0, inPeriod: end >= from && start <= to };
  });
}

/** How often each value of a column occurs; `split` breaks "a; b" cells apart. Most frequent first. */
export function tally(rows: Row[], key: string, split = false): [string, number][] {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const value = String(row.values[key] ?? '');
    for (const part of split ? value.split('; ') : [value]) if (part) counts.set(part, (counts.get(part) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** The dates of the period just before `from`…`to`, of the same length. */
export function previousPeriod(from: string, to: string) {
  const start = istDayStart(from)!;
  const days = (istDayStart(to)! - start) / DAY + 1;
  return { from: istDate(start - days * DAY), to: istDate(start - DAY) };
}

const OPEN = ['NEW', 'CONTACTED', 'QUALIFIED'];

/** Open leads that have missed a deadline, any submission date, the longest overdue first. */
export function actNow(data: ReportData) {
  const byId = new Map(data.leads.map(({ lead }) => [lead.id, lead]));
  return data.leads
    .filter(({ lead, journey }) => !lead.deletedAt && journey?.status === 'BREACHED' && !journey.closedAt)
    // the card to show and open: a repeat's, when it is the one being worked
    .map(({ lead, journey }) => ({ lead: byId.get(journey!.workedId!) ?? lead, journey: journey! }))
    .filter(({ lead }) => OPEN.includes(lead.stage || 'NEW'))
    .sort((a, b) => (toMs(a.journey.contactDueAt) ?? 0) - (toMs(b.journey.contactDueAt) ?? 0));
}
