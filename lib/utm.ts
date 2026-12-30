/** Where a visitor came from, as a form sends it. Comes from the browser, so nothing in it is trusted. */
export type Utm = { source?: string; medium?: string; campaign?: string; landing?: string };

const KEYS = ['source', 'medium', 'campaign', 'landing'] as const;

/** Keeps the four known text values, without control characters and at most 100 characters each. */
export function cleanUtm(v: unknown): Utm {
  const out: Utm = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  for (const key of KEYS) {
    let value = (v as Record<string, unknown>)[key];
    if (typeof value !== 'string') continue;
    // a landing page is a path only, never its query string
    if (key === 'landing') value = value.split(/[?#]/)[0];
    const text = (value as string).replace(/[\u0000-\u001f\u007f-\u009f]/g, '').trim().slice(0, 100);
    if (text) out[key] = text;
  }
  return out;
}
