import type { CSSProperties } from 'react';

/* One sample screen per gain. Shapes and made-up figures only; no client results. */
const at = (i: number) => ({ '--i': i }) as CSSProperties;

const MONTHS = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
const FLOW = [
  [6, 2],
  [9, 3],
  [5, 4],
  [11, 2],
  [8, 5],
  [12, 4],
];
const WEEK = [
  ['Mon', 'p'], ['Tue', 'p'], ['Wed', 'l'], ['Thu', 'p'], ['Fri', 'a'],
] as const;

function Visibility() {
  return (
    <>
      <p className="gv-title">Joiners and exits by month</p>
      <div className="gv-bars" role="img" aria-label="Sample joiners and exits for six months">
        {FLOW.map(([join, exit], i) => (
          <div key={MONTHS[i]} style={at(i)}>
            <span className="gv-col">
              <i className="up" style={{ height: `${join * 7}px` }} />
              <i className="down" style={{ height: `${exit * 7}px` }} />
            </span>
            <small>{MONTHS[i]}</small>
          </div>
        ))}
      </div>
      <p className="gv-legend">
        <span className="up">Joiners</span>
        <span className="down">Exits</span>
      </p>
      <p className="gv-title">This week</p>
      <ul className="gv-week">
        {WEEK.map(([d, s], i) => (
          <li key={d} data-s={s} style={at(i)}>
            <b>{d}</b>
            {s === 'p' ? 'Present' : s === 'l' ? 'On leave' : 'Absent'}
          </li>
        ))}
      </ul>
    </>
  );
}

const VACANCIES = [
  ['Store manager', 34],
  ['Production lead', 21],
  ['Accounts officer', 12],
] as const;

function Operations() {
  return (
    <>
      <p className="gv-title">Vacancy ageing, in days</p>
      <ul className="gv-age">
        {VACANCIES.map(([role, days], i) => (
          <li key={role} style={at(i)}>
            <span>{role}</span>
            <i>
              <u style={{ transform: `scaleX(${days / 40})` }} />
            </i>
            <b>{days}</b>
          </li>
        ))}
      </ul>
      <p className="gv-title">Payroll cost against plan</p>
      <svg className="gv-pay" viewBox="0 24 320 56" aria-hidden="true">
        <path className="plan" d="M0 52H320" />
        <path className="band" d="M0 60C60 54 100 46 160 48S260 38 320 30V76C260 70 200 64 160 62S60 70 0 66Z" />
        <path className="cost" d="M0 63C60 60 100 54 160 55S260 54 320 53" pathLength={1} />
      </svg>
      <p className="gv-legend">
        <span className="cost">Salary cost</span>
        <span className="plan">Plan</span>
      </p>
      <ul className="gv-feed">
        {['Reminder sent: timesheet due', 'Reminder sent: joining forms', 'Workflow started: new joiner'].map((t, i) => (
          <li key={t} style={at(i + 3)}>
            {t}
          </li>
        ))}
      </ul>
    </>
  );
}

const REVIEWS = [
  ['Probation reviews', 78],
  ['Performance reviews', 54],
] as const;
const APPROVALS = [
  ['Leave request', '2h'],
  ['Expense claim', '1d'],
  ['Salary revision', '3d'],
] as const;

function Control() {
  return (
    <>
      <p className="gv-title">Review completion</p>
      <ul className="gv-rings">
        {REVIEWS.map(([name, v], i) => (
          <li key={name} style={at(i)}>
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="24" r="19" className="track" />
              <circle cx="24" cy="24" r="19" className="val" pathLength={100} strokeDasharray={`${v} 100`} />
            </svg>
            <b>{v}%</b>
            <span>{name}</span>
          </li>
        ))}
      </ul>
      <p className="gv-title">Pending approvals and turnaround</p>
      <ul className="gv-queue">
        {APPROVALS.map(([name, t], i) => (
          <li key={name} style={at(i + 2)}>
            <span>{name}</span>
            <b>{t}</b>
          </li>
        ))}
      </ul>
    </>
  );
}

const VIEW: Record<string, () => React.JSX.Element> = { visibility: Visibility, operations: Operations, control: Control };

export default function GainView({ id }: { id: string }) {
  const View = VIEW[id];
  return <div className="gv">{View ? <View /> : null}</div>;
}
