import type { CSSProperties, ReactNode } from 'react';
import type { ToolId } from '@/lib/group';
import VizStage from './VizStage';
import '@/styles/group-viz.css';

/** Stagger delay in ms, read by the entrance classes (a-draw, a-pop, a-grow). */
const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

const Person = ({ x, y, className = '', style }: { x: number; y: number; className?: string; style?: CSSProperties }) => (
  <g className={className} style={style}>
    <g transform={`translate(${x} ${y})`}>
      <circle cy="-5" r="5" />
      <path d="M-9.5 11c0-6 4.2-9.5 9.5-9.5S9.5 5 9.5 11Z" />
    </g>
  </g>
);

/** One drawing per habit, in the order of `secrets`. */
const habits: { label: string; art: ReactNode }[] = [
  {
    label: 'Visionary companies earned more than their rivals',
    art: (
      <svg viewBox="0 0 220 144">
        <defs>
          <linearGradient id="vz-area" x2="0" y2="1">
            <stop offset="0" className="s-on" stopOpacity=".26" />
            <stop offset="1" className="s-on" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="grid" d="M16 34H204M16 66H204M16 98H204M16 126H204" />
        <path className="a-pop" style={d(500)} fill="url(#vz-area)" d="M16 116C66 112 102 96 136 72S180 38 198 30V126H16Z" />
        <path className="rest" d="M16 118C76 115 140 104 198 88" />
        <path className="lead a-draw" pathLength={1} d="M16 116C66 112 102 96 136 72S180 38 198 30" />
        <g className="a-pop" style={d(950)}>
          <circle className="halo" cx="198" cy="30" r="13" />
          <circle className="dot" cx="198" cy="30" r="5.5" />
        </g>
        <g className="a-pop" style={d(1050)}>
          <rect className="chip-on" x="16" y="12" width="84" height="25" rx="12.5" />
          <text className="t-inv" x="58" y="28.5" textAnchor="middle">Values-led</text>
        </g>
        <text className="t-mut" x="202" y="122" textAnchor="end">Rivals</text>
      </svg>
    ),
  },
  {
    label: 'First the right people, then the right seats, then strategy',
    art: (
      <svg viewBox="0 0 220 144">
        <path className="rail" d="M38 30V114" />
        <path className="lead a-draw" pathLength={1} d="M38 30V114" />
        {['People', 'Seats', 'Strategy'].map((t, i) => (
          <g key={t} className="a-pop" style={d(i * 280)}>
            <g className="nudge">
              <rect className="tile" x="64" y={10 + i * 42} width="142" height="40" rx="12" />
              <text className="t-ink" x="80" y={35 + i * 42}>{t}</text>
              <circle className={i === 2 ? 'node-end' : 'node'} cx="38" cy={30 + i * 42} r="17" />
              <g className="ico" transform={`translate(${26} ${18 + i * 42})`}>
                {i === 0 && <path d="M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 21c0-4.2 3.3-6.5 7.5-6.5s7.500 2.300 7.500 6.5" />}
                {i === 1 && <path d="M7 3v10h10V3M5 13h14M7 13v8M17 13v8M7 8h10" />}
                {i === 2 && <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 12h.01" />}
              </g>
            </g>
          </g>
        ))}
      </svg>
    ),
  },
  {
    label: 'One interview for skill and a separate one for culture fit',
    art: (
      <svg viewBox="0 0 220 144">
        {[
          { t: 'Skill', y: 14, on: false },
          { t: 'Culture fit', y: 78, on: true },
        ].map((c, i) => (
          <g key={c.t} className="a-pop" style={d(i * 420)}>
            <g className={i ? 'nudge' : ''}>
              <rect className={c.on ? 'tile tile-on' : 'tile'} x="12" y={c.y} width="196" height="52" rx="15" />
              <circle className={c.on ? 'node' : 'node-off'} cx="43" cy={c.y + 26} r="18" />
              <g className={c.on ? 'ico' : 'ico ico-mut'} transform={`translate(31 ${c.y + 14})`}>
                {c.on ? (
                  <path d="M12 20s-7.5-4.400-7.500-10A4 4 0 0 1 12 7.600 4 4 0 0 1 19.5 10c0 5.600-7.500 10-7.500 10Z" />
                ) : (
                  <path d="M14.5 6.500a4.500 4.500 0 0 0-6 5.600L3.500 17a2.100 2.100 0 0 0 3 3l5-5a4.500 4.500 0 0 0 5.600-6l-2.800 2.800-2.600-.6-.6-2.600 2.800-2.800Z" />
                )}
              </g>
              <text className={c.on ? 't-on' : 't-ink'} x="72" y={c.y + 31}>{c.t}</text>
              <path className="tick a-draw" style={d(i * 420 + 450)} pathLength={1} d={`M178 ${c.y + 26}l6 6 12-13`} />
            </g>
          </g>
        ))}
      </svg>
    ),
  },
  {
    label: 'Almost all senior roles are filled from within',
    art: (
      <svg viewBox="0 0 220 144">
        {Array.from({ length: 15 }, (_, i) => {
          const x = 38 + (i % 5) * 36;
          const y = 26 + Math.floor(i / 5) * 39;
          return i < 14 ? (
            <Person key={i} x={x} y={y} className="who a-pop" style={d(i * 55)} />
          ) : (
            <Person key={i} x={x} y={y} className="who-out a-pop" style={d(900)} />
          );
        })}
        <text className="t-on" x="110" y="139" textAnchor="middle">Filled from within</text>
      </svg>
    ),
  },
  {
    label: 'Benefits introduced by companies decades before the law required them',
    art: (
      <svg viewBox="0 0 220 144">
        {[
          ['8-hour day', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2'],
          ['Provident fund', 'M12 3l7 3v5c0 5-3 8.500-7 10-4-1.500-7-5-7-10V6l7-3ZM9 12l2 2 4-4'],
          ['Paid leave', 'M5 5h14v15H5ZM5 10h14M9 3v4M15 3v4'],
        ].map(([t, path], i) => (
          <g key={t} className="a-pop" style={d(i * 180)}>
            <rect className="tile" x="12" y={4 + i * 33} width="196" height="28" rx="9" />
            <g className="ico ico-on" transform={`translate(21 ${8 + i * 33}) scale(.83)`}>
              <path d={path} />
            </g>
            <text className="t-ink t-sm" x="50" y={23 + i * 33}>{t}</text>
          </g>
        ))}
        <path className="rest" d="M20 116H200" />
        <path className="lead a-draw" style={d(600)} pathLength={1} d="M20 116H200" />
        <circle className="dot" cx="20" cy="116" r="6" />
        <g className="a-pop" style={d(1450)}>
          <circle className="end" cx="200" cy="116" r="7" />
        </g>
        <text className="t-on t-sm" x="14" y="139">Introduced</text>
        <text className="t-mut t-sm" x="206" y="139" textAnchor="end">The law</text>
        <text className="t-mut t-xs" x="110" y="108" textAnchor="middle">decades</text>
      </svg>
    ),
  },
];

export function HabitViz({ index }: { index: number }) {
  const h = habits[index];
  if (!h) return null;
  return (
    <VizStage className="vz vz-habit" label={h.label}>
      {h.art}
    </VizStage>
  );
}

const icon = (path: string) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={path} />
  </svg>
);

const tools: Record<ToolId, { label: string; art: ReactNode }> = {
  recruiter: {
    label: 'Time to hire: 35 to 45 days the usual way, 4 to 5 hours with E-Recruiter',
    art: (
      <>
        <p className="vz-title">Time to hire</p>
        <div className="vz-versus">
          <div className="vz-side">
            <svg viewBox="0 0 160 132">
              <rect className="tile" x="8" y="12" width="144" height="112" rx="16" />
              <path className="ring-hole" d="M48 4v18M112 4v18" />
              {Array.from({ length: 45 }, (_, i) => (
                <rect key={i} className={i < 35 ? 'day a-pop' : 'day day-soft a-pop'} style={d(i * 16)} x={23 + (i % 9) * 13} y={42 + Math.floor(i / 9) * 14.5} width="10" height="10" rx="3" />
              ))}
            </svg>
            <b>35–45 days</b>
            <span>The usual way</span>
          </div>
          <div className="vz-side vz-on">
            <svg viewBox="0 0 160 132">
              <circle className="tile" cx="80" cy="66" r="61" />
              {Array.from({ length: 12 }, (_, i) => (
                <path key={i} className="hour" d="M80 13v7" transform={`rotate(${i * 30} 80 66)`} />
              ))}
              <circle className="track" cx="80" cy="66" r="42" />
              <circle className="arc a-draw-arc" style={d(500)} cx="80" cy="66" r="42" pathLength={12} transform="rotate(-90 80 66)" />
              <g className="hand">
                <path className="hand-line" d="M80 66V31" />
              </g>
              <circle className="dot" cx="80" cy="66" r="6" />
            </svg>
            <b>4–5 hours</b>
            <span>With E-Recruiter</span>
          </div>
        </div>
        <ol className="vz-flow">
          {[
            ['Source', 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4'],
            ['Shortlist', 'M10 6h10M10 12h10M10 18h10M4 6h.01M4 12h.01M4 18h.01'],
            ['Interview', 'M4 5h16v11H9l-5 4V5Z'],
            ['Select', 'M10 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM3 21c0-4 3-6 7-6M15 17l2 2 4-4'],
            ['Offer', 'M4 6h16v12H4ZM4 7l8 6 8-6'],
          ].map(([s, p], i) => (
            <li key={s} className="a-pop" style={d(700 + i * 130)}>
              <i>{icon(p)}</i>
              {s}
            </li>
          ))}
        </ol>
      </>
    ),
  },
  chro: {
    label: 'A senior HR head at about 2.5 lakh rupees a month adds up to 30 lakh rupees over twelve months',
    art: (
      <>
        <p className="vz-title">A senior HR head, at about ₹2.5 lakh a month</p>
        <svg className="vz-chart" viewBox="0 0 400 230">
          <path className="grid" d="M8 56H392M8 108H392M8 160H392" />
          {['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'].map((m, i) => {
            const h = ((i + 1) / 12) * 156;
            return (
              <g key={m}>
                <rect className={i === 11 ? 'col col-on a-grow' : 'col a-grow'} style={d(i * 70)} x={11 + i * 32} y={204 - h} width="26" height={h} rx="7" />
                <text className="t-mut t-axis" x={24 + i * 32} y="224" textAnchor="middle">{m}</text>
              </g>
            );
          })}
          <g className="a-pop" style={d(1050)}>
            <rect className="chip-on" x="232" y="2" width="160" height="38" rx="19" />
            <text className="t-inv t-big" x="312" y="28" textAnchor="middle">₹30 lakh</text>
          </g>
          <text className="t-on t-axis" x="10" y="180">₹2.5L</text>
        </svg>
      </>
    ),
  },
  pbtaas: {
    label: 'Every department is measured on revenue contribution, customer satisfaction, team engagement and process adherence',
    art: (
      <>
        <p className="vz-title">What every department is measured on</p>
        <div className="vz-four">
          {[
            ['Revenue contribution', 'M7 4h11M7 9h11M7 4c8 0 8 10 0 10l8 7'],
            ['Customer satisfaction', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8 14c2 3 6 3 8 0M9 9h.01M15 9h.01'],
            ['Team engagement', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 7M18 15c3 .5 4 2.500 4 6'],
            ['Process adherence', 'M8 4H5v17h14V4h-3M8 2h8v4H8ZM9 14l2 2 4-4'],
          ].map(([t, p], i) => (
            <span key={t} className="a-pop" style={d(i * 160)}>
              <i>{icon(p)}</i>
              {t}
            </span>
          ))}
          <div className="vz-hub a-pop" style={d(720)}>
            <svg viewBox="0 0 120 120">
              <circle className="hub-ring a-draw" style={d(800)} cx="60" cy="60" r="56" pathLength={1} transform="rotate(-90 60 60)" />
              <circle className="hub" cx="60" cy="60" r="49" />
            </svg>
            <b>Each department</b>
          </div>
        </div>
      </>
    ),
  },
  hrms: {
    label: 'Five stages of the employee journey, on a system built for 50 to 5,000 people',
    art: (
      <>
        <p className="vz-title">Every employee’s journey</p>
        <ol className="vz-journey">
          {[
            ['Documentation', 'M6 2h8l5 5v15H6ZM14 2v5h5M9 13h7M9 17h5'],
            ['Confirmation', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8 12l3 3 5-6'],
            ['Performance', 'M4 19a9 9 0 1 1 16 0M12 15l4-6M12 15h.01'],
            ['Growth', 'M3 17l6-6 4 4 8-9M15 6h6v6'],
            ['Handover', 'M4 8h15l-4-4M20 16H5l4 4'],
          ].map(([s, p], i) => (
            <li key={s} className="a-pop" style={d(i * 170)}>
              <i>{icon(p)}</i>
              {s}
            </li>
          ))}
        </ol>
        <p className="vz-title">Works the same at</p>
        <div className="vz-scale">
          {['50', '500', '5,000'].map((n, i) => (
            <span key={n} data-s={i + 1} className="a-pop" style={d(900 + i * 180)}>
              <b>{n}</b>
              people
            </span>
          ))}
        </div>
      </>
    ),
  },
};

export function ToolViz({ id }: { id: ToolId }) {
  return (
    <VizStage className="vz vz-tool" label={tools[id].label}>
      {tools[id].art}
    </VizStage>
  );
}
