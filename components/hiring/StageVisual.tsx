import type { CSSProperties, ReactNode } from 'react';
import './stage-visual.css';

/** One drawn scene per stage. Sample content only, no figures. */

/** Round so server and browser print identical numbers. */
const r1 = (n: number) => Math.round(n * 10) / 10;
const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

/** A ring gauge: `value` is 0 to 1, drawn from twelve o'clock. */
function Ring({ cx, cy, r, value, tone = 'brand', delay = 0 }: { cx: number; cy: number; r: number; value: number; tone?: 'brand' | 'good' | 'warn'; delay?: number }) {
  return (
    <g className={`sv-ring ${tone}`} transform={`rotate(-90 ${cx} ${cy})`}>
      <circle className="trk" cx={cx} cy={cy} r={r} />
      <circle className="val" cx={cx} cy={cy} r={r} pathLength={100} strokeDasharray={`${value * 100} 100`} style={d(delay)} />
    </g>
  );
}

const Frame = ({ title, children }: { title: string; children: ReactNode }) => (
  <>
    <p>{title}</p>
    <svg className="sv" viewBox="0 0 480 300" role="presentation">
      {children}
    </svg>
  </>
);

/* ---------- 1. attract: channels flow into enquiries and applications ---------- */
const CHANNELS = [
  { name: 'Careers page', w: 78 },
  { name: 'Social', w: 56 },
  { name: 'Referrals', w: 88 },
  { name: 'Job boards', w: 42 },
];

function Attract() {
  const t = CHANNELS.map((c) => r1(c.w * 0.3));
  const total = r1(t.reduce((a, b) => a + b, 0));
  const top = r1(150 - total / 2);
  let acc = top;
  return (
    <Frame title="Campaign responses by channel">
      {CHANNELS.map((c, i) => {
        const y = 46 + i * 64;
        const h = t[i];
        const ty = acc;
        acc = r1(acc + h);
        const a = r1(y - h / 2);
        const b = r1(y + h / 2);
        return (
          <g key={c.name} className="sv-rise" style={d(i * 110)}>
            <text x="0" y={y + 4} className="mut">
              {c.name}
            </text>
            <path className={`sv-flow f${i}`} d={`M122 ${a} C220 ${a} 230 ${ty} 318 ${ty} L318 ${ty + h} C230 ${ty + h} 220 ${b} 122 ${b} Z`} />
            <rect className="sv-node" x="116" y={a} width="8" height={h} rx="4" />
          </g>
        );
      })}
      <rect className="sv-node" x="316" y={top} width="8" height={total} rx="4" />
      <path className="sv-dash" d={`M324 150 H350`} />
      <g className="sv-rise" style={d(560)}>
        <rect className="sv-chip" x="350" y="100" width="124" height="44" rx="14" />
        <text x="366" y="127">
          Enquiries
        </text>
        <path className="sv-dash" d="M412 144 V156" />
        <rect className="sv-chip on" x="350" y="156" width="124" height="44" rx="14" />
        <text x="366" y="183" className="inv">
          Applications
        </text>
        <circle className="sv-pulse" cx="456" cy="178" r="5" />
      </g>
    </Frame>
  );
}

/* ---------- 2. define: a role success profile with weightages ---------- */
const AXES = [
  { name: 'Role skills', v: 0.82 },
  { name: 'Competencies', v: 0.68 },
  { name: 'Core values', v: 0.54 },
  { name: 'Communication', v: 0.4 },
];

