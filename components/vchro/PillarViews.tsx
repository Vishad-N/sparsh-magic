/**
 * One illustrated scene per pillar, drawn from that pillar's problem and what
 * changes. Sample content only, no figures.
 */
import { useId, type CSSProperties, type ReactNode } from 'react';
import './pillar-views.css';

const d = (i: number) => ({ '--d': `${i * 0.14}s` }) as CSSProperties;

const ICON = {
  tick: 'M6 12.5l4 4 8-9',
  clock: 'M12 4a8 8 0 100 16 8 8 0 100-16M12 8v4l3 2',
  rupee: 'M7 5h10M7 9h10M9 5c7 0 7 8 0 8H8l7 7',
  doc: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
  shield: 'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z',
  bag: 'M4 8h16v11H4zM9 8V5h6v3',
};

const Icon = ({ name, x, y, size = 22, className = 'i' }: { name: keyof typeof ICON; x: number; y: number; size?: number; className?: string }) => (
  <path className={className} d={ICON[name]} transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})`} />
);

/** Head and shoulders in a round frame, centred on (x, y). */
const Avatar = ({ x, y, r = 26, fill }: { x: number; y: number; r?: number; fill: string }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 26})`}>
    <circle r="26" fill={fill} />
    <circle className="face" cy="-6" r="9" />
    <path className="face" d="M-16 19c2-22 30-22 32 0-9 9-23 9-32 0z" />
  </g>
);

/** A floating card with a soft shadow. */
const Card = ({ x, y, w, h, tone = '' }: { x: number; y: number; w: number; h: number; tone?: string }) => (
  <rect className={`card ${tone}`} x={x} y={y} width={w} height={h} rx="16" />
);

/** A line that draws itself, then carries a moving pulse. */
const Flow = ({ path, i }: { path: string; i: number }) => (
  <g style={d(i)}>
    <path className="wire draw" pathLength={1} d={path} />
    <path className="pulse" pathLength={100} d={path} />
  </g>
);

type Paint = (name: 'brand' | 'good' | 'warm' | 'violet') => string;

/* HODs: each owns a target; reviews feed one board and actions close */
function Ownership({ g }: { g: Paint }) {
  const heads = [
    { x: 90, name: 'Operations', share: 100, tone: 'good' as const, tag: 'Closed' },
    { x: 260, name: 'Sales', share: 100, tone: 'brand' as const, tag: 'Signed off' },
    { x: 430, name: 'Plant', share: 62, tone: 'warm' as const, tag: 'Due Friday' },
  ];
  return (
    <>
      {heads.map((h, i) => (
        <Flow key={h.name} i={i + 3} path={`M${h.x} 182C${h.x} 240 260 226 260 286`} />
      ))}
      {heads.map((h, i) => (
        <g key={h.name} className="in" style={d(i)}>
          <circle className="track" cx={h.x} cy="76" r="44" />
          <circle className="ring draw-ring" cx={h.x} cy="76" r="44" stroke={g(h.tone)} pathLength={100} strokeDasharray={`${h.share} 100`} transform={`rotate(-90 ${h.x} 76)`} />
          <Avatar x={h.x} y={76} r={32} fill={g(h.tone)} />
          <text className="b" x={h.x} y="148">{h.name}</text>
          <rect className={h.tone === 'warm' ? 'pill wait' : 'pill'} x={h.x - 52} y="158" width="104" height="28" rx="14" />
          <text className="s" x={h.x} y="177">{h.tag}</text>
        </g>
      ))}
      <g className="in" style={d(6)}>
        <Card x={130} y={286} w={260} h={92} tone="dark" />
        <text className="b light" x="260" y="316">Monthly review</text>
        {[0, 1, 2].map((i) => (
          <g key={i} style={d(8 + i)}>
            <circle cx={214 + i * 46} cy="348" r="15" fill={i === 2 ? g('warm') : g('good')} />
            <Icon name={i === 2 ? 'clock' : 'tick'} x={214 + i * 46} y={348} size={20} className={i === 2 ? 'i' : 'i draw'} />
          </g>
        ))}
      </g>
    </>
  );
}

