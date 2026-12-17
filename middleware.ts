import { NextResponse, type NextRequest } from 'next/server';
import { isAdmin } from '@/lib/admin-auth';

export const config = { matcher: ['/admin/:path*'] };

export function middleware(req: NextRequest) {
  if (!process.env.ADMIN_PASSWORD) {
    return new NextResponse('The admin area is off. Set ADMIN_PASSWORD and restart the site.', { status: 503 });
  }
  if (!isAdmin(req.headers.get('authorization'))) {
    // this header makes the browser show its sign-in box
    return new NextResponse('Password required.', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Sparsh Magic leads", charset="UTF-8"', 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }
  const res = NextResponse.next();
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}
