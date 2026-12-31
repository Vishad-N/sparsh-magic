/**
 * Sessions per day with everything to compare it against in one plot: the average, a 7-day trend, users, and pages
 * per session underneath. Plain HTML, SVG and CSS; the switches are checkboxes, so it needs no client script.
 * Averages, totals and the busiest and quietest days use scheduled readings only, as the report totals do.
 */
import type { CSSProperties } from 'react';
import { DataTable } from './charts';
import { figure } from './clarity';

export type SessionDay = { day: string; sessions: number | null; users: number | null; pages: number | null; bots: number | null; byHand: boolean };

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-IN', { ...opts, timeZone: 'UTC' });
const SHORT = fmt({ day: 'numeric', month: 'short' });
const LONG = fmt({ weekday: 'short', day: 'numeric', month: 'short' });
const at = (ymd: string) => new Date(`${ymd}T00:00:00Z`);
const mean = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : null);
/** 1, 2, 2.5 or 5 times a power of ten: an axis top that reads well in quarters */
const niceTop = (n: number) => {
  const unit = 10 ** Math.floor(Math.log10(Math.max(1, n)));
  return [1, 2, 2.5, 4, 5, 10].map((m) => m * unit).find((t) => t >= n)!;
};

/** SVG path through the points, lifting the pen over days with nothing to show */
function path(values: (number | null)[], top: number) {
  let pen = false;
  return values
    .map((v, i) => {
      if (v === null) return ((pen = false), '');
      const cmd = pen ? 'L' : 'M';
      pen = true;
      return `${cmd}${(((i + 0.5) / values.length) * 100).toFixed(2)} ${(100 - (100 * v) / top).toFixed(2)}`;
    })
    .join(' ');
}

