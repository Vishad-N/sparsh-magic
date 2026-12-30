import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { Bars, JourneyTrack, PlanTrack, StackedBars, TrackKey } from '@/components/insights/charts';
import Filters from '@/components/insights/Filters';
import { Band, Empty, oneOfEach, Panel, period, stateMessage, withQuery } from '@/components/insights/ui';
import { isAdmin } from '@/lib/admin-auth';
import { toMs } from '@/lib/insights/clock';
import { actNow, readMirror, tally } from '@/lib/insights/data';
import { formatCell } from '@/lib/insights/export';
import { ISSUE_LABELS, SEED_PLAN } from '@/lib/insights/journey';
import { runReport, STAGE_LABELS } from '@/lib/insights/reports';
import type { Table } from '@/lib/insights/types';

export const dynamic = 'force-dynamic';

const SHOWN = 12;

export default async function JourneyPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  if (!isAdmin(headers().get('authorization'))) notFound();
  const { state, data } = await readMirror();
  const blocked = stateMessage(state);
  if (blocked) {
    return (
      <>
        <Band title="Journey compliance" />
        {blocked}
      </>
    );
  }

  const now = Date.now();
  const report = runReport('journey', data, oneOfEach(searchParams), new Date(now));
  const { from, to, filters } = report;
  const [byOwner, byIndustry, leads] = report.more;
  const totals = report.totals!.values as Record<string, number | null>;
  const percent = report.columns.find((c) => c.key === 'rate')!;

  const defaultPlan =
    data.plans.filter((p) => p.isDefaultPlan).sort((a, b) => (toMs(a.createdAt) ?? Infinity) - (toMs(b.createdAt) ?? Infinity) || a.id.localeCompare(b.id))[0] ?? SEED_PLAN;
  const plan = data.plans.find((p) => p.id === filters.campaign) ?? defaultPlan;
  const planHref = data.crmUrl && plan.id ? `${data.crmUrl.replace(/\/+$/, '')}/object/campaignPlan/${plan.id}` : null;

  const open = actNow(data);
  const owners = new Map(data.members.map((m) => [m.id, m.name]));
  const reasons = tally(leads.rows, 'reason');

  const groups = (table: Table) =>
    table.rows.map((r) => {
      const v = r.values as Record<string, number>;
      return {
        label: String(r.values.group),
        text: v.judged ? formatCell(r.values.rate, percent) : 'Not due yet',
        sub: `${v.followed} of ${v.judged} judged`,
        segments: [
          { label: 'Followed', value: v.followed, tone: 'good' as const },
          { label: 'Not followed', value: v.breached, tone: 'bad' as const },
          { label: 'Failed, not yet due', value: v.failedEarly, tone: 'soft' as const },
          { label: 'In progress', value: v.inProgress, tone: 'wait' as const },
        ],
      };
    });

  return (
    <>
      <Band
        title="Journey compliance"
        sub={`${period(from, to)} · assumed definition`}
        figure={totals.judged ? formatCell(totals.rate, percent) : 'No leads due yet'}
        figureLabel={
          totals.judged ? (
            <>
              compliance rate
              <em>
                {totals.followed} followed of {totals.judged} judged
              </em>
            </>
          ) : (
            <em>A lead is judged once its whole time window has passed.</em>
          )
        }
      >
        <ul className="in-band-counts">
          <li>
            <b>{totals.breached}</b> not followed
          </li>
          <li>
            <b>{totals.failedEarly}</b> failed, not yet due
          </li>
          <li>
            <b>{totals.inProgress}</b> in progress
          </li>
          <li>
            <b>{totals.notMeasured}</b> not measured
          </li>
        </ul>
      </Band>

      <p className="in-notice">
        <b>Assumed definition, not yet confirmed.</b> A lead is &ldquo;Not followed&rdquo; when a deadline in its Campaign Plan was missed. A lead that is still open
        can later change from Followed to Not followed if it goes quiet.{' '}
        {planHref && (
          <a className="in-actions" href={planHref}>
            Edit the plan in the CRM
          </a>
        )}
      </p>

      <Filters path="/admin/insights/journey" filters={filters} data={data} />

      <div className="in-grid">
        <Panel title={`The promise: ${plan.name}`} span={12}>
          <PlanTrack plan={plan} />
        </Panel>

        <Panel
          title={`Act now (${open.length})`}
          span={8}
          note="Open leads that have missed a deadline, whatever their date or the filters above. Longest overdue first. Each line runs from that enquiry to today, on its own scale."
        >
          {open.length ? (
            <>
              <TrackKey />
              <ul className="in-act">
                {open.slice(0, SHOWN).map(({ lead, journey }) => (
                  <li key={lead.id}>
                    <div className="in-act-who">
                      <h3>{data.crmUrl ? <a href={`${data.crmUrl.replace(/\/+$/, '')}/object/websiteLead/${lead.id}`}>{lead.name?.trim() || '(no name)'}</a> : lead.name?.trim() || '(no name)'}</h3>
                      <p>
                        {[lead.business, STAGE_LABELS[lead.stage || 'NEW'], (lead.ownerId && owners.get(lead.ownerId)) || 'Unassigned'].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <div className="in-act-why">
                      {journey.issues.map((i) => (
                        <span key={i} className="in-chip in-chip-bad">
                          <i aria-hidden="true">✕</i>
                          {ISSUE_LABELS[i]}
                        </span>
                      ))}
                    </div>
                    <JourneyTrack journey={journey} plan={data.plans.find((p) => p.id === journey.planId) ?? SEED_PLAN} now={now} />
                  </li>
                ))}
              </ul>
              {open.length > SHOWN && (
                <p className="in-panel-note">
                  {open.length - SHOWN} more are in the CRM view &ldquo;Follow-up needed&rdquo; and in the{' '}
                  <a href={withQuery('/admin/insights/reports/journey', { from: '2000-01-01', to })}>full journey report</a>.
                </p>
              )}
            </>
          ) : (
            <Empty title="Nothing is overdue">Every open lead is within its deadlines.</Empty>
          )}
        </Panel>

        <div className="in-stackcol in-span-4">
          <Panel title="What went wrong" note="Leads in this period with each problem. One lead can have several.">
            {tally(leads.rows, 'issues', true).length ? (
              <Bars rows={tally(leads.rows, 'issues', true).map(([label, value]) => ({ label, value }))} unit="leads" table={['Problem', 'Leads']} />
            ) : (
              <p className="in-panel-note">No missed deadlines in this period.</p>
            )}
          </Panel>
          <Panel title="Not measured, and why">
            {reasons.length ? (
              <Bars rows={reasons.map(([label, value]) => ({ label, value }))} unit="leads" table={['Reason', 'Leads']} />
            ) : (
              <p className="in-panel-note">Every lead in this period is measured.</p>
            )}
          </Panel>
        </div>

        {report.rows.length ? (
          <>
            <Panel title="Compliance by campaign" span={5}>
              <StackedBars head="Campaign" rows={groups(report)} />
            </Panel>
            <Panel title="Compliance by owner" span={7}>
              <StackedBars head="Owner" rows={groups(byOwner)} />
            </Panel>
            <Panel title="Compliance by industry">
              <StackedBars head="Industry" rows={groups(byIndustry)} />
            </Panel>
          </>
        ) : (
          <section className="in-panel in-span-12">
            <Empty title="No leads in this period">Widen the dates above, or remove a filter.</Empty>
          </section>
        )}
      </div>

      <p className="in-actions in-after">
        <a className="in-btn in-btn-solid" href={withQuery('/admin/insights/reports/journey', filters)}>
          Open the lead by lead report
        </a>
      </p>
    </>
  );
}
