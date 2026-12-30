/**
 * The marks only the Website behaviour page uses. Same rules as charts.tsx: plain HTML and CSS, words passed with
 * every mark, and `is-sample` hatches it. Styles: the Clarity section of app/admin/insights/insights.css.
 */
import type { ClarityMetric } from '@/lib/insights/clarity-parse';
import { DataTable } from './charts';

const num = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 });
export const figure = (n: number | null | undefined) => (n === null || n === undefined ? '–' : num.format(n));
const percent = (share: number) => (share > 0 && share < 0.01 ? 'under 1%' : `${Math.round(share * 100)}%`);

export const SampleTag = () => <span className="in-sample-tag">Sample</span>;

/** A metric Clarity sent with field names this page does not know yet: shown as it came, never as 0. */
export function Unrecognised({ metric }: { metric: ClarityMetric }) {
  return (
    <div className="in-unknown">
      <p>
        <b>{metric.name}</b>: received, format not recognised.
      </p>
      <ul>
        {metric.rows.slice(0, 10).map((row, i) => (
          <li key={i}>{row.raw.map(([k, v]) => `${k}: ${v}`).join(' · ')}</li>
        ))}
      </ul>
      {metric.rows.length > 10 && <p>The first 10 of {metric.rows.length} rows.</p>}
    </div>
  );
}

const shapeOf = (name: string) => (/mobile|phone/i.test(name) ? 'phone' : /tablet/i.test(name) ? 'tablet' : /pc|desktop|computer/i.test(name) ? 'laptop' : 'other');

/** Each device drawn as its own outline, filled from the bottom to its share of the day's sessions. */
export function Devices({ rows, sample }: { rows: { label: string; sessions: number }[]; sample: boolean }) {
  const all = rows.reduce((a, r) => a + r.sessions, 0);
  return (
    <>
      <ul className={`in-devices${sample ? ' is-sample' : ''}`}>
        {rows.slice(0, 4).map((r) => {
          const share = all ? r.sessions / all : 0;
          const words = `${r.label}: ${percent(share)} of sessions, ${figure(r.sessions)}`;
          return (
            <li key={r.label} className="in-device" tabIndex={0} role="img" aria-label={words}>
              <span className={`in-device-shape is-${shapeOf(r.label)}`} aria-hidden="true">
                <i className="in-grow-up" style={{ height: `${share * 100}%` }} />
              </span>
              <b aria-hidden="true">{percent(share)}</b>
              <span aria-hidden="true">{r.label}</span>
              <small aria-hidden="true">{figure(r.sessions)} {r.sessions === 1 ? 'session' : 'sessions'}</small>
            </li>
          );
        })}
      </ul>
      <DataTable columns={['Device', 'Sessions']} rows={rows.map((r) => [r.label, r.sessions])} />
    </>
  );
}

const SIGNS = [
  ['deadClick', 'Dead clicks', 'Clicked something that did nothing'],
  ['rageClick', 'Rage clicks', 'Clicked the same spot again and again'],
  ['errorClick', 'Error clicks', 'A click that was followed by an error'],
  ['quickbackClick', 'Quick backs', 'Opened a page and came straight back'],
  ['scriptError', 'Script errors', 'The page’s own code failed'],
] as const;

/** One labelled strip per sign: each of the 50 ticks is 2 sessions in every 100. */
export function Frustration({ metrics, sample }: { metrics: ClarityMetric[]; sample: boolean }) {
  return (
    <ul className={`in-signs${sample ? ' is-sample' : ''}`}>
      {SIGNS.map(([key, name, meaning]) => {
        const metric = metrics.find((m) => m.key === key);
        const values = metric?.rows[0]?.values;
        const share = values?.sessionsPercent;
        return (
          <li key={key}>
            <div className="in-sign-head">
              <span>
                <b>{name}</b>
                <small>{meaning}</small>
              </span>
              <span className="in-sign-value">
                <b>{share === undefined ? '–' : `${figure(share)}%`}</b>
                <small>{share === undefined ? 'of sessions not read' : 'of sessions'}</small>
                {values?.events !== undefined && <small>{figure(values.events)} times</small>}
              </span>
            </div>
            {/* no track at all when unread: an empty one would look like 0 */}
            {share !== undefined && (
              <span className="in-ticks" aria-hidden="true">
                <i className="in-grow" style={{ width: `${Math.max(0, Math.min(100, share))}%` }} />
              </span>
            )}
            {metric?.state === 'unrecognised' ? <Unrecognised metric={metric} /> : !values && <p className="in-sign-none">Clarity sent nothing for this day.</p>}
          </li>
        );
      })}
    </ul>
  );
}

const clock = (seconds: number) => (seconds < 60 ? `${Math.round(seconds)} s` : `${Math.floor(seconds / 60)} min ${Math.round(seconds % 60)} s`);

/** The whole time a session lasted, with the part the visitor was actively using drawn solid. */
export function Engagement({ active, total, sample }: { active?: number; total?: number; sample: boolean }) {
  const words = `${active === undefined ? 'Active time not read' : `${clock(active)} active`}, ${total === undefined ? 'total not read' : `${clock(total)} in all`}`;
  return (
    <div className={`in-time${sample ? ' is-sample' : ''}`} role="img" aria-label={words}>
      <p className="in-time-big" aria-hidden="true">
        <b>{active === undefined ? '–' : clock(active)}</b>
        <span>active</span>
      </p>
      <span className="in-time-bar" aria-hidden="true">
        {active !== undefined && total !== undefined && total > 0 && <i className="in-grow" style={{ width: `${Math.min(100, (100 * active) / total)}%` }} />}
      </span>
      <p aria-hidden="true">{total === undefined ? 'Total time not read' : `of ${clock(total)} on the site in all`}</p>
    </div>
  );
}