/* concerns travel from people to a named action */
function Engagement({ g }: { g: Paint }) {
  const rows = [
    { y: 62, said: 'Last bus clash', done: 'Roster moved', who: 'violet' as const },
    { y: 190, said: 'Appraisal date?', done: 'HR assigned', who: 'brand' as const },
    { y: 318, said: 'Safety shoes', done: 'Order placed', who: 'warm' as const },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <Flow key={`a${r.y}`} i={i + 2} path={`M212 ${r.y}C240 ${r.y} 230 190 262 190S290 ${r.y} 318 ${r.y}`} />
      ))}
      {rows.map((r, i) => (
        <g key={r.said}>
          <g className="in" style={d(i)}>
            <Avatar x={40} y={r.y} fill={g(r.who)} />
            <path className="card" d={`M86 ${r.y - 24}h112a14 14 0 0 1 14 14v20a14 14 0 0 1-14 14H86a14 14 0 0 1-14-14v-6l-8-6 8-6v-2a14 14 0 0 1 14-14z`} />
            <text className="s" x="142" y={r.y + 5}>{r.said}</text>
          </g>
          <g className="in" style={d(i + 6)}>
            <Card x={318} y={r.y - 28} w={186} h={56} />
            <circle cx="346" cy={r.y} r="14" fill={g('good')} />
            <Icon name="tick" x={346} y={r.y} size={20} className="i draw" />
            <text className="s start" x="370" y={r.y + 5}>{r.done}</text>
          </g>
        </g>
      ))}
      <g className="in" style={d(3)}>
        <circle className="halo" cx="262" cy="190" r="46" fill={g('brand')} />
        <circle cx="262" cy="190" r="32" fill={g('brand')} />
        <path className="face beat" d="M262 204c-26-17-16-33-5-30 3 1 4 3 5 5 1-2 2-4 5-5 11-3 21 13-5 30z" />
      </g>
    </>
  );
}

/* payroll, filings and claims held under one watch */
function Reliability({ g }: { g: Paint }) {
  const items = [
    { x: 24, y: 40, name: 'Payroll', icon: 'rupee' as const },
    { x: 336, y: 40, name: 'PF filing', icon: 'doc' as const },
    { x: 24, y: 250, name: 'ESI filing', icon: 'shield' as const },
    { x: 336, y: 250, name: 'Claims', icon: 'bag' as const },
  ];
  return (
    <>
      <circle className="orbit" cx="260" cy="178" r="122" strokeDasharray="3 9" />
      <circle className="track" cx="260" cy="178" r="84" />
      <circle className="ring draw-ring" cx="260" cy="178" r="84" stroke={g('good')} pathLength={100} strokeDasharray="100 100" transform="rotate(-90 260 178)" />
      <path className="sweep" d="M260 178V56A122 122 0 0 1 366 117z" fill={g('violet')} />
      {items.map((t, i) => (
        <Flow key={`f${t.name}`} i={i + 1} path={`M${t.x < 200 ? 184 : 336} ${t.y + 48}L${t.x < 200 ? 210 : 310} ${t.y < 100 ? 140 : 216}`} />
      ))}
      <g className="in" style={d(0)}>
        <path className="shield" d="M260 112l54 22v40c0 34-23 58-54 72-31-14-54-38-54-72v-40z" fill={g('brand')} />
        <path className="bigtick draw" pathLength={1} style={d(6)} d="M236 176l17 17 33-36" />
      </g>
      {items.map((t, i) => (
        <g key={t.name} className="in" style={d(i + 2)}>
          <Card x={t.x} y={t.y} w={160} h={66} />
          <circle className="chip" cx={t.x + 32} cy={t.y + 33} r="19" />
          <Icon name={t.icon} x={t.x + 32} y={t.y + 33} className="i brand" />
          <text className="s start" x={t.x + 60} y={t.y + 38}>{t.name}</text>
          <g style={d(i + 7)}>
            <circle cx={t.x + 156} cy={t.y + 4} r="13" fill={g('good')} />
            <Icon name="tick" x={t.x + 156} y={t.y + 4} size={18} className="i draw" />
          </g>
        </g>
      ))}
      <g className="in" style={d(8)}>
        <rect className="pill good" x="180" y="346" width="160" height="34" rx="17" />
        <text className="b" x="260" y="369">Checked monthly</text>
      </g>
    </>
  );
}

/* revenue per employee against cost, and who is fully used */
function Cost({ g }: { g: Paint }) {
  const rev = 'M32 196C92 190 128 156 190 142S310 88 488 44';
  const cost = 'M32 182C100 172 140 152 208 156S340 128 488 112';
  return (
    <>
      <g className="in" style={d(0)}>
        <Card x={12} y={14} w={496} h={214} />
        {[70, 118, 166].map((y) => (
          <path key={y} className="grid" d={`M32 ${y}H488`} />
        ))}
      </g>
      <path className="area" d={`${rev}V210H32z`} fill={g('brand')} />
      <path className="line draw slow" pathLength={1} style={d(2)} d={cost} />
      <path className="line main draw slow" pathLength={1} style={{ ...d(3), stroke: g('brand') }} d={rev} />
      <g className="in" style={d(10)}>
        <circle className="halo" cx="488" cy="44" r="16" fill={g('brand')} />
        <circle cx="488" cy="44" r="7" fill={g('brand')} />
        <circle className="end" cx="488" cy="112" r="6" />
      </g>
      <g className="in" style={d(4)}>
        <circle cx="34" cy="252" r="7" fill={g('brand')} />
        <text className="s start" x="48" y="258">Revenue per employee</text>
        <circle className="end" cx="318" cy="252" r="6" />
        <text className="s start" x="332" y="258">Employee cost</text>
      </g>
      <text className="b start in" style={d(5)} x="14" y="306">Workforce in use</text>
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} className="in" style={d(5 + i * 0.4)}>
          <Avatar x={32 + i * 41.5} y={350} r={18} fill={i < 9 ? g('good') : 'var(--p-line)'} />
        </g>
      ))}
    </>
  );
}

