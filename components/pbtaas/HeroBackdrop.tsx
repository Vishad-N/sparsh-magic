'use client';

import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';

/**
 * Layered parallax backdrop for the PBTaaS hero.
 * The flowing ribbon and the grabbable shapes adapt two ideas from Kokonut UI
 * (Background Paths and Shape Hero, MIT, © 2025 kokonutUI), rewritten here
 * without Tailwind or Motion.
 */

/* 24x24 line glyphs drawn from the page's subject. */
const GLYPHS = {
  gear: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  chart: 'M4 20V11M10 20V4M16 20v-6M2 20h20',
  check: 'M5 4h14v16H5zM8 12l3 3 5-6',
  flag: 'M6 22V3l13 4-13 5',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c1 1 1 2 1 2h6s0-1 1-2A6 6 0 0 0 12 3z',
  chat: 'M4 5h16v11H11l-5 4v-4H4z',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
};

/* left %, top %, size px */
const OUTLINES: [keyof typeof GLYPHS, number, number, number][] = [
  ['gear', 3, 10, 64],
  ['chart', 14, 4, 40],
  ['check', 27, 8, 34],
  ['bulb', 40, 3, 46],
  ['target', 50, 14, 36],
  ['calendar', 59, 4, 32],
  ['flag', 91, 8, 44],
  ['chat', 95, 44, 52],
  ['gear', 85, 84, 70],
  ['chart', 66, 91, 38],
  ['check', 46, 86, 52],
  ['bulb', 31, 92, 34],
  ['target', 19, 85, 56],
  ['chat', 2, 68, 40],
  ['calendar', 49, 55, 34],
  ['flag', 3, 40, 30],
];

type Kind = 'ball' | 'ring' | 'pill' | 'triangle' | 'square' | 'squiggle' | 'star' | 'plus';

const SHAPES: Record<Kind, string> = {
  ball: 'M24 4a20 20 0 1 1 0 40 20 20 0 0 1 0-40z',
  ring: 'M24 4a20 20 0 1 1 0 40 20 20 0 0 1 0-40zm0 12a8 8 0 1 0 0 16 8 8 0 0 0 0-16z',
  pill: 'M14 14h20a10 10 0 0 1 0 20H14a10 10 0 0 1 0-20z',
  triangle: 'M24 6l20 34H4z',
  square: 'M8 8h32v32H8z',
  squiggle: 'M3 30c6-20 12-20 18-8s12 12 18-8l7 5c-9 26-20 26-27 14-5-9-6-8-9 2z',
  star: 'M24 3l6 14 15 2-11 10 3 15-13-8-13 8 3-15L3 19l15-2z',
  plus: 'M18 5h12v13h13v12H30v13H18V30H5V18h13z',
};

/* kind, colour, left %, top %, size px, tilt deg */
const PIECES: [Kind, string, number, number, number, number][] = [
  ['ball', 'coral', 1, 24, 30, 0],
  ['star', 'sun', 61, 6, 34, 12],
  ['pill', 'mint', 45, 24, 52, -28],
  ['plus', 'sky', 93, 25, 30, 15],
  ['triangle', 'sun', 89, 66, 48, -18],
  ['squiggle', 'coral', 72, 6, 62, 8],
  ['ring', 'mint', 4, 82, 58, 0],
  ['square', 'sky', 38, 80, 28, 22],
  ['ball', 'sun', 57, 88, 20, 0],
  ['squiggle', 'mint', 75, 87, 56, -12],
  ['plus', 'coral', 15, 90, 24, 0],
  ['star', 'sky', 94, 86, 30, -10],
  ['triangle', 'mint', 54, 12, 22, 30],
  ['ball', 'sky', 52, 70, 16, 0],
];

/** Grab a shape and drop it anywhere in the hero. */
function drag(e: ReactPointerEvent<HTMLSpanElement>) {
  const el = e.currentTarget;
  el.setPointerCapture(e.pointerId);
  const ox = e.clientX - Number(el.dataset.x ?? 0);
  const oy = e.clientY - Number(el.dataset.y ?? 0);
  const move = (ev: PointerEvent) => {
    el.dataset.x = String(ev.clientX - ox);
    el.dataset.y = String(ev.clientY - oy);
    el.style.translate = `${el.dataset.x}px ${el.dataset.y}px`;
  };
  const up = () => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
}

export default function HeroBackdrop() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    let mx = 0;
    let my = 0;
    const paint = () => {
      raf = 0;
      el.style.setProperty('--mx', mx.toFixed(3));
      el.style.setProperty('--my', my.toFixed(3));
      el.style.setProperty('--sy', String(Math.min(window.scrollY, 900)));
    };
    const queue = () => {
      raf ||= requestAnimationFrame(paint);
    };
    const pointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      queue();
    };
    window.addEventListener('pointermove', pointer, { passive: true });
    window.addEventListener('scroll', queue, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', pointer);
      window.removeEventListener('scroll', queue);
    };
  }, []);

  return (
    <div className="pbt-bg" ref={root} aria-hidden="true">
      <div className="pbt-aurora">
        <i />
        <i />
        <i />
      </div>
      <div className="pbt-layer dots" />

      <svg className="pbt-layer ribbon" viewBox="0 0 1440 700" preserveAspectRatio="xMidYMid slice">
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            d={`M-80 ${380 + i * 22}C240 ${140 + i * 30} 520 ${720 - i * 14} 820 ${400 + i * 8}S1260 ${40 + i * 26} 1520 ${190 + i * 20}`}
            pathLength={100}
            style={{ opacity: 0.07 + i * 0.012, animationDelay: `${-i * 0.9}s` }}
          />
        ))}
      </svg>

      <div className="pbt-layer outlines">
        {OUTLINES.map(([g, x, y, s], i) => (
          <svg key={i} viewBox="0 0 24 24" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${-i * 0.7}s` }}>
            <path d={GLYPHS[g]} />
          </svg>
        ))}
      </div>

      <div className="pbt-layer pieces">
        {PIECES.map(([kind, color, x, y, s, tilt], i) => (
          <span key={i} className={y >= 66 ? 'pbt-piece low' : 'pbt-piece'} style={{ left: `${x}%`, top: `${y}%`, width: s, height: s }} onPointerDown={drag}>
            <svg viewBox="0 0 48 48" style={{ animationDelay: `${i * 0.06}s, ${-i * 0.8}s`, ['--tilt' as string]: `${tilt}deg` }}>
              <path d={SHAPES[kind]} fill={`var(--p-${color})`} fillRule="evenodd" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}
