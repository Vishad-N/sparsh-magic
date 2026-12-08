import type { CSSProperties } from 'react';
import './hero-dashboard.css';

/* Everything here is sample data that shows what the product looks like. */
const NAV = [
  ['Overview', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
  ['Roles', 'M4 8h16v12H4zM9 8V5h6v3'],
  ['Candidates', 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 20c1-4 4-6 8-6s7 2 8 6'],
  ['Interviews', 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4'],
  ['Reports', 'M5 20V11M12 20V4M19 20v-7'],
];

const KPIS = [
  { label: 'Open roles', value: '12', change: '+3 this month', trend: [30, 34, 33, 48, 52, 66, 74] },
  { label: 'Applications', value: '1,284', change: '+18% this month', trend: [20, 38, 30, 52, 48, 70, 86] },
  { label: 'Interview-ready', value: '96', change: '+11 this week', trend: [40, 36, 50, 46, 62, 60, 78] },
  { label: 'Time to fill', value: '21 days', change: '6 days faster', trend: [84, 78, 70, 66, 52, 46, 34] },
];

const FUNNEL = [
  ['Applied', 1284, 1],
  ['Screened', 612, 0.7],
  ['Shortlisted', 214, 0.46],
  ['Interviewed', 96, 0.3],
  ['Offered', 18, 0.16],
] as const;

const FIT = [
  { name: 'Strong fit', share: 28, tone: 'a' },
  { name: 'Fit', share: 41, tone: 'b' },
  { name: 'Needs review', share: 21, tone: 'c' },
  { name: 'Not recommended', share: 10, tone: 'd' },
];

const PEOPLE = [
  ['Priya S.', 'Store manager', 92, 'Strong fit'],
  ['Rahul M.', 'Production lead', 84, 'Strong fit'],
  ['Neha K.', 'Sales executive', 73, 'Fit'],
  ['Arjun T.', 'Accounts officer', 58, 'Needs review'],
] as const;

const TODAY = [
  ['10:00', 'Priya S.', 'Panel interview'],
  ['12:30', 'Rahul M.', 'AI interview report'],
  ['16:00', 'Neha K.', 'Final discussion'],
] as const;

const at = (i: number) => ({ '--i': i }) as CSSProperties;
const spark = (t: number[]) => 'M' + t.map((v, i) => `${i * 16},${36 - v * 0.34}`).join(' L');

export default function HeroDashboard() {
  let offset = 0;
  return (
    <figure className="hd" aria-label="Sample E-Recruiter dashboard">
      <div className="hd-window">
        <aside className="hd-side" aria-hidden="true">
          <b>E-Recruiter</b>
          <ul>
            {NAV.map(([name, d], i) => (
              <li key={name} data-on={i === 0}>
                <svg viewBox="0 0 24 24">
                  <path d={d} />
                </svg>
                {name}
              </li>
            ))}
          </ul>
        </aside>

        <div className="hd-main">
          <div className="hd-top">
            <p>
              <b>Hiring overview</b>
              <span>Sample data</span>
            </p>
            <i aria-hidden="true">Search candidates</i>
          </div>

          <ul className="hd-kpis">
            {KPIS.map((k, i) => (
              <li key={k.label} className="hd-card" style={at(i)}>
                <span>{k.label}</span>
                <b>{k.value}</b>
                <em>{k.change}</em>
                <svg viewBox="-2 0 100 40" aria-hidden="true">
                  <path d={spark(k.trend)} pathLength={1} />
                </svg>
              </li>
            ))}
          </ul>

          <div className="hd-row">
            <section className="hd-card">
              <h2>Hiring funnel</h2>
              <ul className="hd-funnel">
                {FUNNEL.map(([name, n, w], i) => (
                  <li key={name} style={at(i)}>
                    <span>{name}</span>
                    <i>
                      <u style={{ width: `${w * 100}%` }} />
                    </i>
                    <b>{n.toLocaleString('en-IN')}</b>
                  </li>
                ))}
              </ul>
            </section>

            <section className="hd-card">
              <h2>PRO-fit spread</h2>
              <div className="hd-fit">
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  {FIT.map((f) => {
                    const start = offset;
                    offset += f.share;
                    return <circle key={f.name} className={f.tone} cx="50" cy="50" r="40" pathLength={100} strokeDasharray={`${f.share - 1.5} 100`} strokeDashoffset={-start} />;
                  })}
                </svg>
                <ul>
                  {FIT.map((f) => (
                    <li key={f.name}>
                      <i className={f.tone} />
                      {f.name}
                      <b>{f.share}%</b>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>

          <div className="hd-row">
            <section className="hd-card">
              <h2>Top candidates</h2>
              <ul className="hd-people">
                {PEOPLE.map(([name, role, score, verdict], i) => (
                  <li key={name} style={at(i)}>
                    <i aria-hidden="true">{name[0]}</i>
                    <span>
                      <b>{name}</b>
                      <small>{role}</small>
                    </span>
                    <u>
                      <s style={{ width: `${score}%` }} />
                    </u>
                    <strong>{score}</strong>
                    <em data-tone={verdict === 'Needs review' ? 'warn' : 'good'}>{verdict}</em>
                  </li>
                ))}
              </ul>
            </section>

            <section className="hd-card">
              <h2>Today</h2>
              <ul className="hd-today">
                {TODAY.map(([time, name, what]) => (
                  <li key={time}>
                    <time>{time}</time>
                    <span>
                      <b>{name}</b>
                      <small>{what}</small>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
      <figcaption>Illustrative dashboard with made-up figures. Your team makes the final decision.</figcaption>
    </figure>
  );
}
