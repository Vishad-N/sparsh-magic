/**
 * Reads the CSV files downloaded from a Clarity heatmap (click, scroll, attention). Pure: no server or browser APIs.
 * Clarity's data export has no heatmaps, so these files are the only source of click and depth figures.
 */
export const KINDS = ['click', 'scroll', 'attention'] as const;
export const DEVICES = ['pc', 'tablet', 'mobile'] as const;
export type Kind = (typeof KINDS)[number];
export type Device = (typeof DEVICES)[number];

export type Click = { rank: number; label: string; selector: string; clicks: number };
export type Reach = { depth: number; visitors: number };
export type Attention = { depth: number; seconds: number; share: number };

export type HeatmapFile = {
  path: string;
  device: Device;
  from: string; // YYYY-MM-DD
  to: string;
  pageViews: number;
} & ({ kind: 'click'; totalClicks: number; rows: Click[] } | { kind: 'scroll'; rows: Reach[] } | { kind: 'attention'; rows: Attention[] });

/** A message meant for the person uploading. */
export class HeatmapError extends Error {}

const MAX_ROWS = 3000;

/** RFC 4180: quoted cells may hold commas, quotes ("") and line breaks. */
export function csv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const src = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (src[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (c !== '\r') cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows;
}

const number = (v: string | undefined) => {
  const n = Number((v ?? '').replace(/[%,\s]/g, ''));
  return v && Number.isFinite(n) && n >= 0 ? n : null;
};
const seconds = (v: string | undefined) => {
  const m = /^(\d+):(\d{2}):(\d{2})$/.exec(v?.trim() ?? '');
  return m ? Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) : null;
};
/** "12/31/2026 12:00 AM" → "2026-12-31" */
const isoDay = (v: string) => {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(v.trim());
  return m ? `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}` : null;
};

/** Only a public page of this site can be previewed: never an address elsewhere, the admin area or an API. */
export function cleanPath(value: string): string | null {
  const path = value.trim().split(/[?#]/)[0].replace(/(.)\/+$/, '$1');
  if (!/^\/[A-Za-z0-9\-._~/]*$/.test(path) || path.startsWith('//') || path.includes('..')) return null;
  return /^\/(admin|api|_next)(\/|$)/i.test(path) ? null : path;
}

/** Clarity writes the page as a filter, often a regular expression: ^https://host/page(\?.*)?$ */
export function pathOfFilter(value: string): string | null {
  const plain = value.trim().replace(/^\^/, '').replace(/\$$/, '').replace(/\(\\\?\.\*\)\?$/, '').replace(/\\(.)/g, '$1');
  const m = /^https?:\/\/[^/]+(\/[^?#]*)?/i.exec(plain);
  return m ? cleanPath(m[1] || '/') : null;
}

const deviceOf = (value: string): Device | null =>
  /mobile|phone/i.test(value) ? 'mobile' : /tablet/i.test(value) ? 'tablet' : /\b(pc|desktop)\b/i.test(value) ? 'pc' : null;

export function parseHeatmap(text: string, fileName: string, override: { path?: string; device?: string } = {}): HeatmapFile {
  const rows = csv(text).filter((r) => r.some((c) => c.trim()));
  const head = rows.findIndex((r) => /^(rank|scroll depth)$/i.test(r[0].trim()));
  if (head < 0) throw new HeatmapError('This is not a Clarity heatmap file. In Clarity open Heatmaps, then use the download button and choose CSV.');

  const meta = new Map(rows.slice(0, head).map((r) => [r[0].trim().toLowerCase(), (r[1] ?? '').trim()]));
  const kind = KINDS.find((k) => k === meta.get('metric')?.toLowerCase());
  if (!kind) throw new HeatmapError(`Only click, scroll and attention maps can be read. This file says “${meta.get('metric') ?? 'nothing'}”.`);

  const [from, to] = (meta.get('date range') ?? '').split(' - ').map(isoDay);
  if (!from || !to) throw new HeatmapError('The date range in this file could not be read.');

  const filter = [...meta].find(([k]) => k.startsWith('visited url'))?.[1] ?? '';
  const path = override.path?.trim() ? cleanPath(override.path) : pathOfFilter(filter);
  if (!path) throw new HeatmapError('Which page is this? Type its address, for example /about, and upload again.');

  const device =
    DEVICES.find((d) => d === override.device) ?? deviceOf(meta.get('device') ?? '') ?? deviceOf(fileName.replace(/[_-]+/g, ' '));
  if (!device) throw new HeatmapError('Which device is this? Choose desktop, tablet or phone, and upload again.');

  const pageViews = number(meta.get('page views'));
  if (pageViews === null) throw new HeatmapError('The number of page views in this file could not be read.');

  const names = rows[head].map((c) => c.trim().toLowerCase());
  const body = rows.slice(head + 1, head + 1 + MAX_ROWS);
  const col = (name: string) => {
    const i = names.indexOf(name);
    if (i < 0) throw new HeatmapError(`The column “${name}” is missing. Clarity may have changed its file layout.`);
    return i;
  };
  const base = { path, device, from, to, pageViews };

  if (kind === 'click') {
    const [rank, label, selector, clicks] = ['rank', 'element label', 'css selector', 'clicks'].map(col);
    const out = body.flatMap((r): Click[] => {
      const n = number(r[clicks]);
      if (n === null || !r[selector]) return [];
      return [{ rank: number(r[rank]) ?? 0, label: (r[label] ?? '').replace(/▫/g, '#').replace(/\s+/g, ' ').trim().slice(0, 120), selector: r[selector].slice(0, 800), clicks: n }];
    });
    if (!out.length) throw new HeatmapError('This click map has no clicks in it.');
    return { ...base, kind, totalClicks: number(meta.get('total clicks')) ?? out.reduce((a, c) => a + c.clicks, 0), rows: out };
  }

  const depth = col('scroll depth');
  if (kind === 'scroll') {
    const visitors = col('no. of visitors');
    const out = body.flatMap((r): Reach[] => {
      const d = number(r[depth]);
      const v = number(r[visitors]);
      return d === null || v === null || d > 100 ? [] : [{ depth: d, visitors: v }];
    });
    if (!out.length) throw new HeatmapError('This scroll map has no figures in it.');
    return { ...base, kind, rows: out.sort((a, b) => a.depth - b.depth) };
  }

  const [time, share] = [col('avg time spent'), col('% of session length')];
  const out = body.flatMap((r): Attention[] => {
    const d = number(r[depth]);
    const s = seconds(r[time]);
    const p = number(r[share]);
    return d === null || s === null || p === null || d > 100 ? [] : [{ depth: d, seconds: s, share: p }];
  });
  if (!out.length) throw new HeatmapError('This attention map has no figures in it.');
  return { ...base, kind, rows: out.sort((a, b) => a.depth - b.depth) };
}
