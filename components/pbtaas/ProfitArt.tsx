/** "It knows its number, it owns its number, and it hits its number." */
export function NumberArt() {
  return (
    <svg className="pa pa-num" viewBox="0 0 520 330" aria-hidden="true">
      <circle className="pa-ring" cx="150" cy="165" r="118" />
      <circle className="pa-arc" cx="150" cy="165" r="118" pathLength={1} transform="rotate(-90 150 165)" />
      <circle className="pa-ring thin" cx="150" cy="165" r="84" />
      <circle className="pa-rose" cx="150" cy="165" r="50" />
      <circle className="pa-white" cx="150" cy="165" r="24" />
      <circle className="pa-rose" cx="150" cy="165" r="9" />
      {['Knows its number', 'Owns its number', 'Hits its number'].map((t, i) => (
        <g key={t} className="pa-step" style={{ ['--i' as string]: i }} transform={`translate(0 ${i * 86})`}>
          <rect className="pa-chip" x="296" y="45" width="222" height="64" rx="20" />
          <circle className="pa-green" cx="331" cy="77" r="17" />
          <path className="pa-check" d="M323 77l6 6 11-12" />
          <text x="360" y="83">{t}</text>
        </g>
      ))}
    </svg>
  );
}

/** "A journey your team walks while doing its regular work." */
export function JourneyArt() {
  const stops = [
    ['Accounts', 92, 318],
    ['Dispatch', 210, 238],
    ['HR', 322, 164],
    ['Customer service', 424, 82],
  ] as const;
  const d = 'M32 368C70 368 52 318 92 318S160 238 210 238 270 164 322 164 370 82 424 82';
  return (
    <svg className="pa pa-road" viewBox="0 0 520 400" aria-hidden="true">
      <path className="pa-track" d={d} />
      <path className="pa-walk" d={d} pathLength={1} />
      {stops.map(([name, x, y], i) => {
        const w = name.length * 8.6 + 34;
        const cx = Math.min(x, 516 - w / 2);
        return (
          <g key={name} className="pa-stop" style={{ ['--i' as string]: i }}>
            <circle className="pa-white edge" cx={x} cy={y} r="19" />
            <path className="pa-check dark" d={`M${x - 8} ${y}l6 6 11-12`} />
            <rect className="pa-chip" x={cx - w / 2} y={y - 74} width={w} height="38" rx="19" />
            <text x={cx} y={y - 49} textAnchor="middle">{name}</text>
          </g>
        );
      })}
    </svg>
  );
}
