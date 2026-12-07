/**
 * Hand-built SVG art for the PBTaaS page. Every colour is a theme token, so
 * switching the theme recolours the drawings too. No numbers are drawn: the
 * client has not supplied any results.
 */
import type { ReactNode } from 'react';

export const c = (n: string) => `var(--p-${n})`;
export const ink = { stroke: c('ink'), strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

export function Person({ x, y, color, s = 1, happy = true }: { x: number; y: number; color: string; s?: number; happy?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="46" rx="26" ry="6" fill={c('ink')} opacity=".14" />
      <path d="M-24 44c0-22 10-32 24-32s24 10 24 32z" fill={color} {...ink} />
      <circle cx="0" cy="-6" r="18" fill={c('surface')} {...ink} />
      <circle cx="-6" cy="-9" r="2.4" fill={c('ink')} />
      <circle cx="6" cy="-9" r="2.4" fill={c('ink')} />
      <path d={happy ? 'M-7 0q7 7 14 0' : 'M-7 3q7-6 14 0'} fill="none" {...ink} />
    </g>
  );
}

export const Spark = ({ x, y, color, d = 0 }: { x: number; y: number; color: string; d?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path className="a-twinkle" style={{ animationDelay: `${d}s` }} d="M0-12 3-3 12 0 3 3 0 12-3 3-12 0-3-3z" fill={color} />
  </g>
);

export function Scene({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg className="pbt-art lit-on-view" viewBox="0 0 400 300" role="img" aria-label={label}>
      <rect width="400" height="300" fill={c('surface')} />
      <circle cx="340" cy="46" r="86" style={{ fill: 'var(--tint)' }} opacity=".35" />
      <circle cx="40" cy="270" r="100" style={{ fill: 'var(--tint)' }} opacity=".25" />
      {children}
    </svg>
  );
}

function Freedom() {
  return (
    <Scene label="Decisions sit with three managers while the owner watches from above">
      <path className="a-draw" pathLength={1} d="M200 106v34M200 140H80v26M200 140h120v26M200 140v26" fill="none" {...ink} />
      <Person x={200} y={62} color={c('sun')} />
      {['coral', 'mint', 'sky'].map((k, i) => {
        const x = 80 + i * 120;
        return (
          <g key={k}>
            <Person x={x} y={204} color={c(k)} />
            <g className="a-bob" style={{ animationDelay: `${i * 0.4}s` }}>
              <path d={`M${x + 20} 184v-26l24 7-24 8`} fill={c('sun')} {...ink} />
            </g>
          </g>
        );
      })}
      <Spark x={284} y={74} color={c('coral')} />
      <Spark x={112} y={96} color={c('mint')} d={0.8} />
    </Scene>
  );
}

function Accountability() {
  return (
    <Scene label="Three tasks, each with a named owner, get ticked off">
      {['coral', 'mint', 'sky'].map((k, i) => (
        <g key={k} className="a-slide" style={{ animationDelay: `${i * 0.15}s` }}>
          <rect x="58" y={46 + i * 76} width="284" height="58" rx="16" fill={c('bg')} {...ink} />
          <circle cx="92" cy={75 + i * 76} r="16" fill={c(k)} {...ink} />
          <rect x="122" y={64 + i * 76} width={130 - i * 18} height="8" rx="4" fill={c('ink')} />
          <rect x="122" y={80 + i * 76} width={80 + i * 12} height="8" rx="4" fill={c('line')} />
          <rect x="292" y={60 + i * 76} width="30" height="30" rx="9" fill={c('surface')} {...ink} />
          <path
            className="a-draw"
            pathLength={1}
            style={{ animationDelay: `${0.5 + i * 0.35}s` }}
            d={`M298 ${76 + i * 76}l7 8 18-24`}
            fill="none"
            stroke={c('brand')}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      ))}
    </Scene>
  );
}

function Control() {
  return (
    <Scene label="One dashboard bringing bars, a trend line and a share ring together">
      <rect x="42" y="38" width="316" height="224" rx="20" fill={c('bg')} {...ink} />
      <path d="M42 74h316" {...ink} />
      {['coral', 'sun', 'mint'].map((k, i) => (
        <circle key={k} cx={64 + i * 18} cy="56" r="5.5" fill={c(k)} stroke={c('ink')} strokeWidth="2" />
      ))}
      {[46, 74, 62, 96, 114].map((h, i) => (
        <rect
          key={h}
          className="a-grow"
          style={{ animationDelay: `${i * 0.1}s` }}
          x={66 + i * 30}
          y={244 - h}
          width="20"
          height={h}
          rx="6"
          fill={c(['sky', 'coral', 'mint', 'sun', 'brand'][i])}
          {...ink}
        />
      ))}
      <path className="a-draw" pathLength={1} d="M70 152l32-18 30 10 30-30 38-18" fill="none" {...ink} strokeWidth={4} />
      <circle cx="288" cy="150" r="42" fill="none" stroke={c('line')} strokeWidth="18" />
      <circle className="a-spin" cx="288" cy="150" r="42" fill="none" stroke={c('brand')} strokeWidth="18" pathLength={100} strokeDasharray="62 38" />
      <rect x="246" y="214" width="84" height="10" rx="5" fill={c('ink')} />
      <rect x="258" y="232" width="60" height="8" rx="4" fill={c('line')} />
      <Spark x={352} y={36} color={c('sun')} />
    </Scene>
  );
}

function Gear({ x, y, r, color, reverse }: { x: number; y: number; r: number; color: string; reverse?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={reverse ? 'a-turn rev' : 'a-turn'}>
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x="-9" y={-r - 12} width="18" height="20" rx="5" fill={color} {...ink} transform={`rotate(${i * 45})`} />
        ))}
        <circle r={r} fill={color} {...ink} />
        <circle r={r / 3} fill={c('surface')} {...ink} />
      </g>
    </g>
  );
}

