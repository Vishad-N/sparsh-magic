'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import './profit-word.css';

/**
 * "profit" grows into "profitable" and back, on a loop. The tail types in
 * letter by letter, the full stop slides along with it, and a rising line
 * with an arrow draws under the word. Layout never moves: the tail hangs
 * past the word instead of pushing the line.
 */
export default function ProfitWord({ word = 'profit', tail: tailText = 'able', end = '.' }: { word?: string; tail?: string; end?: string }) {
  const id = useId();
  const [on, setOn] = useState(false);
  const [still, setStill] = useState(false);
  const [m, setM] = useState({ stem: 0, tail: 0 });
  const stem = useRef<HTMLSpanElement>(null);
  const tail = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const measure = () => setM({ stem: stem.current?.offsetWidth ?? 0, tail: tail.current?.offsetWidth ?? 0 });
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    if (stem.current) ro.observe(stem.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStill(true);
      return;
    }
    let t: ReturnType<typeof setTimeout>;
    const loop = (next: boolean) => {
      t = setTimeout(() => {
        setOn(next);
        loop(!next);
      }, next ? 2200 : 4200);
    };
    loop(true);
    return () => clearTimeout(t);
  }, []);

  const w = m.stem + m.tail;
  const x = (k: number) => (w * k).toFixed(1);
  const tipX = Math.max(w - 8, 0).toFixed(1);
  const show = !still && m.stem > 0;

  return (
    <span className="pw" data-on={on}>
      <span className="pw-sr">
        {word}
        {end}
      </span>
      <span className="pw-vis" aria-hidden="true" style={{ '--tw': `${m.tail}px` } as CSSProperties}>
        <span ref={stem} className="pw-stem">
          {word}
        </span>
        <span className="pw-end">
          <span ref={tail} className="pw-tail">
            {tailText.split('').map((c, i) => (
              <span key={i} style={{ '--i': i } as CSSProperties}>
                {c}
              </span>
            ))}
          </span>
          <span className="pw-dot">{end}</span>
        </span>
        {show && (
          <svg className="pw-line" width={w} height="30" viewBox={`0 0 ${w.toFixed(1)} 30`}>
            <defs>
              <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#0F8A5F" />
                <stop offset="1" stopColor="#12B886" />
              </linearGradient>
            </defs>
            <path
              className="pw-rise"
              pathLength={100}
              stroke={`url(#${id}g)`}
              strokeDasharray={`${on ? 100 : tailText ? (m.stem / w) * 100 : 0} 100`}
              d={`M3 25 C${x(0.28)} 25 ${x(0.42)} 17 ${x(0.6)} 14 S${x(0.86)} 8 ${tipX} 6`}
            />
            <path className="pw-head" stroke="#12B886" d={`M${(Number(tipX) - 11).toFixed(1)} 0.5 L${tipX} 6 L${(Number(tipX) - 9).toFixed(1)} 13`} />
            <circle className="pw-spark" cx="3" cy="25" r="3.5" fill="#0F8A5F" />
          </svg>
        )}
      </span>
    </span>
  );
}
