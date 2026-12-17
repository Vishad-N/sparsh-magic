/**
 * Password check for /admin (HTTP Basic auth, any username). Runs in middleware and again in each
 * admin page and route, so the data stays protected even if middleware is skipped.
 * With no ADMIN_PASSWORD set, nobody gets in.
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
  const given = decoded.slice(decoded.indexOf(':') + 1);
  // compare every character so response time says nothing about how much matched
  let diff = given.length ^ password.length;
  for (let i = 0; i < password.length; i++) diff |= password.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}