function Productivity() {
  return (
    <Scene label="Gears turn a conveyor carrying finished work, following a written process">
      <Gear x={128} y={110} r={44} color={c('sun')} />
      <Gear x={218} y={146} r={30} color={c('coral')} reverse />
      <g className="a-bob">
        <path d="M274 48h62l16 16v84h-78z" fill={c('bg')} {...ink} />
        {[78, 98, 118].map((y) => (
          <path key={y} d={`M286 ${y}l5 5 9-11M310 ${y}h28`} fill="none" {...ink} />
        ))}
      </g>
      <rect x="40" y="228" width="320" height="30" rx="15" fill={c('ink')} />
      {[62, 118, 174, 230, 286, 338].map((x) => (
        <circle key={x} cx={x} cy="243" r="8" fill={c('surface')} />
      ))}
      {['mint', 'sky', 'coral'].map((k, i) => (
        <g key={k} className="a-belt" style={{ animationDelay: `${-i * 2}s` }}>
          <rect x="60" y="192" width="38" height="34" rx="7" fill={c(k)} {...ink} />
          <path d="M79 192v12" {...ink} />
        </g>
      ))}
    </Scene>
  );
}

function Growth() {
  return (
    <Scene label="Team members step up a staircase towards a flag as the business scales">
      {['sky', 'mint', 'sun'].map((k, i) => (
        <g key={k} className="a-grow" style={{ animationDelay: `${i * 0.15}s` }}>
          <rect x={56 + i * 100} y={212 - i * 52} width="92" height={60 + i * 52} rx="12" fill={c(k)} {...ink} />
        </g>
      ))}
      <Person x={102} y={166} color={c('coral')} s={0.9} />
      <Person x={202} y={114} color={c('sky')} s={0.9} />
      <Person x={290} y={62} color={c('mint')} s={0.9} />
      <g className="a-bob">
        <path d="M340 108V26l36 14-36 14" fill={c('coral')} {...ink} />
      </g>
      <path className="a-draw" pathLength={1} d="M48 120c50-4 84-30 108-70" fill="none" stroke={c('brand')} strokeWidth="5" strokeLinecap="round" />
      <path d="M140 48h18v18" fill="none" stroke={c('brand')} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </Scene>
  );
}

export const pillarScenes = [Freedom, Accountability, Control, Productivity, Growth];

