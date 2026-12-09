'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import './hero-life.css';

/* Mist and birds over the landscape photo. Each layer slides against the pointer by its own depth. */
/* Mist bands sit on the horizon (y is a share of the photo's height). Each slides against the pointer by its depth. */
const MIST = [
  { y: 47, h: 16, d: 0.6, drift: 90, o: 0.5, dur: 95 },
  { y: 53, h: 20, d: 1.1, drift: 150, o: 0.62, dur: 120 },
  { y: 60, h: 24, d: 1.8, drift: 210, o: 0.55, dur: 150 },
  { y: 70, h: 20, d: 2.6, drift: 260, o: 0.4, dur: 180 },
];
const BIRDS = [
  { y: 16, d: 1.3, fly: 38, delay: 0, size: 1 },
  { y: 21, d: 1.6, fly: 46, delay: -9, size: 0.8 },
  { y: 13, d: 1.0, fly: 52, delay: -21, size: 0.65 },
  { y: 27, d: 2.1, fly: 34, delay: -15, size: 1.2 },
];

export default function HeroLife() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const hero = el?.closest('section');
    if (!el || !hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(pointer: fine)').matches) return;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let frame = 0;
    const tick = () => {
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      hero.style.setProperty('--mx', x.toFixed(4));
      hero.style.setProperty('--my', y.toFixed(4));
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      frame ||= requestAnimationFrame(tick);
    };
    const leave = () => {
      tx = 0;
      ty = 0;
      frame ||= requestAnimationFrame(tick);
    };
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div className="hl" ref={root} aria-hidden="true">
      <div className="hl-photo">
        {MIST.map((m, i) => (
          <div key={i} className="hl-layer hl-mist-wrap" style={{ top: `${m.y}%`, height: `${m.h}%`, '--d': m.d } as CSSProperties}>
            <div className="hl-mist" style={{ '--drift': `${m.drift}px`, '--dur': `${m.dur}s`, '--o': m.o, animationDelay: `${-i * 17}s` } as CSSProperties} />
          </div>
        ))}
      </div>
      {BIRDS.map((b, i) => (
        <div key={i} className="hl-layer" style={{ top: `${b.y}%`, left: 0, '--d': b.d } as CSSProperties}>
          <div className="hl-fly" style={{ animationDuration: `${b.fly}s`, animationDelay: `${b.delay}s` }}>
            <svg viewBox="0 0 32 14" width={34 * b.size} height={15 * b.size}>
              <path className="hl-wing" d="M1 9q7-11 15 0q8-11 15 0" style={{ animationDelay: `${-i * 0.27}s` }} />
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}
