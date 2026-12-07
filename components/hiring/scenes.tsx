/**
 * Picture scenes for the Screening, Selection and Governance areas: people and
 * hiring objects instead of abstract shapes. One tile per measure, in the order
 * of the list beside it. No figures are drawn.
 */
import type { ReactNode } from 'react';
import type { ChartProps } from './charts';

const TILE_W = 164;
const TILE_H = 156;

/** Head and shoulders. (x, y) is the middle of the head. */
export function Person({ x, y, s = 1, skin = 1, shirt = 'chart' }: { x: number; y: number; s?: number; skin?: 1 | 2 | 3; shirt?: 'chart' | 'action' | 'warn' | 'brand' }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className={`s-${shirt}`} d="M-22 40c0-18 8-26 22-26s22 8 22 26z" />
      <circle className={`s-skin${skin}`} r="13" />
      <path className="s-hair" d={skin === 2 ? 'M-14 2c-3-24 31-24 28 0-1 8-3 12-3 12l-1-16c-8 1-15-2-18-6-2 4-2 7-3 12v10s-3-4-3-12z' : 'M-13-2c0-18 26-18 26 0-5-1-9-4-11-7-3 4-9 7-15 7z'} />
      <path className="s-line" d="M-4 5q4 4 8 0" />
    </g>
  );
}

/** A sheet of paper with a photo and text lines: reads as a CV or a letter. */
function Sheet({ x, y, face = true }: { x: number; y: number; face?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect className="s-paper" width="58" height="76" rx="6" />
      {face && (
        <>
          <circle className="s-skin1" cx="15" cy="16" r="8" />
          <path className="s-hair" d="M7 15c0-12 16-12 16 0-4 0-7-2-8-4-2 2-5 4-8 4z" />
        </>
      )}
      <path className="s-text" d={`M${face ? 28 : 9} 12h${face ? 22 : 32}M${face ? 28 : 9} 20h${face ? 16 : 24}M9 34h40M9 44h40M9 54h28`} />
    </g>
  );
}

const Tick = ({ x, y, tone = 'action' }: { x: number; y: number; tone?: 'action' | 'chart' }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle className={`s-${tone}`} r="12" />
    <path className="s-mark" d="M-5 0l4 4 7-8" />
  </g>
);

const Flag = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path className="s-pole" d="M0 0v52" />
    <path className="s-warn a-wave" d="M2 2c12-7 20 7 34 0v22c-14 7-22-7-34 0z" />
  </g>
);

type Scene = { label: string; art: ReactNode };

const SCREENING: Scene[] = [
  {
    label: 'Received',
    art: (
      <>
        <g transform="rotate(-10 62 62)">
          <Sheet x={30} y={22} face={false} />
        </g>
        <g transform="rotate(7 100 62)">
          <Sheet x={74} y={20} face={false} />
        </g>
        <g className="a-drop">
          <Sheet x={52} y={28} />
        </g>
      </>
    ),
  },
  {
    label: 'Screened',
    art: (
      <>
        <Sheet x={40} y={18} />
        <g className="a-look">
          <circle className="s-lens" cx="94" cy="64" r="22" />
          <path className="s-handle" d="M110 80l18 18" />
        </g>
      </>
    ),
  },
  {
    label: 'Role match',
    art: (
      <>
        <g className="a-left">
          <path className="s-chart" d="M26 34h50v20a11 11 0 1 1 0 22v20H26z" />
          <circle className="s-paper" cx="49" cy="55" r="9" />
          <path className="s-paper" d="M34 84c0-20 30-20 30 0z" />
        </g>
        <g className="a-right">
          <path className="s-action" d="M80 34h54v62H80V76a11 11 0 1 0 0-22z" />
          <path className="s-mark" d="M97 58h22v18H97zM103 58v-6h10v6" />
        </g>
      </>
    ),
  },
  {
    label: 'Shortlisted',
    art: (
      <>
        <Person x={38} y={64} s={0.9} skin={3} shirt="brand" />
        <Person x={126} y={64} s={0.9} skin={2} shirt="brand" />
        <g className="a-lift">
          <Person x={82} y={52} s={1.2} shirt="action" />
          <path className="s-warn" d="M82 8l4 9 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z" />
        </g>
      </>
    ),
  },
  {
    label: 'Assessed',
    art: (
      <>
        <rect className="s-brand" x="40" y="18" width="76" height="86" rx="8" />
        <rect className="s-paper" x="47" y="28" width="62" height="70" rx="4" />
        <rect className="s-warn" x="64" y="12" width="28" height="12" rx="4" />
        {[42, 62, 82].map((y, i) => (
          <g key={y}>
            <path className="s-text" d={`M70 ${y}h30`} />
            <path className="s-check a-write" pathLength={1} style={{ animationDelay: `${i * 0.35}s` }} d={`M54 ${y}l4 4 7-9`} />
          </g>
        ))}
        <path className="s-pen a-pen" d="M112 92l20-30 8 5-20 30-10 6z" />
      </>
    ),
  },
  {
    label: 'Risk flags',
    art: (
      <>
        <Sheet x={36} y={26} />
        <Flag x={100} y={24} />
        <path className="s-warnline" d="M45 70h30" />
      </>
    ),
  },
];

