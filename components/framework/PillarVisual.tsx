import './pillar-visual.css';

/*
 * One animated scene per pillar, drawn from what the pillar installs:
 * clarity = a role scorecard aimed at a target, ownership = one task to one owner,
 * rhythm = daily/weekly/monthly cadences orbiting one clock, metrics = a one-page monitor,
 * problem-solving = a problem split into options with one recommended, growth = a skill ladder,
 * rewards = recognition landing on the top result. Pure SVG + CSS, transform/opacity only.
 */

function Clarity() {
  return (
    <>
      <rect className="pv-card" x="26" y="20" width="196" height="120" rx="14" />
      <rect className="pv-fill-deep" x="42" y="36" width="64" height="8" rx="4" />
      <rect className="pv-fill-faint" x="112" y="36" width="34" height="8" rx="4" />
      {[0, 1, 2].map((i) => (
        <g key={i} style={{ ['--d' as string]: `${i * 0.7}s` }}>
          <circle className="pv-ring-teal" cx="58" cy={68 + i * 28} r="10" />
          <path className="pv-check" d={`M53 ${68 + i * 28}l4 4 7-8`} pathLength="100" />
          <rect className="pv-line-grow pv-fill-ink" x="78" y={64 + i * 28} width={[124, 100, 112][i]} height="7" rx="3.5" />
          <rect className="pv-fill-faint" x="78" y={75 + i * 28} width={[70, 82, 58][i]} height="4" rx="2" />
        </g>
      ))}
      <g className="pv-target">
        <circle className="pv-ripple" cx="288" cy="80" r="20" />
        <circle className="pv-ripple r2" cx="288" cy="80" r="20" />
        <circle className="pv-stroke-teal" cx="288" cy="80" r="52" />
        <circle className="pv-stroke-teal" cx="288" cy="80" r="36" />
        <circle className="pv-stroke-teal" cx="288" cy="80" r="20" />
        <circle className="pv-fill-magenta pv-pop" cx="288" cy="80" r="8" />
      </g>
      <path className="pv-dart" d="M334 34L292 76" pathLength="100" />
    </>
  );
}

const OWNERS = [30, 66, 102, 138];
function Ownership() {
  return (
    <>
      {OWNERS.map((y, i) => (
        <g key={y} style={{ ['--d' as string]: `${i * 0.55}s` }}>
          <rect className="pv-card" x="28" y={y - 13} width="96" height="26" rx="9" />
          <rect className="pv-fill-faint" x="40" y={y - 6} width={[54, 62, 48, 58][i]} height="5" rx="2.5" />
          <rect className="pv-fill-faint" x="40" y={y + 3} width="30" height="3" rx="1.5" />
          <line className="pv-link" x1="126" y1={y} x2="285" y2={y} />
          <circle className="pv-run" cx="126" cy={y} r="4.5" />
          <g className="pv-owner">
            <circle className="pv-card" cx="300" cy={y} r="14" />
            <circle className={i % 2 ? 'pv-fill-blue' : 'pv-fill-teal'} cx="300" cy={y - 3} r="4.2" />
            <path className={i % 2 ? 'pv-fill-blue' : 'pv-fill-teal'} d={`M292 ${y + 8}a8 6.5 0 0116 0z`} />
            <circle className="pv-owner-ring" cx="300" cy={y} r="14" />
          </g>
        </g>
      ))}
    </>
  );
}

function Rhythm() {
  return (
    <>
      <circle className="pv-orbit" cx="180" cy="80" r="28" />
      <circle className="pv-orbit" cx="180" cy="80" r="50" />
      <circle className="pv-orbit" cx="180" cy="80" r="70" />
      <g className="pv-spin s1"><circle className="pv-fill-mint" cx="180" cy="52" r="5" /></g>
      <g className="pv-spin s2"><circle className="pv-fill-teal" cx="180" cy="30" r="6" /></g>
      <g className="pv-spin s3"><circle className="pv-fill-magenta" cx="180" cy="10" r="6.5" /></g>
      <circle className="pv-fill-deep" cx="180" cy="80" r="17" />
      <line className="pv-hand h1" x1="180" y1="80" x2="180" y2="69" />
      <line className="pv-hand h2" x1="180" y1="80" x2="180" y2="73" />
      {[['Daily', 56, 'a'], ['Weekly', 80, 'b'], ['Monthly', 104, 'c']].map(([t, y, c]) => (
        <g key={t as string}>
          <rect className="pv-card" x="30" y={(y as number) - 10} width="74" height="20" rx="10" />
          <circle className={`pv-blink ${c}`} cx="44" cy={y as number} r="4" />
          <rect className="pv-fill-faint" x="54" y={(y as number) - 2.5} width={[38, 30, 36][['Daily', 'Weekly', 'Monthly'].indexOf(t as string)]} height="5" rx="2.5" />
        </g>
      ))}
      {[56, 80, 104].map((y, i) => (
        <g key={y}>
          <rect className="pv-card" x="256" y={y - 10} width="74" height="20" rx="10" />
          <path className={`pv-check blinkc c${i}`} d={`M270 ${y}l4 4 7-8`} pathLength="100" />
          <rect className="pv-fill-faint" x="288" y={y - 2.5} width="30" height="5" rx="2.5" />
        </g>
      ))}
    </>
  );
}

