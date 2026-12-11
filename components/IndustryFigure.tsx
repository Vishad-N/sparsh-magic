'use client';

import { useEffect, useRef, useState } from 'react';

/** Illustrative column heights: uneven today, one standard with the system. No values are shown. */
const TODAY = [72, 32, 96, 46, 58];
const STANDARD = 76;
const SIZE = 34;
const STEP = 50;

const iso = (x: number, y: number, z: number) => `${((x - y) * 0.866).toFixed(1)},${((x + y) * 0.5 - z).toFixed(1)}`;
const face = (...pts: [number, number, number][]) => `M${pts.map((p) => iso(...p)).join('L')}Z`;

/** A box standing on the floor, drawn as its three visible faces. */
function Box({ x0, x1, y0, y1, z0, z1 }: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }) {
  return (
    <>
      <path className="front" d={face([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1])} />
      <path className="side" d={face([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1])} />
      <path className="top" d={face([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1])} />
    </>
  );
}

/**
 * One column per number the business watches. Switching from "Today" to
 * "With the system" brings every column up or down to the same line.
 */
export default function IndustryFigure({ pain, outcome, kpis }: { pain: string; outcome: string; kpis: string[] }) {
  const names = kpis.slice(0, TODAY.length);
  const [fixed, setFixed] = useState(false);
  const [lit, setLit] = useState<number | null>(null);
  const [heights, setHeights] = useState(() => names.map((_, i) => TODAY[i]));
  const current = useRef(heights);
  const touched = useRef(false);

  // show the change once on its own, unless the visitor got there first or prefers no motion
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => !touched.current && setFixed(true), 2600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const from = current.current;
    const to = from.map((_, i) => (fixed ? STANDARD : TODAY[i]));
    const length = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700;
    let frame = 0;
    let start = 0;
    const tick = (now: number) => {
      start ||= now;
      const t = length ? Math.min(1, (now - start) / length) : 1;
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      current.current = from.map((h, i) => h + (to[i] - h) * eased);
      setHeights(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [fixed]);

  const end = names.length * STEP - (STEP - SIZE) + 14;
  const left = -(SIZE + 14) * 0.866 - 8;
  const width = (end + 14) * 0.866 + 8 - left;

  return (
    <figure className="if" data-fixed={fixed}>
      <fieldset className="if-switch">
        <legend>Show how the work runs</legend>
        {[false, true].map((value) => (
          <label key={String(value)}>
            <input
              type="radio"
              name="if-state"
              checked={fixed === value}
              onChange={() => {
                touched.current = true;
                setFixed(value);
              }}
            />
            <span>{value ? 'With the system' : 'Today'}</span>
          </label>
        ))}
      </fieldset>

      <svg viewBox={`${left} -112 ${width} ${(end + SIZE + 14) * 0.5 + 126}`} aria-hidden="true">
        <g className="floor">
          <Box x0={-14} x1={end} y0={-14} y1={SIZE + 14} z0={-10} z1={0} />
        </g>
        {names.map((name, i) => (
          <g key={name} className="col" data-low={!fixed && TODAY[i] < STANDARD} data-lit={lit === i}>
            <Box x0={i * STEP} x1={i * STEP + SIZE} y0={0} y1={SIZE} z0={0} z1={heights[i]} />
          </g>
        ))}
        <path className="standard" d={`M${iso(-14, SIZE, STANDARD)}L${iso(end, SIZE, STANDARD)}`} />
      </svg>

      <figcaption aria-live="polite">{fixed ? outcome : pain}</figcaption>

      <ul className="if-kpis" aria-label="Numbers you watch">
        {names.map((name, i) => (
          <li key={name}>
            <button
              type="button"
              aria-pressed={lit === i}
              onClick={() => setLit(lit === i ? null : i)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setLit(i)}
              onPointerLeave={(e) => e.pointerType === 'mouse' && setLit(null)}
            >
              {name}
            </button>
          </li>
        ))}
      </ul>
    </figure>
  );
}
