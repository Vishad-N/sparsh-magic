'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import ControlPanel from './ControlPanel';
import './hero-stage.css';

/* each note is the same piece of work, before and after (example team) */
const NOTES = [
  { before: 'Dispatch gone?', after: 'Dispatch sent', depth: 34 },
  { before: 'Who has the complaint?', after: 'Complaint closed', depth: 46 },
  { before: 'Reminder: stock count', after: 'Stock count posted', depth: 26 },
];

const RINGS = [0, 1, 2, 3, 4, 5, 6];
/* how far each ring sits out of line before MAP49 */
const DRIFT = [23, -31, 12, 41, -17, -44, 29];

/**
 * The hero's right side in depth layers: 49 checkpoint dots, the tilting
 * control panel, and work notes in front. All follow the mouse by depth.
 */
export default function HeroStage() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = ref.current?.closest('section');
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    const frame = () => {
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      hero.style.setProperty('--px', x.toFixed(4));
      hero.style.setProperty('--py', y.toFixed(4));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(frame) : 0;
    };
    const aim = (nx: number, ny: number) => {
      tx = nx;
      ty = ny;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      aim(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const leave = () => aim(0, 0);
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div className="hs" ref={ref}>
      <svg className="hs-orbit" viewBox="-420 -420 840 840" aria-hidden="true">
        {RINGS.map((ring) => {
          const r = 246 + ring * 27;
          return (
            <g key={ring} style={{ '--drift': `${DRIFT[ring]}deg`, '--i': ring } as CSSProperties}>
              <circle className="path" r={r} />
              {RINGS.map((spoke) => {
                const a = (spoke / 7) * Math.PI * 2 - Math.PI / 2;
                return <circle className="dot" key={spoke} cx={(Math.cos(a) * r).toFixed(2)} cy={(Math.sin(a) * r).toFixed(2)} r={5} />;
              })}
            </g>
          );
        })}
      </svg>

      <div className="hs-tilt">
        <ControlPanel />
      </div>

      <ul className="hs-notes" aria-hidden="true">
        {NOTES.map((n, i) => (
          <li key={n.after} style={{ '--depth': `${n.depth}px`, '--i': i } as CSSProperties}>
            <span>
              <b className="before">{n.before}</b>
              <b className="after">{n.after}</b>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
