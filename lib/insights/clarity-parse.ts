/**
 * Reads Clarity "Data Export" responses: [{ metricName, information: [{…}] }].
 * Only the Traffic field names are documented. The others are guesses until a real response is seen, so
 * anything that does not match is returned with its raw names and values, and nothing unread becomes 0.
 */
import type { ClarityDay } from './types';

export type ClarityKey = 'traffic' | 'deadClick' | 'rageClick' | 'errorClick' | 'quickbackClick' | 'scriptError' | 'scrollDepth' | 'engagementTime';

/** Absent means not read. Percentages are 0–100 as Clarity sends them. */
export type ClarityValues = {
  sessions?: number;
  botSessions?: number;
  users?: number;
  pagesPerSession?: number;
  events?: number;
  sessionsPercent?: number;
  scrollDepth?: number;
  activeSeconds?: number;
  totalSeconds?: number;
};

export type ClarityRow = { label: string | null; values: ClarityValues; raw: [string, string][] };
export type ClarityMetric = {
  name: string;
  key: ClarityKey | null;
  /** 'empty': no information rows. 'unrecognised': show "Received, format not recognised" with `rows[].raw` */
  state: 'read' | 'empty' | 'unrecognised';
  rows: ClarityRow[];
};

const plain = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '');
const KEYS: Record<string, ClarityKey> = {
  traffic: 'traffic',
  deadclick: 'deadClick',
  rageclick: 'rageClick',
  errorclick: 'errorClick',
  quickbackclick: 'quickbackClick',
  quickback: 'quickbackClick',
  scripterror: 'scriptError',
  scrolldepth: 'scrollDepth',
  engagementtime: 'engagementTime',
};

/** Candidate field names, most likely first. */
const COUNTS: [keyof ClarityValues, string[]][] = [
  ['events', ['subTotal']],
  ['sessions', ['sessionsCount', 'totalSessionCount']],
  ['sessionsPercent', ['sessionsWithMetricPercentage']],
];
const FIELDS: Record<ClarityKey, [keyof ClarityValues, string[]][]> = {
  traffic: [
    ['sessions', ['totalSessionCount']],
    ['botSessions', ['totalBotSessionCount']],
    ['users', ['distantUserCount', 'distinctUserCount']],
    ['pagesPerSession', ['PagesPerSessionPercentage']],
  ],
  deadClick: COUNTS,
  rageClick: COUNTS,
  errorClick: COUNTS,
  quickbackClick: COUNTS,
  scriptError: COUNTS,
  scrollDepth: [['scrollDepth', ['averageScrollDepth']]],
  engagementTime: [
    ['activeSeconds', ['activeTime']],
    ['totalSeconds', ['totalTime']],
  ],
};
const DIMENSIONS = ['device', 'source', 'url', 'countryregion', 'country', 'browser'];

function number(value: unknown): number | undefined {
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;
  if (typeof value === 'string' && /^\s*-?\d+(\.\d+)?\s*$/.test(value)) return Number(value);
  return undefined;
}

/** Query strings and fragments can carry personal data, so they are removed from anything that looks like an address. */
export const stripQuery = (value: string) => (/^(https?:\/\/|\/|www\.)|:\/\//i.test(value) ? value.replace(/[?#].*$/, '') : value);

const show = (value: unknown) => stripQuery(typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value));

export function parseClarity(raw: unknown): ClarityMetric[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item): ClarityMetric[] => {
    const name = item?.metricName;
    if (typeof name !== 'string') return [];
    const key = KEYS[plain(name.replace(/count/gi, ''))] ?? null;
    const information: Record<string, unknown>[] = Array.isArray(item.information) ? item.information.filter((r: unknown) => r && typeof r === 'object') : [];
    const rows = information.map((info): ClarityRow => {
      const entries = Object.entries(info);
      const find = (candidate: string) => entries.find(([k]) => k.toLowerCase() === candidate.toLowerCase())?.[1];
      const values: ClarityValues = {};
      for (const [field, candidates] of key ? FIELDS[key] : []) {
        for (const candidate of candidates) {
          const n = number(find(candidate));
          if (n !== undefined) {
            values[field] = n;
            break;
          }
        }
      }
      const dimension = entries.find(([k]) => DIMENSIONS.includes(plain(k)));
      const label = dimension && dimension[1] !== null ? stripQuery(String(dimension[1])) : null;
      return { label, values, raw: entries.map(([k, v]): [string, string] => [k, show(v)]) };
    });
    const state = !rows.length ? 'empty' : rows.some((r) => Object.keys(r.values).length) ? 'read' : 'unrecognised';
    return [{ name, key, state, rows }];
  });
}

/**
 * The rows of one breakdown (Device, URL …) by sessions, largest first. Two addresses that differ only in their
 * query string are one page, so their sessions are added. null when nothing in the response could be read.
 */
export function splitRows(raw: unknown): { label: string; sessions: number }[] | null {
  const traffic = parseClarity(raw).find((m) => m.key === 'traffic');
  if (!traffic || traffic.state === 'empty') return traffic ? [] : null;
  const sessions = new Map<string, number>();
  for (const row of traffic.rows) {
    if (row.label !== null && row.values.sessions !== undefined) sessions.set(row.label, (sessions.get(row.label) ?? 0) + row.values.sessions);
  }
  if (!sessions.size) return null;
  return [...sessions].map(([label, n]) => ({ label, sessions: n })).sort((a, b) => b.sessions - a.sessions || a.label.localeCompare(b.label));
}

/** The day's headline figures, from the response fetched with no dimension (stored as `ALL`). */
export function clarityDay(raw: unknown, meta: { day: string; onSchedule: boolean; fetchedAt?: string | null }): ClarityDay {
  const values = parseClarity(raw).find((m) => m.key === 'traffic')?.rows[0]?.values ?? {};
  return {
    day: meta.day,
    onSchedule: meta.onSchedule,
    fetchedAt: meta.fetchedAt ?? null,
    sessions: values.sessions ?? null,
    botSessions: values.botSessions ?? null,
    users: values.users ?? null,
    pagesPerSession: values.pagesPerSession ?? null,
  };
}

/**
 * The only figures that may be added up: sessions and bot sessions of scheduled days.
 * Each total is over the days where that figure was read; null when there is none.
 */
export function sumScheduled(days: ClarityDay[]) {
  const scheduled = days.filter((d) => d.onSchedule);
  const sum = (key: 'sessions' | 'botSessions') => {
    const read = scheduled.map((d) => d[key]).filter((v): v is number => v !== null);
    return read.length ? read.reduce((a, b) => a + b, 0) : null;
  };
  return { sessions: sum('sessions'), botSessions: sum('botSessions'), days: scheduled.filter((d) => d.sessions !== null).length };
}
