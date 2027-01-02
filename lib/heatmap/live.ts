/**
 * Our own visit recording: checks what a browser sends and adds it up into the same shape as Clarity's files,
 * so one set of screens draws both. Pure: no server or browser APIs.
 * A view holds positions and counts only: no page text, nothing typed, nothing that names a person.
 */
import { cleanPath, DEVICES, type Device } from './parse';
import type { StoredFile } from './read';

export const BANDS = 20;
export const MAX_BODY = 8000;
export const KEEP_DAYS = 180;
export const RANGES = [30, 7, 90] as const;

const MAX_SELECTORS = 60;
const MAX_CLICKS = 500;
const MAX_SECONDS = 3600;
const MAX_ROWS = 60;

export type View = { id: string; path: string; device: Device; depth: number; seconds: number; bands: number[]; clicks: Record<string, number> };
export type StoredView = View & { day: string };

/** "#id" or "tag:nth-of-type(n)" steps joined by ">". Nothing else is stored, so no text can ride in on a selector. */
const STEP = String.raw`(?:#[A-Za-z][\w-]{0,40}|[a-z][a-z0-9]{0,15}(?::nth-of-type\([1-9]\d{0,3}\))?)`;
const SELECTOR = new RegExp(`^${STEP}(?:>${STEP}){0,24}$`);

const whole = (v: unknown, max: number) => (Number.isInteger(v) && (v as number) >= 0 ? Math.min(v as number, max) : null);

export function parseView(input: unknown): View | null {
  const v = input as Partial<Record<keyof View, unknown>> | null;
  if (!v || typeof v !== 'object') return null;
  const path = typeof v.path === 'string' && v.path.length <= 120 ? cleanPath(v.path) : null;
  const device = DEVICES.find((d) => d === v.device);
  const depth = whole(v.depth, 100);
  const seconds = whole(v.seconds, MAX_SECONDS);
  if (typeof v.id !== 'string' || !/^[a-f0-9]{32}$/.test(v.id) || !path || !device || depth === null || seconds === null) return null;
  if (!Array.isArray(v.bands) || v.bands.length !== BANDS) return null;
  const bands = v.bands.map((b) => whole(b, MAX_SECONDS) ?? 0);
  const clicks: Record<string, number> = {};
  let left = MAX_CLICKS;
  for (const [selector, n] of Object.entries((v.clicks ?? {}) as Record<string, unknown>).slice(0, MAX_SELECTORS)) {
    const count = whole(n, left);
    if (!count || !SELECTOR.test(selector)) continue;
    clicks[selector] = count;
    left -= count;
  }
  return { id: v.id, path, device, depth, seconds, bands, clicks };
}

const daysBefore = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10);

const labelOf = (selector: string) => {
  const step = selector.split('>').at(-1)!;
  return `${step.startsWith('#') ? 'DIV' : step.split(':')[0].toUpperCase()}[1]`;
};

function maps(views: StoredView[], days: number, today: string): StoredFile[] {
  const first = views[0];
  const base = { path: first.path, device: first.device, from: daysBefore(today, days - 1), to: today, pageViews: views.length, uploadedAt: '', live: days };
  const slices = Array.from({ length: BANDS }, (_, i) => (i + 1) * 5);
  const out: StoredFile[] = [
    { ...base, kind: 'scroll', rows: slices.map((depth) => ({ depth, visitors: depth === 5 ? views.length : views.filter((v) => v.depth >= depth).length })) },
  ];
  const total = views.reduce((a, v) => a + v.seconds, 0);
  if (total) {
    out.push({
      ...base,
      kind: 'attention',
      rows: slices.map((depth, i) => {
        const sum = views.reduce((a, v) => a + v.bands[i], 0);
        return { depth, seconds: Math.round(sum / views.length), share: Math.round((sum / total) * 100) };
      }),
    });
  }
  const counts = new Map<string, number>();
  for (const v of views) for (const [selector, n] of Object.entries(v.clicks)) counts.set(selector, (counts.get(selector) ?? 0) + n);
  if (counts.size) {
    const sorted = [...counts].sort((a, b) => b[1] - a[1]);
    out.push({ ...base, kind: 'click', totalClicks: sorted.reduce((a, [, n]) => a + n, 0), rows: sorted.slice(0, MAX_ROWS).map(([selector, clicks], i) => ({ rank: i + 1, selector, clicks, label: labelOf(selector) })) });
  }
  return out;
}

/** One set of maps per page, device and period. A period that holds no more than a shorter one is left out. */
export function liveMaps(views: StoredView[], today: string): StoredFile[] {
  const groups = new Map<string, StoredView[]>();
  for (const v of views) {
    const key = `${v.path}|${v.device}`;
    const group = groups.get(key);
    if (group) group.push(v);
    else groups.set(key, [v]);
  }
  return [...groups.values()].flatMap((group) => {
    const within = (days: number) => group.filter((v) => v.day >= daysBefore(today, days - 1));
    const [month, week, quarter] = RANGES.map(within);
    return [
      ...(month.length ? maps(month, 30, today) : []),
      ...(week.length && week.length < month.length ? maps(week, 7, today) : []),
      ...(quarter.length > month.length ? maps(quarter, 90, today) : []),
    ];
  });
}
