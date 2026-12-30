import { NextResponse, type NextRequest } from 'next/server';
import { EMBED_HEADER, embedKeyOf, isAdmin } from '@/lib/admin-auth';

export const config = { matcher: ['/admin/:path*'] };

/** Only the site itself and the CRM may show an admin page in a frame. */
function framing(res: NextResponse) {
  let crm = '';
  try {
    crm = ` ${new URL(process.env.TWENTY_API_URL!).origin}`;
  } catch {
    // no CRM address: only the site itself
  }
  res.headers.set('Content-Security-Policy', `frame-ancestors 'self'${crm}`);
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}

export function middleware(req: NextRequest) {
  if (!process.env.ADMIN_PASSWORD) {
    return framing(new NextResponse('The admin area is off. Set ADMIN_PASSWORD and restart the site.', { status: 503 }));
  }
  // only middleware may set this header
  const headers = new Headers(req.headers);
  headers.delete(EMBED_HEADER);
  const key = embedKeyOf(req.method, req.nextUrl.pathname, req.nextUrl.searchParams);
  if (key) {
    headers.set(EMBED_HEADER, key);
    const res = framing(NextResponse.next({ request: { headers } }));
    // the key is in the address, so the address must not travel on to other sites
    res.headers.set('Referrer-Policy', 'no-referrer');
    return res;
  }
  if (!isAdmin(req.headers.get('authorization'))) {
    // this header makes the browser show its sign-in box
    return framing(new NextResponse('Password required.', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Sparsh Magic leads", charset="UTF-8"' } }));
  }
  return framing(NextResponse.next({ request: { headers } }));
}
