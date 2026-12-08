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
  className: `c-mark t${i}`,
  'data-on': active === i,
  style: { animationDelay: `${i * 80}ms` },
  onPointerEnter: () => pick(i),
  onClick: () => pick(i),
});

/** Line icons on a 24 grid, one per measure. */
const ICONS = {
  doc: 'M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5',
  horn: 'M4 10v4h3l9 5V5l-9 5zM19 9v6',
  chat: 'M4 5h16v11H10l-5 4v-4H4z',
  share: 'M6 12h5M11 12l6-6M11 12l6 6M4 12a2 2 0 104 0 2 2 0 10-4 0M16 6a2 2 0 104 0 2 2 0 10-4 0M16 18a2 2 0 104 0 2 2 0 10-4 0',
  funnel: 'M4 5h16l-6 7v6l-4 2v-8z',
  bag: 'M4 8h16v11H4zM9 8V5h6v3',
  clock: 'M12 4a8 8 0 100 16 8 8 0 100-16M12 8v4l3 2',
  target: 'M12 4a8 8 0 100 16 8 8 0 100-16M12 9a3 3 0 100 6 3 3 0 100-6',
  check: 'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6zM9 12l2 2 4-4',
  bolt: 'M13 3L5 14h6l-1 7 8-11h-6z',
  calendar: 'M5 6h14v14H5zM5 10h14M9 4v4M15 4v4M9 15l2 2 4-4',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1',
  bars: 'M5 20v-8M12 20V4M19 20v-11',
  flag: 'M6 21V4h11l-2 4 2 4H6',
};

