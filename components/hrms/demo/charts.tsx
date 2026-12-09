import type { CSSProperties } from 'react';
import { DEPT_COLOR, type Dept } from './data';

export const initials = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('');

export function Avatar({ name, dept, size = 34 }: { name: string; dept: Dept; size?: number }) {
  return (
    <s className="av" style={{ '--c': DEPT_COLOR[dept], width: size, height: size, fontSize: size * 0.38 } as CSSProperties}>
      {initials(name)}
    </s>
  );
}

const R = 38;
const CIRC = 2 * Math.PI * R;

export function Donut({ parts, big, small }: { parts: { v: number; c: string }[]; big: string; small: string }) {
  let before = 0;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="dn">
      <circle cx="50" cy="50" r={R} className="track" />
      {parts.map((p, i) => {
        const off = before;
        before += p.v;
        return <circle key={i} cx="50" cy="50" r={R} className="seg" style={{ stroke: p.c, strokeDasharray: `${(p.v / 100) * CIRC - 3} ${CIRC}`, strokeDashoffset: -(off / 100) * CIRC }} />;
      })}
      <text x="50" y="49" textAnchor="middle" className="big">{big}</text>
      <text x="50" y="62" textAnchor="middle" className="sm">{small}</text>
    </svg>
  );
}

export function Ring({ pct, label }: { pct: number; label: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="dn">
      <circle cx="50" cy="50" r={R} className="track" />
      <circle cx="50" cy="50" r={R} className="seg" style={{ strokeDasharray: `${(pct / 100) * CIRC} ${CIRC}` }} />
      <text x="50" y="56" textAnchor="middle" className="big lg">{label}</text>
    </svg>
  );
}

const W = 360;
const H = 110;
export function Trend({ values, labels }: { values: number[]; labels: string[] }) {
  const lo = Math.floor((Math.min(...values) - 4) / 10) * 10;
  const hi = Math.ceil((Math.max(...values) + 4) / 10) * 10;
  const P = values.map((v, i) => [(i / (values.length - 1)) * W, H - ((v - lo) / (hi - lo)) * H] as const);
  const path = P.map(([x, y], i) => {
    if (!i) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
    const [px, py] = P[i - 1];
    const cx = (px + x) / 2;
    return `C${cx.toFixed(1)} ${py.toFixed(1)} ${cx.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
  const [ex, ey] = P[P.length - 1];
  return (
    <svg viewBox={`-26 -14 ${W + 46} ${H + 40}`} aria-hidden="true" key={values.length}>
      <defs>
        <linearGradient id="ha-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--p-brand)" stopOpacity=".28" />
          <stop offset="1" stopColor="var(--p-brand)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((g) => (
        <g key={g} className="grid">
          <line x1="0" x2={W} y1={(g / 3) * H} y2={(g / 3) * H} />
          <text x="-8" y={(g / 3) * H + 3} textAnchor="end">{Math.round(hi - (g / 3) * (hi - lo))}</text>
        </g>
      ))}
      <path className="area" d={`${path} L${W} ${H} L0 ${H}Z`} fill="url(#ha-area)" />
      <path className="line" d={path} pathLength={1} />
      <g className="end">
        <circle cx={ex} cy={ey} r="9" />
        <circle cx={ex} cy={ey} r="4.5" />
        <rect x={ex - 34} y={ey - 30} width="30" height="20" rx="6" />
        <text x={ex - 19} y={ey - 16.5} textAnchor="middle">{values[values.length - 1]}</text>
      </g>
      {labels.map((m, i) => (i % 2 === 0 ? <text key={m} className="mo" x={(i / (labels.length - 1)) * W} y={H + 22} textAnchor="middle">{m}</text> : null))}
    </svg>
  );
}
