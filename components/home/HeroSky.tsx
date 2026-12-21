'use client';

import { useEffect, useRef } from 'react';
import './hero-sky.css';

/* flowing lines that repeat every 600 units, so sliding one by 600 loops without a jump */
function threads(count: number, y: number, amp: number, gap: number, phase: number) {
  return Array.from({ length: count }, (_, i) => {
    const t = i / count;
    let d = '';
    for (let x = 0; x <= 2400; x += 20) {
      const a = (x / 600) * Math.PI * 2;
      const v = y + i * gap + Math.sin(a + phase + t * 2.4) * amp * (0.55 + t * 0.45) + Math.sin(a * 2 + t * 5) * amp * 0.18;
      d += `${x ? 'L' : 'M'}${x} ${v.toFixed(1)}`;
    }
    return d;
  });
}

const BACK = threads(14, 250, 90, 9, 0);
const FRONT = threads(10, 420, 70, 11, 2.2);

/** Living backdrop for the home hero: aurora light, flowing threads, a grid that wakes under the pointer. */
export default function HeroSky() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    host.addEventListener('pointermove', move);
    return () => host.removeEventListener('pointermove', move);
  }, []);

  return (
    <div className="sky" ref={ref} aria-hidden="true">
      <span className="sky-glow teal" />
      <span className="sky-glow rose" />
      <span className="sky-glow blue" />
      <span className="sky-grid" />
      <svg className="sky-lines" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="sky-a" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="600" y2="0" spreadMethod="reflect">
            <stop offset="0" className="s1" />
            <stop offset="1" className="s2" />
          </linearGradient>
          <linearGradient id="sky-b" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="600" y2="0" spreadMethod="reflect">
            <stop offset="0" className="s3" />
            <stop offset="1" className="s1" />
          </linearGradient>
        </defs>
        <g className="run slow" stroke="url(#sky-a)">
          {BACK.map((d) => (
            <path key={d.slice(0, 24)} d={d} />
          ))}
        </g>
        <g className="run fast" stroke="url(#sky-b)">
          {FRONT.map((d) => (
            <path key={d.slice(0, 24)} d={d} />
          ))}
        </g>
      </svg>
    </div>
  );
}
