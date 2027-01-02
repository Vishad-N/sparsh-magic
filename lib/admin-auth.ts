/**
 * Password check for /admin (HTTP Basic auth, any username). Runs in middleware and again in each
 * admin page and route, so the data stays protected even if middleware is skipped.
 * With no ADMIN_PASSWORD set, nobody gets in (the embed below is off too, as middleware answers 503).
 */
export function isAdmin(authorization: string | null): boolean {
  const password = process.env.ADMIN_PASSWORD;
  const [scheme, encoded] = (authorization ?? '').split(' ');
  if (!password || scheme !== 'Basic' || !encoded) return false;
  let decoded: string;
  try {
    decoded = atob(encoded);
  } catch {
    return false;
  }
  return same(decoded.slice(decoded.indexOf(':') + 1), password);
}

// compare every character so response time says nothing about how much matched
function same(given: string, secret: string): boolean {
  let diff = given.length ^ secret.length;
  for (let i = 0; i < secret.length; i++) diff |= secret.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

/**
 * The one exception to the password: a browser cannot ask for it inside the CRM's frame, so the Website behaviour
 * and Heatmaps pages also open with CLARITY_EMBED_KEY in their address. They hold only Clarity's totals, never leads.
 * The exception is off unless the key is at least 32 characters.
 */
export function isEmbedKey(given: string | null | undefined): boolean {
  const key = process.env.CLARITY_EMBED_KEY;
  return Boolean(key && key.length >= 32 && given) && same(given!, key!);
}

export const EMBED_PATH = '/admin/insights/clarity';
/** The only two pages the CRM may frame without the password. Neither holds anything about a lead. */
const EMBED_PATHS = [EMBED_PATH, '/admin/insights/heatmaps'];
/** Set by middleware so that the layout, which cannot read the address, knows. It holds the key and is checked again. */
export const EMBED_HEADER = 'x-clarity-embed';

/** The key of a request the exception covers (those pages, reading only), otherwise null. */
export function embedKeyOf(method: string, pathname: string, query: URLSearchParams): string | null {
  if (method !== 'GET' && method !== 'HEAD') return null;
  if (!EMBED_PATHS.includes(pathname) || query.get('embed') !== '1') return null;
  const key = query.get('key');
  return isEmbedKey(key) ? key : null;
}