const BARS = [22, 34, 28, 46, 38, 56];
function Metrics() {
  return (
    <>
      <rect className="pv-card" x="46" y="14" width="268" height="132" rx="14" />
      <circle className="pv-fill-faint" cx="62" cy="28" r="3.5" />
      <circle className="pv-fill-faint" cx="73" cy="28" r="3.5" />
      <circle className="pv-fill-faint" cx="84" cy="28" r="3.5" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} style={{ ['--d' as string]: `${i * 0.25}s` }}>
          <rect className="pv-tile" x={62 + i * 62} y="42" width="54" height="28" rx="8" />
          <rect className="pv-fill-faint" x={70 + i * 62} y="50" width="22" height="3.5" rx="1.75" />
          <rect className="pv-fill-ink pv-num" x={70 + i * 62} y="58" width={[30, 24, 34, 28][i]} height="6" rx="3" />
        </g>
      ))}
      {BARS.map((h, i) => (
        <rect key={i} className="pv-bar" style={{ ['--d' as string]: `${i * 0.12}s` }} x={66 + i * 24} y={134 - h} width="15" height={h} rx="4" />
      ))}
      <path className="pv-spark" d="M214 124L236 106L256 112L278 88L298 70" pathLength="100" />
      <circle className="pv-spark-dot" cx="298" cy="70" r="5" />
      <circle className="pv-spark-halo" cx="298" cy="70" r="5" />
    </>
  );
}

const SPLIT_A = 'M64 80C120 80 130 40 196 40';
const SPLIT_B = 'M64 80C120 80 130 120 196 120';
function Solving() {
  return (
    <>
      <path className="pv-link" d={SPLIT_B} />
      <path className="pv-link pv-link-a" d={SPLIT_A} pathLength="100" />
      <path className="pv-link" d="M262 40H304" />
      <g className="pv-problem">
        <circle className="pv-halo" cx="46" cy="80" r="18" />
        <circle className="pv-fill-magenta" cx="46" cy="80" r="16" />
        <path className="pv-bang" d="M46 72v9M46 87v.5" />
      </g>
      <g className="pv-opt a">
        <rect className="pv-card" x="196" y="22" width="68" height="36" rx="10" />
        <rect className="pv-fill-deep" x="206" y="32" width="30" height="5" rx="2.5" />
        <rect className="pv-fill-faint" x="206" y="42" width="46" height="4" rx="2" />
      </g>
      <g className="pv-opt b">
        <rect className="pv-card" x="196" y="102" width="68" height="36" rx="10" />
        <rect className="pv-fill-faint" x="206" y="112" width="30" height="5" rx="2.5" />
        <rect className="pv-fill-faint" x="206" y="122" width="46" height="4" rx="2" />
      </g>
      <g className="pv-decide">
        <circle className="pv-fill-teal" cx="324" cy="40" r="16" />
        <path className="pv-check white" d="M316 40l5.5 5.5 10-11" pathLength="100" />
      </g>
      <circle className="pv-trav" cx="0" cy="0" r="5" />
    </>
  );
}

function Growth() {
  const tops = [122, 104, 86, 68, 50];
  return (
    <>
      {tops.map((t, i) => (
        <rect key={i} className="pv-step" style={{ ['--i' as string]: i }} x={34 + i * 56} y={t} width="52" height={142 - t} rx="7" />
      ))}
      <g className="pv-climber">
        <circle className="pv-fill-magenta" cx="60" cy="97" r="6.5" />
        <path className="pv-fill-deep" d="M49 121a11 13 0 0122 0z" />
      </g>
      <g className="pv-flag">
        <line className="pv-pole" x1="304" y1="50" x2="304" y2="20" />
        <path className="pv-fill-teal" d="M304 20l20 6-20 6z" />
      </g>
      {[0, 1, 2].map((i) => (
        <circle key={i} className="pv-spk" style={{ ['--d' as string]: `${i * 0.5}s` }} cx={90 + i * 40} cy={36 + (i % 2) * 16} r="2.5" />
      ))}
    </>
  );
}

const RW = [38, 58, 84, 48, 66];
function Rewards() {
  return (
    <>
      <line className="pv-base" x1="30" y1="138" x2="330" y2="138" />
      {RW.map((h, i) => (
        <g key={i}>
          <rect className={i === 2 ? 'pv-bar top' : 'pv-bar dim'} style={{ ['--d' as string]: `${i * 0.1}s` }} x={46 + i * 56} y={138 - h} width="38" height={h} rx="8" />
        </g>
      ))}
      <g className="pv-star">
        <path className="pv-fill-magenta" d="M177 14l4.6 9.4 10.4 1.5-7.5 7.3 1.8 10.3-9.3-4.9-9.3 4.9 1.8-10.3-7.5-7.3 10.4-1.5z" />
      </g>
      <g className="pv-coins">
        <circle className="pv-coin" cx="146" cy="58" r="6" />
        <circle className="pv-coin c2" cx="208" cy="58" r="6" />
        <circle className="pv-coin c3" cx="177" cy="58" r="5" />
      </g>
      <circle className="pv-burst" cx="177" cy="29" r="14" />
    </>
  );
}

const SCENES: Record<string, () => JSX.Element> = {
  clarity: Clarity,
  ownership: Ownership,
  rhythm: Rhythm,
  metrics: Metrics,
  solving: Solving,
  growth: Growth,
  rewards: Rewards,
};

export default function PillarVisual({ id }: { id: string }) {
  const Scene = SCENES[id];
  if (!Scene) return null;
  return (
    <svg className={`pv pv-${id}`} viewBox="0 0 360 160" role="img" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
      <Scene />
    </svg>
  );
}