function Define() {
  const cx = 186;
  const cy = 150;
  const R = 80;
  const pt = (i: number, k: number): [number, number] => {
    const a = (i / 4) * Math.PI * 2 - Math.PI / 2;
    return [r1(cx + Math.cos(a) * R * k), r1(cy + Math.sin(a) * R * k)];
  };
  const poly = (k: (i: number) => number) => AXES.map((_, i) => pt(i, k(i)).join(',')).join(' ');
  return (
    <Frame title="Role Success Profile: weightages">
      {[0.25, 0.5, 0.75, 1].map((k) => (
        <polygon key={k} className="sv-grid" points={poly(() => k)} />
      ))}
      {AXES.map((_, i) => (
        <line key={i} className="sv-grid" x1={cx} y1={cy} x2={pt(i, 1)[0]} y2={pt(i, 1)[1]} />
      ))}
      <polygon className="sv-shape" points={poly((i) => AXES[i].v)} />
      {AXES.map((a, i) => (
        <circle key={a.name} className="sv-dot" cx={pt(i, a.v)[0]} cy={pt(i, a.v)[1]} r="5" style={d(500 + i * 90)} />
      ))}
      <text x={cx} y="26" textAnchor="middle" className="mut">
        Role skills
      </text>
      <text x={cx + R + 12} y={cy + 4} className="mut">
        Competencies
      </text>
      <text x={cx} y={cy + R + 26} textAnchor="middle" className="mut">
        Core values
      </text>
      <text x={cx - R - 12} y={cy + 4} textAnchor="end" className="mut">
        Communication
      </text>
      {/* configurable weightages */}
      <g className="sv-rise" style={d(250)}>
        <rect className="sv-card" x="376" y="62" width="98" height="176" rx="16" />
        {AXES.map((a, i) => (
          <g key={a.name} transform={`translate(390 ${92 + i * 38})`}>
            <rect className="sv-track" x="0" y="0" width="66" height="6" rx="3" />
            <rect className="sv-fill" x="0" y="0" width={r1(66 * a.v)} height="6" rx="3" style={d(300 + i * 100)} />
            <circle className="sv-knob" cx={r1(66 * a.v)} cy="3" r="7" />
            <rect className="sv-line" x="0" y="-16" width={30 + i * 6} height="5" rx="2.5" />
          </g>
        ))}
      </g>
    </Frame>
  );
}

/* ---------- 3. screen: the resume is read against the role ---------- */
const MATCHES = [
  { id: 'A', tag: 'Strong match', v: 0.9, tone: 'good' },
  { id: 'B', tag: 'Match', v: 0.72, tone: 'brand' },
  { id: 'C', tag: 'Check flag', v: 0.46, tone: 'warn' },
  { id: 'D', tag: 'Match', v: 0.8, tone: 'brand' },
] as const;

function Screen() {
  return (
    <Frame title="Resume-to-role match">
      <g>
        <rect className="sv-card" x="6" y="10" width="170" height="280" rx="16" />
        <circle className="sv-avatar" cx="38" cy="44" r="14" />
        <rect className="sv-line" x="60" y="34" width="84" height="7" rx="3.5" />
        <rect className="sv-line" x="60" y="48" width="56" height="6" rx="3" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const hit = i === 1 || i === 3 || i === 6;
          return (
            <g key={i}>
              {hit && <rect className="sv-hit" x="20" y={82 + i * 24 - 6} width="142" height="18" rx="6" style={d(700 + i * 120)} />}
              <rect className="sv-line" x="26" y={82 + i * 24} width={92 + ((i * 37) % 40)} height="6" rx="3" />
            </g>
          );
        })}
        <rect className="sv-scan" x="14" y="70" width="154" height="3" rx="1.5" />
      </g>
      <path className="sv-dash" d="M184 150 C200 150 200 150 214 150" />
      {MATCHES.map((m, i) => (
        <g key={m.id} className="sv-rise" style={d(200 + i * 130)} transform={`translate(214 ${12 + i * 70})`}>
          <rect className={`sv-card ${m.tone === 'warn' ? 'flag' : ''}`} x="0" y="0" width="266" height="60" rx="16" />
          <circle className={`sv-badge ${m.tone}`} cx="30" cy="30" r="15" />
          <text x="30" y="35" textAnchor="middle" className="inv bold">
            {m.id}
          </text>
          <text x="56" y="25">
            Candidate {m.id}
          </text>
          <rect className="sv-track" x="56" y="37" width="100" height="6" rx="3" />
          <rect className={`sv-fill ${m.tone}`} x="56" y="37" width={r1(100 * m.v)} height="6" rx="3" style={d(500 + i * 120)} />
          <rect className={`sv-pill ${m.tone}`} x="166" y="20" width="88" height="22" rx="11" />
          <text x="210" y="35" textAnchor="middle" className={m.tone === 'warn' ? 'bold' : 'inv bold'}>
            {m.tag}
          </text>
        </g>
      ))}
    </Frame>
  );
}

/* ---------- 4. interview: voice in, scorecard out ---------- */
const WAVE = Array.from({ length: 34 }, (_, i) => r1(10 + Math.abs(Math.sin(i * 0.7) * 22 + Math.sin(i * 1.9) * 9)));
const SCORES = [
  { name: 'Competency', v: 0.78 },
  { name: 'Behavioural', v: 0.64 },
  { name: 'Communication', v: 0.71 },
];

