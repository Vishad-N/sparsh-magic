import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { Bars, Gauge, type BarRow } from '@/components/insights/charts';
import { DayCalendar, Devices, Engagement, figure, Frustration, SampleTag, TopPages, Unrecognised } from '@/components/insights/clarity';
import Alive from '@/components/insights/Alive';
import Filters from '@/components/insights/Filters';
import SessionsChart from '@/components/insights/SessionsChart';
import { Band, Empty, oneOfEach, Panel, period, ReportTable, stateMessage, withQuery } from '@/components/insights/ui';
import { isAdmin, isEmbedKey } from '@/lib/admin-auth';
import { clarityId } from '@/lib/clarity';
import { parseClarity, splitRows } from '@/lib/insights/clarity-parse';
import { SAMPLE_BANNER } from '@/lib/insights/clarity-sample';
import { istDateTime, toMs } from '@/lib/insights/clock';
import { readClarity, readClarityStatus } from '@/lib/insights/data';
import { runReport } from '@/lib/insights/reports';
import { getDb } from '@/lib/payments/db';

export const dynamic = 'force-dynamic';

const DAY_SHORT = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const short = (ymd: string) => DAY_SHORT.format(new Date(`${ymd}T00:00:00Z`));

/**
 * Also shown inside the CRM's frame with `?embed=1&key=…` and no password, so this page reads Clarity's figures
 * only. Nothing about leads may be added here.
 */