const SELECTION: Scene[] = [
  {
    label: 'Interview',
    art: (
      <>
        <Person x={36} y={56} skin={2} shirt="action" />
        <Person x={128} y={56} skin={3} shirt="chart" />
        <path className="s-pole" d="M16 98h132M30 98v14M134 98v14" />
        <g className="a-talk">
          <path className="s-paper" d="M58 12h48a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8H76l-12 10 2-10h-8a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8z" />
          <path className="s-text" d="M66 27h1M82 27h1M98 27h1" />
        </g>
      </>
    ),
  },
  {
    label: 'Offer made',
    art: (
      <>
        <path className="s-brand" d="M28 52l54-34 54 34v54H28z" />
        <g className="a-lift">
          <rect className="s-paper" x="46" y="26" width="72" height="62" rx="5" />
          <path className="s-text" d="M56 40h40M56 50h52M56 60h30" />
          <circle className="s-warn" cx="100" cy="68" r="10" />
        </g>
        <path className="s-chart" d="M28 54l54 32 54-32v52H28z" />
      </>
    ),
  },
  {
    label: 'Accepted',
    art: (
      <>
        <rect className="s-paper" x="30" y="18" width="84" height="90" rx="6" />
        <path className="s-text" d="M42 34h56M42 46h60M42 58h38M42 92h60" />
        <path className="s-check a-write" pathLength={1} d="M44 84c8-18 14-12 12-2s10-12 16-8-2 12 6 9 10-9 18-7" />
        <path className="s-pen a-pen" d="M100 74l28-38 9 7-28 38-12 6z" />
        <Tick x={122} y={96} />
      </>
    ),
  },
  {
    label: 'Joined',
    art: (
      <>
        <rect className="s-brand" x="72" y="14" width="62" height="96" rx="4" />
        <rect className="s-glow" x="80" y="22" width="46" height="88" />
        <path className="s-chart" d="M126 22l22 10v82l-22-4z" />
        <g className="a-enter">
          <Person x={60} y={56} s={1.15} shirt="action" />
          <rect className="s-warn" x="76" y="82" width="22" height="18" rx="3" />
          <path className="s-pole" d="M82 82v-5h10v5" />
        </g>
      </>
    ),
  },
  {
    label: 'Time to fill',
    art: (
      <>
        <rect className="s-paper" x="22" y="26" width="76" height="72" rx="8" />
        <path className="s-warn" d="M22 34a8 8 0 0 1 8-8h60a8 8 0 0 1 8 8v10H22z" />
        <path className="s-pole" d="M40 18v16M80 18v16" />
        <path className="s-text" d="M34 58h1M50 58h1M66 58h1M82 58h1M34 72h1M50 72h1M66 72h1M82 72h1M34 86h1M50 86h1" />
        <circle className="s-action" cx="112" cy="82" r="28" />
        <circle className="s-paper" cx="112" cy="82" r="21" />
        <path className="s-hand a-clock" d="M112 82V66" />
        <path className="s-hand" d="M112 82h10" />
      </>
    ),
  },
];

