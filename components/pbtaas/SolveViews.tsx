/**
 * One product picture per owner problem. Each plays the change once when its
 * answer is opened. Names and tasks are sample content; no figures are claimed.
 */
import type { CSSProperties, ReactNode } from 'react';

const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

const Card = ({ x, y, w, h, deep }: { x: number; y: number; w: number; h: number; deep?: boolean }) => (
  <rect className={deep ? 'sv-deep' : 'sv-card'} x={x} y={y} width={w} height={h} rx="12" />
);

const Tick = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle className="sv-mint" r="11" />
    <path className="sv-tick" d="M-5 0l4 4 7-8" />
  </g>
);

/** Freedom: decisions are made by department heads; the owner sits above. */
const Freedom = (
  <>
    {[90, 260, 430].map((x, i) => (
      <path key={x} className="sv-link sv-draw" pathLength={1} style={d(i * 120)} d={`M260 72C260 120 ${x} 92 ${x} 140`} />
    ))}
    <g className="sv-pop">
      <Card x={170} y={16} w={180} h={56} deep />
      <text className="sv-on" x="260" y="50" textAnchor="middle">Owner</text>
    </g>
    {['Sales', 'Operations', 'Finance'].map((name, i) => (
      <g key={name} transform={`translate(${15 + i * 170} 140)`}>
        <g className="sv-pop" style={d(250 + i * 140)}>
          <Card x={0} y={0} w={150} h={92} />
          <text className="sv-b" x="16" y="32">{name}</text>
          <text className="sv-s" x="16" y="54">Head decides</text>
          <rect className="sv-track" x="16" y="68" width="118" height="8" rx="4" />
          <rect className="sv-brand sv-grow" style={d(600 + i * 140)} x="16" y="68" width="118" height="8" rx="4" />
        </g>
        <g className="sv-pop" style={d(900 + i * 220)}>
          <Tick x={136} y={4} />
        </g>
      </g>
    ))}
    <g className="sv-pop" style={d(1500)}>
      <text className="sv-s" x="260" y="270" textAnchor="middle">Only exceptions reach you</text>
    </g>
  </>
);

/** Accountability: every task has a name on it and closes itself out. */
const Accountability = (
  <>
    {[
      ['Send revised quote', 'RK'],
      ['Close stock audit', 'AS'],
      ['Collect payment', 'NM'],
      ['Hire shift lead', 'PV'],
    ].map(([task, who], i) => (
      <g key={task} transform={`translate(20 ${12 + i * 68})`}>
        <g className="sv-slide" style={d(i * 130)}>
          <Card x={0} y={0} w={480} h={58} />
          <circle className="sv-tint" cx="32" cy="29" r="17" />
          <text className="sv-s sv-ink" x="32" y="34" textAnchor="middle">{who}</text>
          <text className="sv-b" x="62" y="35">{task}</text>
          <rect className="sv-track" x="290" y="25" width="130" height="8" rx="4" />
          <rect className="sv-brand sv-grow" style={d(500 + i * 260)} x="290" y="25" width="130" height="8" rx="4" />
          <g className="sv-pop" style={d(1400 + i * 260)}>
            <Tick x={448} y={29} />
          </g>
        </g>
      </g>
    ))}
  </>
);

/** Control: the five things the owner watches, on one screen. */
const Control = (
  <>
    {[
      ['Revenue', 'M0 40L28 32 56 36 84 20 112 24 148 4', 0, 0, 252],
      ['Gross profit', 'M0 36L28 38 56 24 84 28 112 14 148 8', 268, 0, 252],
      ['Customers', 'M0 30L28 18 56 24 84 12 112 16 148 6', 0, 140, 164],
      ['Team', 'M0 38L28 30 56 32 84 18 112 20 148 10', 178, 140, 164],
      ['Processes', 'M0 34L28 36 56 22 84 24 112 8 148 12', 356, 140, 164],
    ].map(([name, line, x, y, w], i) => (
      <g key={name as string} transform={`translate(${x} ${(y as number) + 12})`}>
        <g className="sv-pop" style={d(i * 110)}>
          <Card x={0} y={0} w={w as number} h={124} />
          <text className="sv-b" x="16" y="32">{name}</text>
          <g transform={`translate(16 58) scale(${((w as number) - 32) / 148} 1)`}>
            <path className="sv-area" d={`${line}V52H0z`} />
            <path className="sv-line sv-draw" pathLength={1} style={d(350 + i * 130)} d={line as string} />
          </g>
        </g>
      </g>
    ))}
  </>
);

/** Productivity: a written process that any trained person can run. */
const Productivity = (
  <>
    <path className="sv-link" d="M70 82H450" />
    <path className="sv-line sv-draw sv-slow" pathLength={1} d="M70 82H450" />
    {['Order', 'Check', 'Dispatch', 'Confirm'].map((step, i) => (
      <g key={step} transform={`translate(${70 + i * 127} 82)`}>
        <g className="sv-pop" style={d(i * 100)}>
          <circle className="sv-card" r="30" />
          <text className="sv-b" y="6" textAnchor="middle">{i + 1}</text>
          <text className="sv-s" y="58" textAnchor="middle">{step}</text>
        </g>
        <g className="sv-pop" style={d(500 + i * 450)}>
          <circle className="sv-mint" r="30" />
          <path className="sv-tick sv-big" d="M-11 0l8 8 15-17" />
        </g>
      </g>
    ))}
    <g className="sv-pop" style={d(1800)}>
      <Card x={60} y={180} w={400} h={90} deep />
      <text className="sv-on" x="260" y="217" textAnchor="middle">Written once, as an SOP</text>
      <text className="sv-on sv-dim" x="260" y="245" textAnchor="middle">Runs the same, whoever is on shift</text>
    </g>
  </>
);

/** Growth: people step up level by level as the business grows. */
const Growth = (
  <>
    {['Learn', 'Own', 'Lead', 'Build leaders'].map((level, i) => {
      const h = 60 + i * 40;
      return (
        <g key={level} transform={`translate(${12 + i * 128} 0)`}>
          <rect className="sv-step sv-rise" style={{ ...d(i * 160), opacity: 0.4 + i * 0.2 }} x="0" y={240 - h} width="112" height={h} rx="12" />
          <g className="sv-pop" style={d(450 + i * 220)}>
            <circle className="sv-deep" cx="56" cy={240 - h - 40} r="12" />
            <path className="sv-deep" d={`M34 ${240 - h - 6}c0-30 44-30 44 0z`} />
          </g>
          <text className="sv-s sv-ink" x="56" y="266" textAnchor="middle">{level}</text>
        </g>
      );
    })}
  </>
);

const VIEWS: Record<string, [string, ReactNode]> = {
  freedom: ['Department heads decide on their own and only exceptions reach the owner.', Freedom],
  accountability: ['Each task has a named person and is tracked until it is closed.', Accountability],
  control: ['Revenue, profit, customers, team and processes are visible on one screen.', Control],
  productivity: ['A written process of four steps that runs the same whoever is on shift.', Productivity],
  growth: ['People step up from learning to owning, leading and building other leaders.', Growth],
};

export default function SolveView({ id }: { id: string }) {
  const [label, art] = VIEWS[id];
  return (
    <svg className="sv" viewBox="0 0 520 280" role="img" aria-label={label}>
      {art}
    </svg>
  );
}
