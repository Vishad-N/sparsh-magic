/**
 * The marks only the Website behaviour page uses. Same rules as charts.tsx: plain HTML and CSS, words passed with
 * every mark, and sample data is labelled in words. Styles: the Clarity section of app/admin/insights/insights.css.
 */
import type { CSSProperties } from 'react';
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

/** One labelled bar per sign: the share of sessions it happened in. */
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
                <i className="in-grow" style={{ width: `${Math.max(0, Math.min(100, share))}%`, minWidth: share > 0 ? 14 : 0 }} />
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

/** The pages in order: each row is its own bar, filled as far as it compares with the first. */
export function TopPages({ rows }: { rows: { label: string; value: number | null; text?: string }[] }) {
  const top = Math.max(1, ...rows.map((r) => r.value ?? 0));
  return (
    <>
      <ol className="in-rank">
        {rows.map((r, i) => (
          <li key={r.label} style={{ '--i': i } as CSSProperties}>
            <i className="in-rank-fill" style={{ width: `${(100 * (r.value ?? 0)) / top}%` }} aria-hidden="true" />
            <b className="in-rank-no" aria-hidden="true">
              {i + 1}
            </b>
            <span>{r.label}</span>
            <strong>
              {r.text}
              <small>sessions</small>
            </strong>
          </li>
        ))}
      </ol>
      <DataTable columns={['Page', 'Sessions']} rows={rows.map((r) => [r.label, r.text ?? '–'])} />
    </>
  );
}

const weekday = (ymd: string) => (new Date(`${ymd}T00:00:00Z`).getUTCDay() + 6) % 7; // Monday first
const dayWords = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
const wordsFor = (ymd: string) => dayWords.format(new Date(`${ymd}T00:00:00Z`));
/** thirteen weeks: longer periods stay in the table and the downloads */
const MOST_DAYS = 91;

/** The period as a calendar, deeper colour for busier days. Averages and the busiest day use scheduled readings only. */
export function DayCalendar({ days }: { days: { day: string; sessions: number | null; byHand: boolean }[] }) {
  const shown = days.slice(-MOST_DAYS);
  const top = Math.max(1, ...shown.map((d) => d.sessions ?? 0));
  const scheduled = shown.filter((d) => d.sessions !== null && !d.byHand);
  const busiest = scheduled.reduce<(typeof scheduled)[number] | null>((a, d) => (!a || d.sessions! > a.sessions! ? d : a), null);
  const average = scheduled.length ? scheduled.reduce((a, d) => a + d.sessions!, 0) / scheduled.length : null;
  return (
    <div className="in-cal">
      <div>
        <ul className="in-cal-grid">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
            <li key={d} className="in-cal-head" aria-hidden="true">
              {d}
            </li>
          ))}
          {shown.map((d, i) => {
            const level = d.sessions === null ? 0 : Math.max(1, Math.ceil((4 * d.sessions) / top));
            const words = `${wordsFor(d.day)}: ${d.sessions === null ? 'no reading' : `${figure(d.sessions)} sessions${d.byHand ? ', read by hand' : ''}`}`;
            return (
              <li
                key={d.day}
                className={`is-l${level}${d.byHand && d.sessions !== null ? ' is-hand' : ''}${d === busiest ? ' is-top' : ''}`}
                style={{ '--i': i, gridColumnStart: i ? undefined : weekday(d.day) + 1 } as CSSProperties}
                title={words}
              >
                <small aria-hidden="true">{Number(d.day.slice(8))}</small>
                <b aria-hidden="true">{d.sessions === null ? '' : figure(d.sessions)}</b>
                <span className="in-sr">{words}</span>
              </li>
            );
          })}
        </ul>
        <p className="in-cal-key">
          <span>Fewer</span>
          <i className="is-l1" />
          <i className="is-l2" />
          <i className="is-l3" />
          <i className="is-l4" />
          <span>More sessions</span>
          {busiest && (
            <span className="in-cal-none">
              <i className="is-top" />
              Busiest
            </span>
          )}
          <span className="in-cal-none">
            <i className="is-l0" />
            No reading
          </span>
          {shown.some((d) => d.byHand && d.sessions !== null) && (
            <>
              <i className="is-l1 is-hand" />
              <span>Read by hand</span>
            </>
          )}
        </p>
        {days.length > shown.length && <p className="in-cal-key">The last {MOST_DAYS} days are drawn. The table has all of them.</p>}
      </div>
      {busiest && (
        <dl className="in-cal-facts">
          <div>
            <dt>Busiest day</dt>
            <dd>
              {figure(busiest.sessions)}
              <small>{wordsFor(busiest.day)}</small>
            </dd>
          </div>
          <div>
            <dt>Typical day</dt>
            <dd>
              {figure(Math.round(average!))}
              <small>average of {scheduled.length} scheduled readings</small>
            </dd>
          </div>
        </dl>
      )}
    </div>
  );
}
