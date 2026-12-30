import { isAdmin } from '@/lib/admin-auth';
import { buildReport } from '@/lib/insights/data';
import { exportBlocked, exportFileName, toCsv, toXlsx } from '@/lib/insights/export';
import { isReportId } from '@/lib/insights/reports';

export const dynamic = 'force-dynamic';

const TYPES = { csv: 'text/csv; charset=utf-8', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };

export async function GET(req: Request) {
  if (!isAdmin(req.headers.get('authorization'))) return new Response('Password required.', { status: 401 });

  const query = Object.fromEntries(new URL(req.url).searchParams);
  const { report: id = '', format = '' } = query;
  if (!isReportId(id) || (format !== 'csv' && format !== 'xlsx')) return new Response('Unknown report or format.', { status: 400 });

  const { mirror, report } = await buildReport(id, query);
  if (exportBlocked(mirror.state)) {
    const why = mirror.state === 'nosync' ? 'The CRM has not been copied yet.' : 'The figures could not be read from the database.';
    return new Response(why, { status: 503 });
  }

  return new Response(format === 'csv' ? toCsv(report) : new Uint8Array(toXlsx(report)), {
    headers: {
      'Content-Type': TYPES[format],
      'Content-Disposition': `attachment; filename="${exportFileName(report, format)}"`,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
