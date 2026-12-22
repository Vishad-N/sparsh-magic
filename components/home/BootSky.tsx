/**
 * The intro's backdrop: streams run in from every edge of the screen to the
 * scanner in the middle. Rose while the problems are found, mint once fixed.
 */
const STREAMS = [
  'M-40 90C260 80 420 420 800 470',
  'M-40 330C220 300 470 520 800 470',
  'M-40 640C280 700 460 420 800 470',
  'M-40 860C300 820 520 600 800 470',
  'M360 -40C340 190 700 260 800 470',
  'M1220 -40C1260 200 900 260 800 470',
  'M1640 110C1340 90 1180 420 800 470',
  'M1640 360C1380 320 1130 540 800 470',
  'M1640 650C1320 710 1140 420 800 470',
  'M1640 870C1300 830 1080 600 800 470',
  'M420 940C400 720 720 700 800 470',
  'M1180 940C1210 720 880 690 800 470',
];

/* loose pieces drifting on the pull: x, y, size, shape */
const BITS = [
  [120, 190, 16, 'plus'],
  [250, 520, 11, 'ring'],
  [130, 760, 18, 'tri'],
  [520, 110, 9, 'ring'],
  [1090, 96, 15, 'tri'],
  [1470, 230, 12, 'ring'],
  [1360, 530, 17, 'plus'],
  [1500, 770, 10, 'ring'],
  [690, 840, 13, 'plus'],
  [950, 815, 14, 'tri'],
] as const;

const shape = (kind: string, s: number) =>
  kind === 'plus' ? `M${-s} 0H${s}M0 ${-s}V${s}` : kind === 'tri' ? `M0 ${-s}L${s} ${s * 0.75}H${-s}Z` : `M${-s} 0a${s} ${s} 0 1 0 ${2 * s} 0a${s} ${s} 0 1 0 ${-2 * s} 0`;

export default function BootSky() {
  return (
    <svg className="boot-sky" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id="boot-dots" width="38" height="38" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.3" className="bs-dot" />
        </pattern>
        <radialGradient id="boot-fall">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="boot-mask">
          <ellipse cx="800" cy="470" rx="860" ry="520" fill="url(#boot-fall)" />
        </mask>
      </defs>
      <rect width="1600" height="900" fill="url(#boot-dots)" mask="url(#boot-mask)" />

      <g className="bs-orbits">
        <ellipse cx="800" cy="470" rx="430" ry="260" />
        <ellipse cx="800" cy="470" rx="620" ry="370" />
        <ellipse cx="800" cy="470" rx="810" ry="480" />
      </g>

      {(['err', 'ok'] as const).map((tone) => (
        <g key={tone} className={`bs-streams ${tone}`}>
          {STREAMS.map((d, i) => (
            <g key={d} style={{ ['--i' as string]: i }}>
              <path className="bs-line" d={d} />
              <path className="bs-flow" d={d} pathLength={100} />
            </g>
          ))}
        </g>
      ))}

      <g className="bs-bits">
        {BITS.map(([x, y, s, kind], i) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <path d={shape(kind, s)} style={{ ['--i' as string]: i }} />
          </g>
        ))}
      </g>
    </svg>
  );
}
