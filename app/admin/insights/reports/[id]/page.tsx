import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import Filters from '@/components/insights/Filters';
import PrintButton from '@/components/insights/PrintButton';
import { Band, oneOfEach, Panel, period, ReportTable, stateMessage, withQuery } from '@/components/insights/ui';
import { isAdmin } from '@/lib/admin-auth';
import { istDateTime, toMs } from '@/lib/insights/clock';
import { buildReport } from '@/lib/insights/data';
import { formatCell } from '@/lib/insights/export';
import { isReportId } from '@/lib/insights/reports';

export const dynamic = 'force-dynamic';

export default async function ReportPage({ params, searchParams }: { params: { id: string }; searchParams: Record<string, string | string[] | undefined> }) {
  if (!isAdmin(headers().get('authorization'))) notFound();
  if (!isReportId(params.id)) notFound();
  const id = params.id;
  const { mirror, report } = await buildReport(id, oneOfEach(searchParams));
  const blocked = stateMessage(mirror.state);

  const key = id === 'clarity' ? 'sessions' : 'leads';
  const figure = id === 'register' ? report.rows.length : report.totals ? formatCell(report.totals.values[key], report.columns.find((c) => c.key === key)!) : '–';
  const exportHref = (format: string) => withQuery('/admin/insights/reports/export', { report: id, format, ...report.filters });

  return (
    <>
      <Band
        title={report.title}
        sub={period(report.from, report.to)}
        figure={blocked ? undefined : String(figure)}
        figureLabel={id === 'clarity' ? 'sessions on scheduled days' : id === 'register' ? 'submissions' : 'sales leads'}
      />
      {blocked ?? (
        <>
          {report.banner.map((line) => (
            <p key={line} className={`in-notice${report.sample ? ' is-sample-banner' : ''}`}>
              <b>{line}</b>
            </p>
          ))}
          <Filters path={`/admin/insights/reports/${id}`} filters={report.filters} data={mirror.data} datesOnly={id === 'clarity'} />
          <div className="in-actions in-exports">
            <a className="in-btn in-btn-solid" href={exportHref('xlsx')} download>
              Download Excel
            </a>
            <a className="in-btn" href={exportHref('csv')} download>
              Download CSV
            </a>
            <PrintButton />
          </div>
          {/* paper has no filter controls, so it states what was chosen */}
          <p className="in-print-only">
            {report.filterSummary.map(([label, value]) => `${label}: ${value}`).join(' · ')}
            {report.dataAsOf && ` · CRM data as of ${istDateTime(toMs(report.dataAsOf)!)} IST`}
          </p>
          {report.notes.map((n) => (
            <p key={n} className="in-reportnote">
              {n}
            </p>
          ))}
          <div className="in-grid">
            {[{ ...report, title: report.heading }, ...report.more].map((table) => (
              <Panel key={table.title} title={table.title}>
                <ReportTable table={table} caption={`${report.title}: ${table.title}`} />
              </Panel>
            ))}
            <Panel title="How these figures are worked out">
              <ul className="in-defs">
                {report.definitions.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </Panel>
          </div>
        </>
      )}
    </>
  );
}
