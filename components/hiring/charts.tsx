/**
 * One chart or picture board per dashboard area. Every mark stands for one measure, in order, so
 * the list and the drawing highlight each other. Shapes are illustrative: the
 * client has supplied indicators, not results, so no figures are drawn.
 */

import { Governance, Screening, Selection } from './scenes';

export type ChartProps = { n: number; active: number; pick: (i: number) => void };

const W = 520;
const H = 340;
const CX = W / 2;
const CY = H / 2;

const point = (r: number, turn: number, cx = CX, cy = CY) => {
  const a = turn * Math.PI * 2 - Math.PI / 2;
  return [+(cx + r * Math.cos(a)).toFixed(1), +(cy + r * Math.sin(a)).toFixed(1)] as const;
};

/** Hover or tap a mark to select its measure. */
const mark = (i: number, { active, pick }: ChartProps) => ({
  className: 'c-mark',
  'data-on': active === i,
  style: { animationDelay: `${i * 80}ms` },
  onPointerEnter: () => pick(i),
  onClick: () => pick(i),
});

/** Attraction: concentric response rings. */
function Rings(p: ChartProps) {
  const share = [0.82, 0.64, 0.74, 0.52, 0.4, 0.6];
  return (
    <>
      {Array.from({ length: p.n }, (_, i) => {
        const r = 148 - i * 26;
        const [x, y] = point(r, share[i]);
        return (
          <g key={i} {...mark(i, p)}>
            <circle className="c-track" cx={CX} cy={CY} r={r} />
            <circle className="c-arc" cx={CX} cy={CY} r={r} pathLength={100} strokeDasharray={`${share[i] * 100} 100`} transform={`rotate(-90 ${CX} ${CY})`} />
            <circle className="c-dot" cx={x} cy={y} r="7" />
          </g>
        );
      })}
    </>
  );
}

/** Role readiness: coverage columns with depth. */
function Columns(p: ChartProps) {
  const heights = [150, 108, 224, 186, 132, 170];
  const step = 440 / p.n;
  return (
    <>
      {[80, 140, 200, 260].map((y) => (
        <path key={y} className="c-grid" d={`M30 ${y}H490`} />
      ))}
      {Array.from({ length: p.n }, (_, i) => {
        const x = 40 + i * step;
        const w = step - 34;
        const top = 300 - heights[i];
        return (
          <g key={i} {...mark(i, p)}>
            <g className="c-rise">
              <path className="c-side" d={`M${x + w} ${top}l16-10V290l-16 10z`} />
              <path className="c-top" d={`M${x} ${top}l16-10h${w}l-16 10z`} />
              <rect className="c-face" x={x} y={top} width={w} height={heights[i]} />
            </g>
          </g>
        );
      })}
    </>
  );
}

/** Interviews: evaluation radar. */
function Radar(p: ChartProps) {
  const level = [0.88, 0.66, 0.8, 0.52, 0.72, 0.6];
  const R = 148;
  const ring = (k: number) => Array.from({ length: p.n }, (_, i) => point(R * k, i / p.n).join(',')).join(' ');
  const shape = Array.from({ length: p.n }, (_, i) => point(R * level[i], i / p.n).join(',')).join(' ');
  return (
    <>
      {[0.25, 0.5, 0.75, 1].map((k) => (
        <polygon key={k} className="c-grid" points={ring(k)} />
      ))}
      <polygon className="c-area" points={shape} />
      {Array.from({ length: p.n }, (_, i) => {
        const [ax, ay] = point(R, i / p.n);
        const [x, y] = point(R * level[i], i / p.n);
        return (
          <g key={i} {...mark(i, p)}>
            <path className="c-spoke" d={`M${CX} ${CY}L${ax} ${ay}`} />
            <circle className="c-halo" cx={x} cy={y} r="18" />
            <circle className="c-dot" cx={x} cy={y} r="8" />
          </g>
        );
      })}
    </>
  );
}

const CHARTS = [Rings, Columns, Screening, Radar, Selection, Governance];

export default function AreaChart({ area, ...p }: ChartProps & { area: number }) {
  const Chart = CHARTS[area];
  return (
    <svg className="hi-chart" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        <linearGradient id="hi-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--p-action)" />
          <stop offset="1" stopColor="var(--p-chart)" />
        </linearGradient>
      </defs>
      <Chart {...p} />
    </svg>
  );
}