/* critical roles, who is next, and the gap with its plan */
function Readiness({ g }: { g: Paint }) {
  return (
    <>
      <Flow i={2} path="M130 108V178" />
      <Flow i={3} path="M390 108V178" />
      {[
        { x: 40, name: 'Plant head', who: 'brand' as const },
        { x: 300, name: 'Sales head', who: 'violet' as const },
      ].map((r, i) => (
        <g key={r.name} className="in" style={d(i)}>
          <Card x={r.x} y={34} w={180} h={74} tone="dark" />
          <Avatar x={r.x + 40} y={71} r={22} fill={g(r.who)} />
          <text className="s start light" x={r.x + 72} y="77">{r.name}</text>
        </g>
      ))}
      <g className="in" style={d(4)}>
        <Card x={20} y={178} w={220} h={196} />
        <Avatar x={62} y={220} r={24} fill={g('good')} />
        <text className="b start" x="98" y="216">Successor</text>
        <text className="s start" x="98" y="238">ready</text>
        {[
          ['Leadership', 150],
          ['Planning', 128],
          ['People', 170],
        ].map(([skill, w], i) => (
          <g key={skill}>
            <text className="s start muted" x="40" y={276 + i * 36}>{skill}</text>
            <rect className="rail" x="40" y={283 + i * 36} width="180" height="8" rx="4" />
            <rect className="fill" style={d(7 + i)} x="40" y={283 + i * 36} width={w} height="8" rx="4" fill={g('good')} />
          </g>
        ))}
      </g>
      <g className="in" style={d(5)}>
        <rect className="gapbox" x="280" y="178" width="220" height="88" rx="16" />
        <circle className="halo" cx="322" cy="222" r="30" fill={g('warm')} />
        <circle cx="322" cy="222" r="22" fill={g('warm')} />
        <text className="b light" x="322" y="229">?</text>
        <text className="b start" x="358" y="218">Gap</text>
        <text className="s start" x="358" y="240">no successor</text>
      </g>
      <Flow i={8} path="M390 266V304" />
      <g className="in" style={d(9)}>
        <Card x={280} y={304} w={220} h={70} />
        <circle className="chip" cx="316" cy="339" r="19" />
        <Icon name="doc" x={316} y={339} className="i brand" />
        <text className="s start" x="344" y="345">Training plan</text>
      </g>
    </>
  );
}

const SCENES: Record<string, { label: string; Scene: (p: { g: Paint }) => ReactNode }> = {
  ownership: { label: 'Three department heads reporting into one monthly review', Scene: Ownership },
  engagement: { label: 'Employee concerns travelling to assigned actions', Scene: Engagement },
  reliability: { label: 'Payroll, filings and claims checked under one shield', Scene: Reliability },
  'cost-control': { label: 'Revenue per employee against employee cost, and workforce in use', Scene: Cost },
  readiness: { label: 'Critical roles with a ready successor, a gap and its training plan', Scene: Readiness },
};

const GRADS = [
  ['brand', 'var(--vs-rose)', 'var(--p-brand)'],
  ['good', 'var(--p-action)', 'var(--vs-leaf)'],
  ['warm', 'var(--p-wait)', 'var(--vs-amber)'],
  ['violet', 'var(--vs-violet)', 'var(--p-brand)'],
];

export default function PillarView({ id }: { id: string }) {
  const uid = useId().replace(/:/g, '');
  const { label, Scene } = SCENES[id];
  return (
    <div className="vv">
      <svg className="vs" viewBox="0 0 520 400" role="img" aria-label={`Illustration: ${label}`}>
        <defs>
          {GRADS.map(([name, from, to]) => (
            <linearGradient key={name} id={`${uid}-${name}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={from} />
              <stop offset="1" stopColor={to} />
            </linearGradient>
          ))}
        </defs>
        <Scene g={(name) => `url(#${uid}-${name})`} />
      </svg>
    </div>
  );
}
