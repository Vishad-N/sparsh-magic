/* one line per the Sparsh Magic System pillar: tangled in Chaos, rising together with the Sparsh Magic System */
const PILLARS = [0, 1, 2, 3, 4, 5, 6];
const STEPS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

/** Smooth path through nine points spread across a 1600 x 360 box. */
function path(y: (step: number) => number) {
  const pts = STEPS.map((s) => [s * 200, Math.round(y(s))]);
  return pts.slice(1).reduce((d, [x, py], i) => {
    const [px, ppy] = pts[i];
    return `${d} C${px + 100} ${ppy} ${x - 100} ${py} ${x} ${py}`;
  }, `M${pts[0][0]} ${pts[0][1]}`);
}

const TANGLED = PILLARS.map((p) => path((s) => 220 + Math.sin(s * (1.7 + p * 0.23) + p * 2.1) * (50 + p * 7)));
const ALIGNED = PILLARS.map((p) => path((s) => 150 + p * 26 - Math.pow(s / 8, 1.6) * 130));

export default function HeroLines() {
  return (
    <svg className="hm-lines" viewBox="0 0 1600 360" preserveAspectRatio="none" aria-hidden="true">
      <g className="tangled">
        {TANGLED.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <g className="aligned">
        {ALIGNED.map((d, i) => (
          <path key={i} d={d} style={{ transitionDelay: `${i * 70}ms` }} />
        ))}
      </g>
    </svg>
  );
}
