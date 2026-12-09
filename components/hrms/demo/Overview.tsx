'use client';

import type { CSSProperties } from 'react';
import { DEPT_COLOR, PAYROLL, PAY_SPLIT, TREND, TREND_MONTHS, WEEK, type Tab } from './data';
import { Avatar, Donut, Ring, Trend } from './charts';
import { Icon } from './icons';
import type { Demo } from './useDemo';
import { useState } from 'react';

const at = (i: number) => ({ '--i': i }) as CSSProperties;
const FUNNEL = [['Applied', 148], ['Screened', 62], ['Interview', 24], ['Offer', 9], ['Joined', 5]] as const;

export default function Overview({ d }: { d: Demo }) {
  const [range, setRange] = useState<6 | 12>(12);
  const j = d.joinedNow;
  const open = 12 - j;
  const series = TREND.map((v, i) => (i === TREND.length - 1 ? v + j : v)).slice(-range);
  const labels = TREND_MONTHS.slice(-range);
  const kpis: { label: string; value: string; note: string; up: boolean; to: Tab }[] = [
    { label: 'Headcount', value: String(248 + j), note: '+9 this quarter', up: true, to: 'people' },
    { label: 'Joiners', value: String(12 + j), note: 'this month', up: true, to: 'people' },
    { label: 'Exits', value: '4', note: '2 fewer than last month', up: true, to: 'people' },
    { label: 'Open roles', value: String(open), note: '3 older than 30 days', up: false, to: 'hiring' },
    { label: 'Engagement score', value: '78', note: 'Up 4 points on last quarter', up: true, to: 'overview' },
  ];
  const queue = d.approvals.slice(0, 3);
  const pay = PAYROLL.Oct;
  return (
    <>
      <ul className="ha-kpis">
        {kpis.map((k, i) => (
          <li key={k.label} style={at(i)}>
            <button type="button" onClick={() => (k.to === 'overview' ? d.notify('Engagement comes from the quarterly pulse survey') : d.go(k.to))}>
              <span>{k.label}</span>
              <b>{k.value}</b>
              <em data-up={k.up}>{k.note}</em>
            </button>
          </li>
        ))}
      </ul>

      <div className="ha-row">
        <section style={at(5)}>
          <h2>
            Headcount over time
            <span className="seg-ctl" role="group" aria-label="Range">
              {([6, 12] as const).map((r) => (
                <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)}>{r}M</button>
              ))}
            </span>
          </h2>
          <Trend values={series} labels={labels} />
        </section>

        <section style={at(6)}>
          <h2>Open roles by department</h2>
          <ul className="ha-roles">
            {([['Sales', 5], ['Plant', 4], ['Accounts', 3]] as const).map(([n, v]) => (
              <li key={n}>
                <button type="button" onClick={() => d.go('hiring')} aria-label={`${n}: ${v} open roles. Open hiring`}>
                  <span>{n}</span>
                  <i><u style={{ transform: `scaleX(${v / 6})`, background: DEPT_COLOR[n] }} /></i>
                  <small>{v}</small>
                </button>
              </li>
            ))}
          </ul>
          <p className="ha-foot">{open} open, 3 older than 30 days</p>
        </section>

        <section style={at(7)}>
          <h2>
            Pending approvals
            <button type="button" className="ha-link" onClick={() => d.go('approvals')}>View all<Icon name="arrow" size={13} /></button>
          </h2>
          {queue.length ? (
            <ul className="ha-queue">
              {queue.map((a) => (
                <li key={a.id}>
                  <Avatar name={a.who} dept={a.dept} />
                  <span>{a.what}<small>{a.who}, {a.dept}</small></span>
                  <b>{a.age}</b>
                  <button type="button" className="ic-btn ok" aria-label={`Approve ${a.what} for ${a.who}`} onClick={() => d.decide(a, true)}><Icon name="check" size={16} /></button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="ha-empty"><Icon name="check" size={20} />All caught up</p>
          )}
        </section>
      </div>

      <div className="ha-row ha-row-3">
        <section style={at(8)}>
          <h2>Away this week<button type="button" className="ha-link" onClick={() => d.go('attendance')}>Open<Icon name="arrow" size={13} /></button></h2>
          <svg viewBox="0 0 300 150" aria-hidden="true" className="ha-att">
            {[0, 1, 2].map((g) => <line key={g} x1="0" x2="300" y1={20 + g * 45} y2={20 + g * 45} className="gl" />)}
            {WEEK.map(([day, pr, lv, ab], i) => {
              const x = 14 + i * 48;
              const k = 90 / 50;
              return (
                <g key={day}>
                  <rect x={x} y={110 - lv * k} width="26" height={lv * k} rx="6" className="l" />
                  <rect x={x} y={110 - lv * k - ab * k - 2} width="26" height={ab * k} rx="6" className="a" />
                  <text x={x + 13} y="127" textAnchor="middle">{day}</text>
                  <text x={x + 13} y="141" textAnchor="middle" className="pc">{Math.round((pr / 248) * 100)}%</text>
                </g>
              );
            })}
          </svg>
        </section>

        <section style={at(9)}>
          <h2>Hiring pipeline<button type="button" className="ha-link" onClick={() => d.go('hiring')}>Open<Icon name="arrow" size={13} /></button></h2>
          <ul className="ha-funnel">
            {FUNNEL.map(([n, v], i) => (
              <li key={n} style={{ '--w': `${Math.max(100 - i * 17, 30)}%`, '--k': i } as CSSProperties}>
                <span>{n}</span>
                <i><b>{v}</b></i>
              </li>
            ))}
          </ul>
        </section>

        <section style={at(10)}>
          <h2>Payroll cost<button type="button" className="ha-link" onClick={() => d.go('payroll')}>Open<Icon name="arrow" size={13} /></button></h2>
          <div className="ha-pay">
            <Donut parts={PAY_SPLIT.map(([, c], i) => ({ v: pay.split[i], c }))} big={`₹${pay.total} Cr`} small={`${pay.delta} vs budget`} />
            <ul>
              {PAY_SPLIT.map(([n, c], i) => (
                <li key={n}><i style={{ background: c }} />{n}<b>{pay.split[i]}%</b></li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <div className="ha-row ha-row-2">
        <section style={at(11)}>
          <h2>Recent activity<small>Live from your team</small></h2>
          <ul className="ha-feed">
            {d.feed.slice(0, 4).map((f) => (
              <li key={f.id} data-new={f.when === 'Just now'}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[f.icon]} /></svg>
                <span>{f.text}<small>{f.when}</small></span>
              </li>
            ))}
          </ul>
        </section>

        <section style={at(12)}>
          <h2>Review completion<small>This cycle</small></h2>
          <div className="ha-ring">
            <Ring pct={64} label="64%" />
            <p><b>16 of 25</b> probation and performance reviews are done.<small>9 due in the next 10 days</small></p>
          </div>
          <ul className="ha-roles ha-mini">
            {([['Probation', 7, 10], ['Performance', 9, 15]] as const).map(([n, a, t]) => (
              <li key={n}><span>{n}</span><i><u style={{ transform: `scaleX(${a / t})`, background: 'var(--p-glow-2)' }} /></i><small>{a}/{t}</small></li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

const ICONS = {
  join: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c.7-3.5 3.2-5 6.5-5s5.8 1.5 6.5 5M17 8h5M19.5 5.5v5',
  bell: 'M6 16V11a6 6 0 1112 0v5l1.5 2h-15zM10 21h4',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6 6l12 12M18 6L6 18',
  clip: 'M8 4h8v3H8zM6 5.5h-.5A1.5 1.5 0 004 7v12a1.5 1.5 0 001.5 1.5h13A1.5 1.5 0 0020 19V7a1.5 1.5 0 00-1.5-1.5H18M8.5 13l2.5 2.5 4.5-5',
} as Record<string, string>;
