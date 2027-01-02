/** Turns the figures of a heatmap into plain sentences. Pure, and every number comes from the file. */
import type { Attention, Click, Device, HeatmapFile, Reach } from './parse';

export const DEVICE_NAMES: Record<Device, string> = { pc: 'Desktop', tablet: 'Tablet', mobile: 'Phone' };
/** Below this many page views, one person can move any figure a lot. */
export const FEW_VIEWS = 50;

export const pageName = (path: string) =>
  path === '/' ? 'Home page' : path.slice(1).split('/').map((part) => part.replace(/-/g, ' ')).join(', ').replace(/^./, (c) => c.toUpperCase());

/** Whole percent of the visitors who got this far. The first band is everyone. */
export const reachShare = (rows: Reach[], depth: number) => {
  const all = Math.max(...rows.map((r) => r.visitors), 0);
  const at = rows.find((r) => r.depth >= depth)?.visitors ?? 0;
  return all ? Math.round((at / all) * 100) : 0;
};

/** The deepest point that at least half of the visitors reach. */
export const halfDepth = (rows: Reach[]) => {
  const all = Math.max(...rows.map((r) => r.visitors), 0);
  return rows.filter((r) => all && r.visitors * 2 >= all).at(-1)?.depth ?? 0;
};

/** The single step that loses the most visitors, or null when nobody is lost. */
export function biggestDrop(rows: Reach[]) {
  let best: { from: number; to: number; lost: number } | null = null;
  for (let i = 1; i < rows.length; i++) {
    const lost = rows[i - 1].visitors - rows[i].visitors;
    if (lost > (best?.lost ?? 0)) best = { from: rows[i - 1].depth, to: rows[i].depth, lost };
  }
  return best;
}

export const longestLook = (rows: Attention[]) => rows.reduce<Attention | null>((a, r) => (!a || r.seconds > a.seconds ? r : a), null);

export const duration = (s: number) => (s < 60 ? `${s} sec` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} sec` : ''}`);

export const plural = (n: number, word: string) => `${n.toLocaleString('en-IN')} ${word}${n === 1 ? '' : 's'}`;

/** `live` is the number of days, for maps from our own recording; uploaded Clarity files have none. */
export type StoredFile = HeatmapFile & { uploadedAt: string; live?: number };
export type Of<K extends HeatmapFile['kind']> = Extract<StoredFile, { kind: K }>;

/** One set of maps: a page, on one kind of device, for one date range. */
export type MapSet = { path: string; device: Device; from: string; to: string; live?: number; click?: Of<'click'>; scroll?: Of<'scroll'>; attention?: Of<'attention'> };

export const rangeKey = (s: { from: string; to: string; live?: number }) => (s.live ? `live${s.live}` : `${s.from}_${s.to}`);

// our own recording first (30 days, then 7, then 90), then Clarity's files
const LIVE_ORDER = [30, 7, 90];
const liveRank = (s: MapSet) => (s.live ? LIVE_ORDER.indexOf(s.live) : LIVE_ORDER.length);

/** Newest dates first; within a page, desktop before tablet before phone. */
export function mapSets(files: StoredFile[]): MapSet[] {
  const sets = new Map<string, MapSet>();
  for (const f of files) {
    const key = `${f.path}|${f.device}|${rangeKey(f)}`;
    const set = sets.get(key) ?? { path: f.path, device: f.device, from: f.from, to: f.to, live: f.live };
    Object.assign(set, { [f.kind]: f });
    sets.set(key, set);
  }
  const order: Device[] = ['pc', 'tablet', 'mobile'];
  return [...sets.values()].sort((a, b) => liveRank(a) - liveRank(b) || b.to.localeCompare(a.to) || b.from.localeCompare(a.from) || order.indexOf(a.device) - order.indexOf(b.device));
}

export const viewsOf = (set: MapSet) => (set.click ?? set.scroll ?? set.attention)!.pageViews;
/** Clarity names an element with no text by its place in the code, e.g. "DIV.nudge-top[1]>BUTTON[1]". Say what it is instead. */
export function plainLabel(label: string) {
  const code = /^[A-Z][A-Z0-9]*([.#[][^\s>]*)?(>[A-Z][A-Z0-9]*([.#[][^\s>]*)?)*$/;
  if (label && !(code.test(label) && /[.#[>]/.test(label))) return label.length > 60 ? `${label.slice(0, 59).trimEnd()}…` : label;
  const tag = label.split('>').at(-1)?.match(/^[A-Z]+/)?.[0];
  return tag === 'INPUT' ? 'a form choice or field' : tag === 'BUTTON' ? 'a button with no words' : tag === 'A' ? 'a link with no words' : 'an unnamed part of the page';
}

export const topClick = (rows: Click[]) => rows.reduce<Click | null>((a, r) => (!a || r.clicks > a.clicks ? r : a), null);

/** The one sentence a page's card leads with. */
export function headline(set: MapSet): string {
  if (set.scroll) {
    const depth = halfDepth(set.scroll.rows);
    if (depth >= 95) return 'Most visitors read to the very end';
    if (depth >= 70) return 'Most visitors get well down the page';
    if (depth >= 40) return 'Most visitors get about halfway';
    return 'Most visitors leave near the top';
  }
  if (set.click) return `${plural(set.click.totalClicks, 'click')} recorded on this page`;
  return 'Attention map ready to view';
}