export default function SessionsChart({ days }: { days: SessionDay[] }) {
  const counted = (d: SessionDay) => d.sessions !== null && !d.byHand;
  const scheduled = days.filter(counted);
  const values = scheduled.map((d) => d.sessions!);
  const average = mean(values);
  const busiest = values.length > 1 ? scheduled[values.indexOf(Math.max(...values))] : null;
  const quietest = values.length > 1 ? scheduled[values.indexOf(Math.min(...values))] : null;
  // a week against the week before, only when all fourteen days were read: a part week would mislead
  const fortnight = days.slice(-14);
  const change =
    fortnight.length === 14 && fortnight.every(counted)
      ? Math.round((100 * (mean(fortnight.slice(7).map((d) => d.sessions!))! - mean(fortnight.slice(0, 7).map((d) => d.sessions!))!)) / mean(fortnight.slice(0, 7).map((d) => d.sessions!))!)
      : null;

  const trend = days.map((d, i) => {
    const week = days.slice(Math.max(0, i - 6), i + 1).filter(counted);
    return d.sessions !== null && week.length >= 3 ? mean(week.map((w) => w.sessions!)) : null;
  });
  const users = days.map((d) => d.users);
  const top = niceTop(Math.max(1, ...days.map((d) => Math.max(d.sessions ?? 0, d.users ?? 0))));
  const topPages = Math.max(1, ...days.map((d) => d.pages ?? 0));
  const every = Math.ceil(days.length / 6);
  const hasUsers = users.some((u) => u !== null);
  const hasTrend = trend.filter((t) => t !== null).length > 1;
  const hasPages = days.some((d) => d.pages !== null);

  const facts: [string, string, string][] = [
    ['Total sessions', values.length ? figure(values.reduce((a, b) => a + b, 0)) : '–', `${values.length} scheduled ${values.length === 1 ? 'reading' : 'readings'}`],
    ['Daily average', average === null ? '–' : figure(Math.round(average)), 'the dashed line'],
    ['Busiest day', busiest ? figure(busiest.sessions) : '–', busiest ? LONG.format(at(busiest.day)) : 'needs two readings'],
    change === null
      ? ['Quietest day', quietest ? figure(quietest.sessions) : '–', quietest ? LONG.format(at(quietest.day)) : 'needs two readings']
      : ['Last 7 days', `${change > 0 ? '+' : ''}${change}%`, 'against the 7 before'],
  ];

  return (
    <div className={`in-sx${days.length > 45 ? ' is-dense' : ''}`}>
      <dl className="in-sx-facts">
        {facts.map(([name, value, sub]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              {value}
              <small>{sub}</small>
            </dd>
          </div>
        ))}
      </dl>

      <fieldset className="in-sx-keys">
        <legend className="in-sr">Show on the chart</legend>
        <span className="in-sx-key is-bar is-above">At or above average</span>
        <span className="in-sx-key is-bar is-below">Below</span>
        {days.some((d) => d.byHand && d.sessions !== null) && <span className="in-sx-key is-bar is-hand">Read by hand</span>}
        {average !== null && (
          <label className="in-sx-key is-avg">
            <input type="checkbox" className="in-sx-on-avg" defaultChecked />
            Average
          </label>
        )}
        {hasTrend && (
          <label className="in-sx-key is-trend">
            <input type="checkbox" className="in-sx-on-trend" defaultChecked />
            7-day trend
          </label>
        )}
        {hasUsers && (
          <label className="in-sx-key is-users">
            <input type="checkbox" className="in-sx-on-users" defaultChecked />
            Users
          </label>
        )}
      </fieldset>

      <div className="in-sx-plot">
        {[1, 0.75, 0.5, 0.25, 0].map((f) => (
          <span key={f} className="in-sx-grid" style={{ bottom: `${f * 100}%` }} aria-hidden="true">
            <i>{figure(top * f)}</i>
          </span>
        ))}
        <div className="in-sx-area">
          <ul className="in-sx-cols">
            {days.map((d, i) => {
              const gap = average === null || d.sessions === null ? null : Math.round(d.sessions - average);
              const tag = busiest === d ? 'Peak' : quietest === d ? 'Low' : null;
              const lines: [string, string][] =
                d.sessions === null
                  ? [['', 'No reading']]
                  : [
                      ['Sessions', figure(d.sessions)],
                      ...(gap === null ? [] : ([['Against average', gap === 0 ? 'level' : `${gap > 0 ? '+' : '−'}${figure(Math.abs(gap))}`]] as [string, string][])),
                      ['Users', figure(d.users)],
                      ['Pages per session', figure(d.pages)],
                      ['Bot sessions', figure(d.bots)],
                    ];
              const words = `${LONG.format(at(d.day))}: ${lines.map(([k, v]) => `${k} ${v}`.trim()).join(', ')}${d.byHand && d.sessions !== null ? ', read by hand' : ''}`;
              const kind = d.byHand ? 'is-hand' : average !== null && d.sessions !== null && d.sessions < average ? 'is-below' : 'is-above';
              return (
                <li key={d.day} style={{ '--i': i } as CSSProperties} className={i < days.length / 4 ? 'is-first' : i >= (days.length * 3) / 4 ? 'is-last' : undefined} tabIndex={0} aria-label={words}>
                  {d.sessions === null ? (
                    <i className="in-sx-none" />
                  ) : (
                    <i className={`in-sx-bar ${kind}${busiest === d ? ' is-peak' : ''}`} style={{ height: `${(100 * d.sessions) / top}%` }}>
                      {tag && <em>{tag}</em>}
                    </i>
                  )}
                  {d.users !== null && <i className="in-sx-dot" style={{ bottom: `${(100 * d.users) / top}%` }} />}
                  <span className="in-sx-tip" aria-hidden="true">
                    <b>{LONG.format(at(d.day))}</b>
                    {lines.map(([k, v]) => (
                      <span key={k + v}>
                        {k}
                        <strong>{v}</strong>
                      </span>
                    ))}
                    {d.byHand && d.sessions !== null && <small>Read by hand: latest 24 hours, not averaged</small>}
                  </span>
                </li>
              );
            })}
          </ul>
          <svg className="in-sx-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path className="is-trend" d={path(trend, top)} />
            <path className="is-users" d={path(users, top)} />
          </svg>
          {average !== null && (
            <span className="in-sx-avg" style={{ bottom: `${(100 * average) / top}%` }} aria-hidden="true">
              <b>Avg {figure(Math.round(average))}</b>
            </span>
          )}
        </div>
      </div>

      <div className="in-sx-axis" aria-hidden="true">
        {days.map((d, i) => (
          <span key={d.day}>{(days.length - 1 - i) % every === 0 && <i>{SHORT.format(at(d.day))}</i>}</span>
        ))}
      </div>

      {hasPages && (
        <div className="in-sx-pages">
          <p>Pages per session</p>
          <div aria-hidden="true">
            {days.map((d) => (
              <span key={d.day} title={`${SHORT.format(at(d.day))}: ${figure(d.pages)}`}>
                {d.pages !== null && <i className={d.pages === topPages ? 'is-most' : undefined}>{figure(d.pages)}</i>}
              </span>
            ))}
          </div>
        </div>
      )}

      <DataTable
        columns={['Day', 'Sessions', 'Users', 'Pages per session', 'Bot sessions', 'Reading']}
        rows={days.map((d) => [SHORT.format(at(d.day)), figure(d.sessions), figure(d.users), figure(d.pages), figure(d.bots), d.sessions === null ? 'None' : d.byHand ? 'By hand' : 'Scheduled'])}
      />
    </div>
  );
}