/** Plan marks: a seed that becomes a tree. Shows order, not features. */
export function PlanArt({ stage }: { stage: number }) {
  return (
    <svg className="pbt-plan-art" viewBox="0 0 120 96" aria-hidden="true">
      <path d="M30 70h60l-7 22H37z" fill={c('coral')} {...ink} />
      {stage === 0 && <ellipse className="a-bob" cx="60" cy="54" rx="10" ry="13" fill={c('sun')} {...ink} />}
      {stage > 0 && (
        <g className="a-sway">
          <path d={`M60 70V${stage === 1 ? 44 : 30}`} {...ink} />
          {stage < 3 && <path d="M60 54c-20 2-24-14-22-18 16-2 24 6 22 18zM60 48c20 2 24-14 22-18-16-2-24 6-22 18z" fill={c('mint')} {...ink} />}
          {stage === 2 && <circle cx="60" cy="22" r="13" fill={c('sun')} {...ink} />}
          {stage === 3 && (
            <>
              <path d="M60 4c17 0 20 10 18 14 14 4 12 24-2 24H44c-14 0-16-20-2-24-2-4 1-14 18-14z" fill={c('mint')} {...ink} />
              <circle cx="48" cy="28" r="5" fill={c('sun')} />
              <circle cx="70" cy="18" r="5" fill={c('sun')} />
              <circle cx="74" cy="33" r="5" fill={c('sun')} />
            </>
          )}
        </g>
      )}
    </svg>
  );
}

const ROAD = 'M90 76C190 140 250 -6 350 56s170 90 260 20';

/** Trial, then feedback, then your plan. */
export function Journey() {
  const stops = [
    { x: 90, y: 76, color: 'sun', title: 'Free trial', icon: 'M-7-12v24l20-12z' },
    { x: 350, y: 56, color: 'coral', title: 'Share feedback', icon: 'M-14-10h28v18H0l-10 8V8h-4z' },
    { x: 610, y: 76, color: 'mint', title: 'Pick a plan', icon: 'M-12 0l8 9 16-18' },
  ];
  return (
    <svg className="pbt-journey" viewBox="0 0 700 160" role="img" aria-label="Start with a free trial, share your feedback, then pick a plan">
      <path d={ROAD} fill="none" stroke={c('line')} strokeWidth="14" strokeLinecap="round" />
      <path className="a-march" d={ROAD} fill="none" stroke={c('brand')} strokeWidth="4" strokeDasharray="2 21" strokeLinecap="round" />
      {stops.map((s, i) => (
        <g key={s.title} transform={`translate(${s.x} ${s.y})`}>
          <g className="a-bob" style={{ animationDelay: `${i * 0.5}s` }}>
            <circle r="32" fill={c(s.color)} {...ink} />
            <path d={s.icon} fill="none" {...ink} />
          </g>
          <text y="66" textAnchor="middle" className="pbt-svg-label">
            {s.title}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function PaperPlane() {
  return (
    <svg className="pbt-plane" viewBox="0 0 320 180" aria-hidden="true">
      <path className="a-march" d="M10 160c70 10 130-10 120-50s-60-20-30 6 90 8 126-42" fill="none" stroke={c('brand')} strokeWidth="4" strokeDasharray="2 21" strokeLinecap="round" />
      <g className="a-bob">
        <path d="M214 76 308 20l-30 100-30-22-18 26-2-38z" fill={c('surface')} {...ink} />
        <path d="M308 20 228 86l20 12z" fill={c('sun')} {...ink} />
      </g>
      <Spark x={190} y={36} color={c('coral')} />
      <Spark x={292} y={150} color={c('mint')} d={0.7} />
    </svg>
  );
}

const MOUTHS = ['M-9 11q9-9 18 0', 'M-9 10q9-4 18 0', 'M-8 8h16', 'M-9 6q9 7 18 0', 'M-10 4q10 16 20 0z'];

export function Face({ level }: { level: number }) {
  return (
    <svg viewBox="-24 -24 48 48" aria-hidden="true">
      <circle r="21" fill={c(['coral', 'coral', 'sun', 'mint', 'mint'][level])} {...ink} />
      <circle cx="-7" cy="-5" r="2.8" fill={c('ink')} />
      <circle cx="7" cy="-5" r="2.8" fill={c('ink')} />
      <path d={MOUTHS[level]} fill={level === 4 ? c('surface') : 'none'} {...ink} />
    </svg>
  );
}