const GOVERNANCE: Scene[] = [
  {
    label: 'PRO-fit score',
    art: (
      <>
        <path className="s-gauge s-low" d="M28 84a54 54 0 0 1 17-39" />
        <path className="s-gauge s-mid" d="M53 38a54 54 0 0 1 54-2" />
        <path className="s-gauge s-high" d="M116 43a54 54 0 0 1 20 41" />
        <path className="s-hand a-needle" d="M82 84l26-30" />
        <Person x={82} y={84} s={0.8} />
      </>
    ),
  },
  {
    label: 'Verdict',
    art: (
      <>
        <Person x={40} y={54} s={1.1} skin={3} shirt="chart" />
        {[18, 40, 62, 84].map((y, i) => (
          <g key={y} className={i === 1 ? 'a-pick' : undefined}>
            <rect className={i === 1 ? 's-action' : 's-brand'} x="76" y={y} width="70" height="17" rx="8.5" />
            <circle className="s-paper" cx="85" cy={y + 8.5} r="4" />
            <path className="s-mark" d={`M96 ${y + 8.5}h${[40, 34, 28, 20][i]}`} />
          </g>
        ))}
      </>
    ),
  },
  {
    label: 'Flags reviewed',
    art: (
      <>
        <Flag x={30} y={30} />
        <Person x={106} y={54} s={1.1} skin={2} shirt="action" />
        <g className="a-lift">
          <Tick x={70} y={80} />
        </g>
      </>
    ),
  },
  {
    label: 'Your call',
    art: (
      <>
        <Person x={50} y={48} s={1.15} shirt="warn" />
        <rect className="s-brand" x="86" y="46" width="62" height="32" rx="16" />
        <circle className="s-paper a-switch" cx="102" cy="62" r="12" />
        <path className="s-arm" d="M62 90c18 14 38 6 44-14" />
        <circle className="s-skin1" cx="106" cy="74" r="7" />
      </>
    ),
  },
  {
    label: 'Full record',
    art: (
      <>
        <path className="s-brand" d="M26 28h38l10 12h60v66H26z" />
        <rect className="s-paper" x="40" y="34" width="78" height="62" rx="4" />
        {[48, 64, 80].map((y, i) => (
          <g key={y}>
            <path className="s-text" d={`M66 ${y}h40`} />
            <path className="s-check a-write" pathLength={1} style={{ animationDelay: `${i * 0.35}s` }} d={`M50 ${y}l4 4 7-9`} />
          </g>
        ))}
        <path className="s-chart" d="M26 66h108v40H26z" opacity=".92" />
        <path className="s-mark" d="M73 85h14v12H73zM76 85v-4a4 4 0 0 1 8 0v4" />
      </>
    ),
  },
];

/** Three to a row; a short last row is centred. */
function Board({ scenes, active, pick }: ChartProps & { scenes: Scene[] }) {
  return (
    <>
      {scenes.map((s, i) => {
        const row = Math.floor(i / 3);
        const inRow = Math.min(3, scenes.length - row * 3);
        const x = (520 - inRow * TILE_W - (inRow - 1) * 8) / 2 + (i % 3) * (TILE_W + 8);
        return (
          <g key={s.label} transform={`translate(${x} ${8 + row * (TILE_H + 8)})`}>
            <g className="s-tile" data-on={active === i} style={{ animationDelay: `${i * 90}ms` }} onPointerEnter={() => pick(i)} onClick={() => pick(i)}>
              <rect className="s-bg" width={TILE_W} height={TILE_H} rx="14" />
              <g transform="translate(0 4)">{s.art}</g>
              <text x={TILE_W / 2} y={TILE_H - 14}>
                {s.label}
              </text>
            </g>
          </g>
        );
      })}
    </>
  );
}

export const Screening = (p: ChartProps) => <Board {...p} scenes={SCREENING} />;
export const Selection = (p: ChartProps) => <Board {...p} scenes={SELECTION} />;
export const Governance = (p: ChartProps) => <Board {...p} scenes={GOVERNANCE} />;
