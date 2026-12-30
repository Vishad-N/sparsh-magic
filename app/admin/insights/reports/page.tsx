import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { Band, oneOfEach, period, stateMessage, withQuery } from '@/components/insights/ui';
import { isAdmin } from '@/lib/admin-auth';
import { readMirror } from '@/lib/insights/data';
import { REPORTS, runReport } from '@/lib/insights/reports';
import type { ReportId } from '@/lib/insights/types';

export const dynamic = 'force-dynamic';

const ABOUT: Record<ReportId, string> = {
  register: 'Every form and checkout with contact details, one row each.',
  industry: 'Which industries enquire, and which of them are won.',
  product: 'Each product and the form people used to ask about it.',
  source: 'Where visitors came from, and what that traffic is worth.',
  pipeline: 'How far leads have got, and how long they have waited.',
  response: 'Time to first contact for each owner, and every lead behind it.',
  journey: 'Who was followed up as promised, and what was missed.',
  clarity: 'Sessions on the website, one row per day.',
};

export default async function Reports({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  if (!isAdmin(headers().get('authorization'))) notFound();
  const { state, data } = await readMirror();
  const register = runReport('register', data, oneOfEach(searchParams), new Date());
  const range = { from: register.from, to: register.to };

  return (
    <>
      <Band
        title="Reports"
        sub={period(register.from, register.to)}
        figure={state === 'ok' ? String(register.rows.length) : undefined}
        figureLabel="submissions in this period"
      />
      {stateMessage(state)}
      <ul className="in-reports">
        {(Object.keys(REPORTS) as ReportId[]).map((id) => (
          <li key={id}>
            <h2>
              <a href={withQuery(`/admin/insights/reports/${id}`, range)}>{REPORTS[id]}</a>
            </h2>
            <p>{ABOUT[id]}</p>
            <div className="in-actions">
              <a className="in-btn" href={withQuery('/admin/insights/reports/export', { report: id, format: 'xlsx', ...range })} aria-label={`${REPORTS[id]}: download Excel`} download>
                Excel
              </a>
              <a className="in-btn" href={withQuery('/admin/insights/reports/export', { report: id, format: 'csv', ...range })} aria-label={`${REPORTS[id]}: download CSV`} download>
                CSV
              </a>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
