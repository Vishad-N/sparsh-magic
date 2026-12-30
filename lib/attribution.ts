/** Remembers, for the length of a visit, which website or campaign brought the visitor. Browser only. */
import type { Utm } from './utm';

const KEY = 'sm-utm';

export function fromArrival(href: string, referrer: string): Utm {
  const url = new URL(href);
  const q = url.searchParams;
  const landing = url.pathname;
  if ([...q.keys()].some((k) => k.startsWith('utm_'))) {
    const get = (k: string) => (q.get(`utm_${k}`) ?? '').trim().toLowerCase();
    return { source: get('source'), medium: get('medium'), campaign: get('campaign'), landing };
  }
  if (q.has('gclid')) return { source: 'google', medium: 'cpc', campaign: '', landing };
  let host = '';
  try {
    host = new URL(referrer).hostname;
  } catch {
    // no referrer
  }
  const other = host && host.replace(/^www\./, '') !== url.hostname.replace(/^www\./, '');
  return other ? { source: host, medium: 'referral', campaign: '', landing } : { source: 'direct', medium: 'none', campaign: '', landing };
}

function stored(): Utm | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
}

/** Call on every page. The first page of a visit is saved; a later address with utm_* replaces it. */
export function captureAttribution() {
  if (stored() && !/[?&]utm_/.test(window.location.search)) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(fromArrival(window.location.href, document.referrer)));
  } catch {
    // storage is blocked: attribution() works it out from the current page
  }
}

/** What the forms send with a submission. */
export const attribution = (): Utm => stored() ?? fromArrival(window.location.href, document.referrer);