function Icon({ name, x, y, size = 20 }: { name: keyof typeof ICONS; x: number; y: number; size?: number }) {
  return <path className="c-icon" d={ICONS[name]} transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 24})`} />;
}

/** A round glass badge holding an icon. */
const Badge = ({ x, y, name }: { x: number; y: number; name: keyof typeof ICONS }) => (
  <g className="c-badge">
    <circle className="c-halo" cx={x} cy={y} r="24" />
    <circle className="c-chip" cx={x} cy={y} r="17" />
    <Icon name={name} x={x} y={y} size={18} />
  </g>
);

/** Attraction: an orbital response dial. */
function Rings(p: ChartProps) {
  const share = [0.78, 0.66, 0.72, 0.56, 0.62, 0.6];
  const icons = ['doc', 'horn', 'chat', 'share', 'funnel', 'target'] as const;
  return (
    <>
      <circle className="c-bezel" cx={CX} cy={CY} r="163" strokeDasharray="1 7.5" />
      <circle className="c-core" cx={CX} cy={CY} r="40" />
      <circle className="c-orbit" cx={CX} cy={CY} r="31" strokeDasharray="3 6" />
      {Array.from({ length: p.n }, (_, i) => {
        const r = 146 - i * 22;
        const [x, y] = point(r, share[i]);
        return (
          <g key={i} {...mark(i, p)}>
            <circle className="c-track" cx={CX} cy={CY} r={r} />
            <circle className="c-arc" cx={CX} cy={CY} r={r} pathLength={100} strokeDasharray={`${share[i] * 100} 100`} transform={`rotate(-90 ${CX} ${CY})`} />
            <circle className="c-halo" cx={x} cy={y} r="16" />
            <circle className="c-dot" cx={x} cy={y} r="5.5" />
          </g>
        );
      })}
      <g key={p.active} className={`c-centre t${p.active}`}>
        <Icon name={icons[p.active]} x={CX} y={CY} size={32} />
      </g>
    </>
  );
}

/** Role readiness: isometric glass pillars on a lit floor. */
function Columns(p: ChartProps) {
  const heights = [150, 108, 214, 182, 134, 166];
  const icons = ['bag', 'clock', 'target', 'check', 'bolt', 'doc'] as const;
  const step = 460 / p.n;
  const base = 296;
  return (
    <>
      <ellipse className="c-floor" cx={CX} cy={base + 6} rx="250" ry="34" />
      {[104, 168, 232].map((y) => (
        <path key={y} className="c-grid" d={`M24 ${y}H496`} strokeDasharray="2 8" />
      ))}
      {Array.from({ length: p.n }, (_, i) => {
        const w = 46;
        const x = 30 + i * step + (step - w - 14) / 2;
        const top = base - heights[i];
        const mid = x + w / 2;
        return (
          <g key={i} {...mark(i, p)}>
            <g className="c-rise">
              <path className="c-side" d={`M${x + w} ${top}l14-9V${base - 9}l-14 9z`} />
              <rect className="c-face" x={x} y={top} width={w} height={heights[i]} />
              <rect className="c-sheen" x={x + 6} y={top + 6} width="9" height={heights[i] - 12} rx="4.5" />
              <path className="c-top" d={`M${x} ${top}l14-9h${w}l-14 9z`} />
              <path className="c-edge" d={`M${x} ${top}h${w}l14-9`} />
            </g>
            <Badge x={mid + 7} y={top - 34} name={icons[i]} />
          </g>
        );
      })}
    </>
  );
}

/** Interviews: evaluation radar with a slow sweep. */
function Radar(p: ChartProps) {
  const level = [0.86, 0.64, 0.8, 0.56, 0.72, 0.6];
  const icons = ['calendar', 'list', 'bars', 'clock', 'flag', 'check'] as const;
  const R = 118;
  const cy = CY + 6;
  const ring = (k: number) => Array.from({ length: p.n }, (_, i) => point(R * k, i / p.n, CX, cy).join(',')).join(' ');
  const shape = Array.from({ length: p.n }, (_, i) => point(R * level[i], i / p.n, CX, cy).join(',')).join(' ');
  const [sx, sy] = point(R, 0.14, CX, cy);
  return (
    <>
      {[1, 0.75, 0.5, 0.25].map((k) => (
        <polygon key={k} className="c-web" points={ring(k)} />
      ))}
      <g className="c-sweep" style={{ transformOrigin: `${CX}px ${cy}px` }}>
        <path d={`M${CX} ${cy}V${cy - R}A${R} ${R} 0 0 1 ${sx} ${sy}z`} />
      </g>
      <polygon className="c-area" points={shape} style={{ transformOrigin: `${CX}px ${cy}px` }} />
      {Array.from({ length: p.n }, (_, i) => {
        const [ax, ay] = point(R, i / p.n, CX, cy);
        const [bx, by] = point(R + 30, i / p.n, CX, cy);
        const [x, y] = point(R * level[i], i / p.n, CX, cy);
        return (
          <g key={i} {...mark(i, p)}>
            <path className="c-spoke" d={`M${CX} ${cy}L${ax} ${ay}`} />
            <circle className="c-halo" cx={x} cy={y} r="14" />
            <circle className="c-dot" cx={x} cy={y} r="5.5" />
            <Badge x={bx} y={by} name={icons[i]} />
          </g>
        );
      })}
    </>
  );
}

const CHARTS = [Rings, Columns, Screening, Radar, Selection, Governance];

const GRADS = [
  ['hi-grad', 'var(--hg-violet)', 'var(--p-action)'],
  ['hi-g-blue', 'var(--p-chart)', 'var(--p-brand)'],
  ['hi-g-violet', 'var(--hg-rose)', 'var(--hg-violet)'],
  ['hi-g-mint', 'var(--p-action)', 'var(--hg-mint)'],
  ['hi-g-warm', 'var(--p-warn)', 'var(--hg-rose)'],
  ['hi-g-paper', 'var(--p-on-deep)', 'var(--p-on-deep-muted)'],
];

export default function AreaChart({ area, ...p }: ChartProps & { area: number }) {
  const Chart = CHARTS[area];
  return (
    <svg className="hi-chart" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        {GRADS.map(([id, from, to]) => (
          <linearGradient key={id} id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        ))}
        <radialGradient id="hi-aura">
          <stop offset="0" stopColor="var(--hg-violet)" stopOpacity=".45" />
          <stop offset="1" stopColor="var(--hg-violet)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={CX} cy={CY} rx="250" ry="168" fill="url(#hi-aura)" />
      <Chart {...p} />
    </svg>
  );
}
