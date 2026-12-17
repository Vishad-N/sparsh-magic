import { isAdmin } from '@/lib/admin-auth';
import { getLeads } from '@/lib/leads';
import { applyFilter, KINDS } from '@/lib/lead-filter';

export const dynamic = 'force-dynamic';

/** A cell Excel will show as text. Visitors typed these, so anything that looks like a formula is defused. */
const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `\t${value}` : value).replace(/"/g, '""')}"`;

/** The dashboard's current filters arrive as query parameters, so the file matches the screen. */
export async function GET(req: Request) {
  if (!isAdmin(req.headers.get('authorization'))) return new Response('Password required.', { status: 401 });

  const all = await getLeads();
  if (!all) return new Response('No database is configured (DATABASE_URL).', { status: 503 });
  const p = new URL(req.url).searchParams;
  const leads = applyFilter(all, { q: p.get('q') ?? '', solution: p.get('solution') ?? '', kind: p.get('kind') ?? '', days: p.get('days') ?? '' });

  const rows = [
    ['Date (IST)', 'Name', 'Phone', 'Email', 'Business', 'Solution', 'Form', 'Details'],
    ...leads.map((l) => [l.when, l.name, l.phone, l.email, l.business, l.solution, KINDS[l.kind], l.details.map(([k, v]) => `${k}: ${v}`).join('\n')]),
  ];
  // the leading BOM tells Excel the file is UTF-8
  const csv = '﻿' + rows.map((r) => r.map(cell).join(',')).join('\r\n');

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