export default async function ClarityPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const query = oneOfEach(searchParams);
  const framed = query.embed === '1';
  const byKey = framed && isEmbedKey(query.key);
  if (!byKey && !isAdmin(headers().get('authorization'))) notFound();

  const now = Date.now();
  const [{ snapshots, days, sample, failed }, status] = await Promise.all([readClarity(now), readClarityStatus()]);
  // the framed view is always the last 30 days
  const report = runReport('clarity', { leads: [], members: [], plans: [], industries: [], clarity: days, claritySample: sample }, framed ? {} : query, new Date(now));
  const { from, to } = report;

  const embedNote = byKey && <p className="in-embed">Read-only view inside the CRM. Open the full page from the CRM sidebar.</p>;
  const failure = status?.error && (
    <p className="in-notice is-amber" role="status">
      <b>The last reading from Clarity failed.</b> {framed ? 'Open the full page to see why.' : status.error}
    </p>
  );
  const filters = !framed && <Filters path="/admin/insights/clarity" filters={report.filters} data={{ leads: [], members: [], plans: [], industries: [] }} datesOnly />;

  if (!days.length) {
    return (
      <>
        {embedNote}
        <Band title="Website behaviour" sub="From Microsoft Clarity" />
        {failure}
        <section className="in-panel">
          {failed ? (
            stateMessage('failed')
          ) : getDb() ? (
            <Empty title="First figures arrive tomorrow morning">Clarity is read once a day, at 05:35 India time, and each reading covers the day before.</Empty>
          ) : (
            <Empty title="No database is connected">Set DATABASE_URL, run npm run db:setup, then restart the site.</Empty>
          )}
        </section>
      </>
    );
  }

  const inPeriod = snapshots.filter((s) => s.day >= from && s.day <= to);
  const latest = [...inPeriod].reverse().find((s) => s.dimensions.ALL);
  const latestDay = latest && days.find((d) => d.day === latest.day);
  const totals = report.totals!.values;
  const read = report.rows.filter((r) => r.values.sessions !== null);
  // the chart starts at the first reading, so the days before the token was added are not drawn as missing
  const first = report.rows.findIndex((r) => r.values.sessions !== null);
  // at least two weeks of slots, so one reading does not fill the whole chart
  const chartDays = first < 0 ? [] : report.rows.slice(Math.max(0, Math.min(first, report.rows.length - 14)));
  const scheduledRead = days.filter((d) => d.onSchedule && d.day >= from && d.day <= to && d.sessions !== null).length;

  const metrics = parseClarity(latest?.dimensions.ALL);
  const valuesOf = (key: string) => metrics.find((m) => m.key === key)?.rows[0]?.values;
  const scroll = valuesOf('scrollDepth')?.scrollDepth ?? null;
  const time = valuesOf('engagementTime');

  const split = (dimension: string) => {
    const raw = latest?.dimensions[dimension];
    return { raw, rows: raw === undefined ? null : splitRows(raw), late: Boolean(latest?.late?.includes(dimension)) };
  };
  /** what to show in place of a breakdown that cannot be drawn */
  const without = ({ raw, rows }: ReturnType<typeof split>) => {
    if (rows?.length) return null;
    if (raw === undefined) return <p className="in-panel-note">Not read for this day.</p>;
    if (rows) return <p className="in-panel-note">Clarity reported none for this day.</p>;
    const traffic = parseClarity(raw).find((m) => m.key === 'traffic');
    return traffic ? <Unrecognised metric={traffic} /> : <p className="in-panel-note">Received, format not recognised.</p>;
  };
  const bars = (rows: { label: string; sessions: number }[]): BarRow[] =>
    rows.slice(0, 8).map((r) => ({ label: r.label.replace(/^https?:\/\/[^/]+(?=\/)/, '') || 'No source recorded', value: r.sessions, text: figure(r.sessions) }));
  const largest = (rows: unknown[]) => (rows.length > 8 ? `The largest 8 of ${rows.length}. ` : '');
  const lateNote = (late: boolean) => (late ? 'Read later than the day’s total, so it covers a slightly different 24 hours.' : '');

  const [device, source, pages] = [split('Device'), split('Source'), split('URL')];
  const tag = sample ? <SampleTag /> : undefined;
  const unknown = metrics.filter((m) => m.key === null);
  const when = latest && `${short(latest.day)}${latest.onSchedule ? '' : ' (latest 24 hours, read by hand)'}`;

  // the period total counts scheduled readings only; until there is one, the latest day leads
  const hasTotal = totals.sessions !== null;
  const headline = [
    ['Users', figure(latestDay?.users)],
    ['Pages per session', figure(latestDay?.pagesPerSession)],
    ['Bot sessions', figure(latestDay?.botSessions)],
  ];

  return (
    <div className={`in-cw${framed ? ' is-framed' : ''}`}>
      <Alive />
      {embedNote}
      <Band
        title="Website behaviour"
        sub={`${period(from, to)} · from Microsoft Clarity`}
        figure={figure((hasTotal ? totals.sessions : latestDay?.sessions) as number | null | undefined)}
        figureLabel={
          <>
            {hasTotal ? 'sessions in this period' : 'sessions on the latest day'}
            <em>{hasTotal ? `${scheduledRead} of ${report.rows.length} days read on schedule` : when}</em>
          </>
        }
      >
        {latest && (
          <>
            <dl className="in-hero-stats">
              {headline.map(([name, value]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p className="in-hero-when">
              {hasTotal ? `These three are for ${when}.` : 'A period total appears after the first scheduled reading.'}
              {!sample && ` Read ${istDateTime(toMs(latest.fetchedAt)!)} IST.`}
            </p>
          </>
        )}
      </Band>
      {sample && (
        <p className="in-notice is-sample-banner">
          <b>{SAMPLE_BANNER}</b> They are invented to show the layout. Real figures appear once a Clarity token is set.
        </p>
      )}
      {failure}
      {filters}

      {!latest ? (
        <section className="in-panel">
          <Empty title="No readings in this period">Widen the dates above.</Empty>
        </section>
      ) : (
        <div className="in-grid">
          <Panel title="Sessions per day" more={tag} note="Point at a day, or tab to it, for all its figures. Averages and the trend use scheduled readings only. Days are UTC.">
            <SessionsChart
              days={chartDays.map((r) => ({
                day: r.values.day as string,
                sessions: r.values.sessions as number | null,
                users: r.values.users as number | null,
                pages: r.values.pages as number | null,
                bots: r.values.bots as number | null,
                byHand: String(r.values.schedule).startsWith('No'),
              }))}
            />
          </Panel>

          <Panel title="What people browse on" span={5} more={tag} note={lateNote(device.late) || undefined}>
            {without(device) ?? <Devices rows={device.rows!} sample={sample} />}
          </Panel>
          <Panel title="Where visits come from" span={7} more={tag} note={source.rows?.length ? `${largest(source.rows)}${lateNote(source.late)}` || undefined : undefined}>
            {without(source) ?? <Bars rows={bars(source.rows!)} unit="sessions" sample={sample} table={['Source', 'Sessions']} />}
          </Panel>

          <Panel title="Signs of frustration" span={7} more={tag} note="A full bar would be every session. Watch the recordings in Clarity to see why.">
            <Frustration metrics={metrics} sample={sample} />
          </Panel>
          <div className="in-stackcol in-span-5">
            <Panel title="How far people scroll" more={tag}>
              <div className="in-depth">
                <Gauge percent={scroll} label="of a page is seen, on average" sample={sample} />
              </div>
              {metrics.filter((m) => m.key === 'scrollDepth' && m.state === 'unrecognised').map((m) => <Unrecognised key={m.name} metric={m} />)}
            </Panel>
            <Panel title="Time on the site" more={tag} note="Per session, as Clarity reports it.">
              <Engagement active={time?.activeSeconds} total={time?.totalSeconds} sample={sample} />
              {metrics.filter((m) => m.key === 'engagementTime' && m.state === 'unrecognised').map((m) => <Unrecognised key={m.name} metric={m} />)}
            </Panel>
          </div>

          <Panel title="Most visited pages" more={tag} note={pages.rows?.length ? `${largest(pages.rows)}${lateNote(pages.late)}` || undefined : undefined}>
            {without(pages) ?? <TopPages rows={bars(pages.rows!)} />}
          </Panel>

          {!framed && (
            <Panel title="Day by day" more={tag} note={`${read.length} of ${report.rows.length} days in this period have a reading.`}>
              <DayCalendar
                days={report.rows.map((r) => ({
                  day: r.values.day as string,
                  sessions: r.values.sessions as number | null,
                  byHand: String(r.values.schedule).startsWith('No'),
                }))}
              />
              <details className="in-data">
                <summary>Show every day</summary>
                <ReportTable table={report} caption="Website behaviour, day by day" />
              </details>
              {unknown.length > 0 && (
                <details className="in-data">
                  <summary>Other things Clarity sent ({unknown.length})</summary>
                  {unknown.map((m) => (
                    <Unrecognised key={m.name} metric={m} />
                  ))}
                </details>
              )}
              <div className="in-actions in-exports">
                <a className="in-btn" href={withQuery('/admin/insights/reports/export', { report: 'clarity', format: 'xlsx', from, to })} download>
                  Download Excel
                </a>
                <a className="in-btn" href={withQuery('/admin/insights/reports/export', { report: 'clarity', format: 'csv', from, to })} download>
                  Download CSV
                </a>
              </div>
            </Panel>
          )}
        </div>
      )}

      <aside className="in-onward">
        <p>
          <b>Session recordings are in Clarity.</b>
          <span>Heatmaps have their own page here, drawn from the files you download from Clarity.</span>
        </p>
        <a className="in-btn" href={byKey ? `/admin/insights/heatmaps?embed=1&key=${encodeURIComponent(query.key!)}` : '/admin/insights/heatmaps'}>
          View heatmaps
        </a>
        <a className="in-btn" href={clarityId ? `https://clarity.microsoft.com/projects/view/${clarityId}/dashboard` : 'https://clarity.microsoft.com/projects'} target="_blank" rel="noreferrer">
          Open Clarity ↗
        </a>
      </aside>
    </div>
  );
}
