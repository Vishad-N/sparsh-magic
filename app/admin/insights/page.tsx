import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { Bars, Columns, type BarRow } from '@/components/insights/charts';
import Filters from '@/components/insights/Filters';
import { Band, Empty, oneOfEach, Panel, period, registerHref, stateMessage, withQuery } from '@/components/insights/ui';
import { isAdmin } from '@/lib/admin-auth';
import { istDate, istDayStart, DAY } from '@/lib/insights/clock';
import { previousPeriod, readMirror, weeklyCounts } from '@/lib/insights/data';
import { formatCell } from '@/lib/insights/export';
import { runReport } from '@/lib/insights/reports';
import type { ReportResult } from '@/lib/insights/types';

export const dynamic = 'force-dynamic';

const shortDay = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const short = (ymd: string) => shortDay.format(new Date(`${ymd}T00:00:00Z`));

/** One total or cell, worded exactly as the report words it. */
const words = (report: ReportResult, key: string) => formatCell(report.totals!.values[key], report.columns.find((c) => c.key === key)!);

export default async function Overview({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  if (!isAdmin(headers().get('authorization'))) notFound();
  const { state, data } = await readMirror();
  const blocked = stateMessage(state);
  if (blocked) {
    return (
      <>
        <Band title="Sales overview" />
        {blocked}
      </>
    );
  }

  const now = Date.now();
  const query = oneOfEach(searchParams);
  const run = (id: Parameters<typeof runReport>[0], extra = {}) => runReport(id, data, { ...query, ...extra }, new Date(now));
  const byIndustry = run('industry');
  const { from, to, filters } = byIndustry;
  const count = byIndustry.totals!.values.leads as number;

  const before = previousPeriod(from, to);
  const previous = run('industry', before).totals!.values.leads as number;
  const change = count - previous;
  const days = (istDayStart(to)! - istDayStart(from)!) / DAY + 1;

  const weeksFrom = istDate(istDayStart(to)! - 83 * DAY);
  const weeks = weeklyCounts(run('register', { from: weeksFrom, to, sales: '1' }).rows, from, to);

  const stages = run('pipeline').rows.map((r): BarRow => ({ label: String(r.values.stage), value: r.values.leads as number, href: registerHref(r.drill!) }));
  const industryBars = byIndustry.rows.map((r): BarRow => ({
    label: String(r.values.industry), value: r.values.leads as number, aside: `${r.values.won} won`, href: registerHref(r.drill!),
  }));

  const products = new Map<string, BarRow>();
  for (const r of run('product').rows) {
    const code = r.drill!.product!;
    const row = products.get(code) ?? { label: String(r.values.product), value: 0, href: registerHref({ ...r.drill!, form: filters.form }) };
    row.value! += r.values.leads as number;
    products.set(code, row);
  }
  const productBars = [...products.values()].sort((a, b) => b.value! - a.value!);

  const response = run('response');
  const totals = response.totals!.values;
  const spread: BarRow[] = [
    ['h1', 'Within 1 hour'], ['h4', '1 to 4 hours'], ['h24', '4 to 24 hours'], ['h72', '1 to 3 days'], ['more', 'Over 3 days'],
    ['estimated', 'Contacted, time unknown'], ['notContacted', 'Not contacted'], ['unmeasured', 'Not measured by the plan'],
  ].map(([key, label]) => ({ label, value: totals[key] as number }));

  const sources = run('source').rows;
  const sourceBars = sources.slice(0, 6).map((r): BarRow => {
    const { source, medium, utm } = r.values as Record<string, string>;
    const label = [source, medium, utm].filter((v, i) => i === 0 || v !== 'Not recorded').join(' · ');
    return { label, value: r.values.leads as number, aside: `${r.values.won} won`, href: registerHref(r.drill!) };
  });

  const reportHref = (id: string) => withQuery(`/admin/insights/reports/${id}`, filters);

  return (
    <>
      <Band
        title="Sales overview"
        sub={period(from, to)}
        figure={String(count)}
        figureLabel={
          <>
            sales {count === 1 ? 'lead' : 'leads'}
            <em>
              {previous === 0
                ? `None in the ${days} days before`
                : `${change === 0 ? 'Same as' : `${Math.abs(change)} ${change > 0 ? 'more' : 'fewer'} than`} the ${days} days before (${previous})`}
            </em>
          </>
        }
      />
      <Filters path="/admin/insights" filters={filters} data={data} />

      <div className="in-grid">
        <Panel title="Leads per week, last 12 weeks" span={8} note="Weeks start on Monday. Darker weeks fall in the chosen period.">
          <Columns
            table={['Week from', 'Leads']}
            items={weeks.map((w) => ({
              key: w.start, label: short(w.start), value: w.count, strong: w.inPeriod,
              tip: `${short(w.start)} to ${short(w.end)}: ${w.count} ${w.count === 1 ? 'lead' : 'leads'}`,
            }))}
          />
        </Panel>
        <Panel title="Where they stand now" span={4}>
          <Bars rows={stages} unit="leads" table={['Stage', 'Leads']} />
        </Panel>

        {count === 0 ? (
          <section className="in-panel in-span-12">
            <Empty title="No leads in this period">Widen the dates above, or remove a filter.</Empty>
          </section>
        ) : (
          <>
            <Panel title="Which industries enquire" span={7}>
              <Bars rows={industryBars} unit="leads" table={['Industry', 'Leads']} />
            </Panel>
            <Panel title="What they ask about" span={5}>
              <Bars rows={productBars} unit="leads" table={['Product', 'Leads']} />
            </Panel>
            <Panel
              title="How fast we respond"
              span={5}
              note={
                <>
                  Median <b>{words(response, 'median')}{totals.median === null ? '' : ' hours'}</b>, from {totals.timed} leads.{' '}
                  {totals.due ? (
                    <>
                      <b>{words(response, 'inTime')}</b> of the {totals.due} now due were contacted in time.
                    </>
                  ) : (
                    'No leads due yet.'
                  )}
                </>
              }
            >
              <Bars rows={spread} unit="leads" table={['Time to first contact', 'Leads']} />
            </Panel>
            <Panel title="Where leads come from" span={7} note={sources.length > 6 ? `The largest 6 of ${sources.length} sources.` : undefined}>
              <Bars rows={sourceBars} unit="leads" table={['Source, medium, campaign', 'Leads']} />
            </Panel>
          </>
        )}
      </div>

      <nav className="in-next in-actions" aria-label="Reports">
        {(
          [
            ['response', 'Response time', 'Who answers fastest, and who is still waiting'],
            ['pipeline', 'Pipeline and conversion', 'Stage now, month by month'],
            ['register', 'Lead register', 'Every submission, ready for Excel'],
          ] as const
        ).map(([id, title, text]) => (
          <a key={id} href={reportHref(id)}>
            <b>{title}</b>
            <span>{text}</span>
            <i aria-hidden="true">→</i>
          </a>
        ))}
      </nav>
    </>
  );
}
