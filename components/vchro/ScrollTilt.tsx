'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/** Leans its child back into the screen, and stands it upright as the page scrolls up to it. */
export default function ScrollTilt({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      /* upright once the top of the board has reached just under the site header */
      const top = el.getBoundingClientRect().top + window.scrollY;
      const distance = Math.max(240, top - 96);
      const lean = Math.max(0, 1 - window.scrollY / distance);
      el.style.setProperty('--lean', lean.toFixed(3));
    };
    const queue = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);

  return (
    <div className="vc-tilt" ref={box}>
      {children}
    </div>
  );
}