function Interview() {
  return (
    <Frame title="Interview scorecard">
      <rect className="sv-card" x="6" y="8" width="468" height="100" rx="18" />
      <circle className="sv-badge brand" cx="42" cy="58" r="20" />
      <path className="sv-mic" d="M42 46a5 5 0 0 1 5 5v7a5 5 0 0 1-10 0v-7a5 5 0 0 1 5-5zM35 59a7 7 0 0 0 14 0M42 66v5" />
      {WAVE.map((h, i) => (
        <rect key={i} className="sv-wave" x={r1(84 + i * 11.2)} y={r1(58 - h / 2)} width="5" height={h} rx="2.5" style={d(i * 40)} />
      ))}
      <text x="84" y="100" className="mut">
        Role-specific questions, asked in a set order
      </text>
      {SCORES.map((s, i) => {
        const cx = 80 + i * 160;
        return (
          <g key={s.name} className="sv-rise" style={d(300 + i * 140)}>
            <Ring cx={cx} cy={178} r={34} value={s.v} delay={500 + i * 140} />
            <path className="sv-tick" d={`M${cx - 9} ${179} l6 6 l12 -13`} />
            <text x={cx} y="236" textAnchor="middle">
              {s.name}
            </text>
          </g>
        );
      })}
      <g className="sv-rise" style={d(900)}>
        <rect className="sv-note" x="6" y="252" width="468" height="40" rx="14" />
        <path className="sv-flag" d="M26 262v22M26 263h14l-3 5 3 5H26" />
        <text x="52" y="277" className="bold">
          One answer flagged for recruiter validation
        </text>
      </g>
    </Frame>
  );
}

/* ---------- 5. decide: every signal in one comparison ---------- */
const PEOPLE = [
  { id: 'A', v: 0.92, verdict: 'Strong fit', tone: 'good' },
  { id: 'B', v: 0.74, verdict: 'Fit', tone: 'brand' },
  { id: 'C', v: 0.48, verdict: 'Needs review', tone: 'warn' },
] as const;

function Decide() {
  return (
    <Frame title="Candidate comparison">
      {PEOPLE.map((p, i) => {
        const x = 8 + i * 160;
        return (
          <g key={p.id} className="sv-rise" style={d(i * 140)} transform={`translate(${x} 6)`}>
            <rect className={`sv-card${i === 0 ? ' pick' : ''}`} x="0" y="0" width="148" height="232" rx="18" />
            <circle className="sv-avatar" cx="74" cy="34" r="14" />
            <text x="74" y="70" textAnchor="middle">
              Candidate {p.id}
            </text>
            <Ring cx={74} cy={122} r={32} value={p.v} tone={p.tone === 'brand' ? 'brand' : p.tone} delay={400 + i * 140} />
            <text x="74" y="127" textAnchor="middle" className="mut">
              PRO-fit
            </text>
            <rect className="sv-line" x="26" y="170" width="96" height="6" rx="3" />
            <rect className="sv-line" x="26" y="184" width={70 - i * 10} height="6" rx="3" />
            <rect className={`sv-pill ${p.tone}`} x="20" y="202" width="108" height="22" rx="11" />
            <text x="74" y="217" textAnchor="middle" className={p.tone === 'warn' ? 'bold' : 'inv bold'}>
              {p.verdict}
            </text>
          </g>
        );
      })}
      <g className="sv-rise" style={d(800)}>
        <rect className="sv-note ok" x="8" y="250" width="464" height="42" rx="14" />
        <circle className="sv-badge good" cx="34" cy="271" r="11" />
        <path className="sv-tick inv" d="M28.5 271.5l4 4 8-9" />
        <text x="56" y="276" className="bold">
          Recruiter decision recorded, with the evidence behind it
        </text>
      </g>
    </Frame>
  );
}

export default function StageVisual({ id }: { id: string }) {
  return (
    <div className="hi-visual" aria-hidden="true">
      {id === 'attract' && <Attract />}
      {id === 'define' && <Define />}
      {id === 'screen' && <Screen />}
      {id === 'interview' && <Interview />}
      {id === 'decide' && <Decide />}
    </div>
  );
}
