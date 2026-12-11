/**
 * Hairline-style isometric figure: one rounded block per problem area on a shared floor.
 * A block grows by one storey for every "yes" in its area; the area being asked is drawn
 * in the accent stroke. Pointer clicks jump to an area (the area buttons are the
 * keyboard route, so the drawing itself is hidden from assistive tech).
 */

const COS = Math.cos(Math.PI / 6);
const iso = (x: number, y: number, z: number): [number, number] => [(x - y) * COS, (x + y) * 0.5 - z];

const SIZE = 54; // block footprint
const GAP = 22;
const BASE = 14; // height with no problems
const STOREY = 13;
const R = 11; // corner radius

/** Points around a rounded square, counter-clockwise, starting at the back corner. */
function ring(x: number, y: number, w: number, d: number, r: number) {
  const pts: [number, number][] = [];
  const corners: [number, number, number][] = [
    [x + r, y + r, 180],
    [x + w - r, y + r, 270],
    [x + w - r, y + d - r, 0],
    [x + r, y + d - r, 90],
  ];
  for (const [cx, cy, from] of corners) {
    for (let i = 0; i <= 6; i++) {
      const a = ((from + i * 15) * Math.PI) / 180;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  }
  return pts;
}

const path = (pts: [number, number][], closed = true) =>
  `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}${closed ? 'Z' : ''}`;

/** A rounded prism as two paths: the outer silhouette and the top face. */
function prism(x: number, y: number, w: number, d: number, r: number, h: number) {
  const pts = ring(x, y, w, d, r);
  const top = pts.map(([px, py]) => iso(px, py, h));
  const floor = pts.map(([px, py]) => iso(px, py, 0));
  // leftmost and rightmost points of the projection split the near side from the far side
  let left = 0;
  let right = 0;
  floor.forEach((p, i) => {
    if (p[0] < floor[left][0]) left = i;
    if (p[0] > floor[right][0]) right = i;
  });
  const walk = (list: [number, number][], from: number, to: number) => {
    const out: [number, number][] = [];
    for (let i = from; ; i = (i + 1) % list.length) {
      out.push(list[i]);
      if (i === to) return out;
    }
  };
  return { side: path([...walk(floor, right, left), ...walk(top, left, right)]), top: path(top) };
}

// back to front, so nearer blocks paint over farther ones
const SPOTS = [0, 1, 2, 3, 4, 5].map((i) => ({ i, x: (i % 3) * (SIZE + GAP), y: Math.floor(i / 3) * (SIZE + GAP) }));
const PAINT = [...SPOTS].sort((a, b) => a.x + a.y - (b.x + b.y));
const FLOOR = prism(-GAP, -GAP, 3 * SIZE + 4 * GAP, 2 * SIZE + 3 * GAP, 24, 0).top;

export default function LeakMap({ counts, active, onPick }: { counts: number[]; active: number; onPick: (i: number) => void }) {
  return (
    <svg className="lm" viewBox="-156 -112 378 308" aria-hidden="true">
      <path className="lm-floor" d={FLOOR} />
      {PAINT.map(({ i, x, y }) => {
        const shape = prism(x, y, SIZE, SIZE, R, BASE + counts[i] * STOREY);
        const inner = prism(x + 9, y + 9, SIZE - 18, SIZE - 18, R - 5, BASE + counts[i] * STOREY).top;
        return (
          <g key={i} className="lm-block" data-active={active === i} data-leak={counts[i] > 0} onClick={() => onPick(i)}>
            <path className="lm-side" d={shape.side} style={{ d: `path("${shape.side}")` }} />
            <path className="lm-top" d={shape.top} style={{ d: `path("${shape.top}")` }} />
            <path className="lm-inner" d={inner} style={{ d: `path("${inner}")` }} />
          </g>
        );
      })}
    </svg>
  );
}
