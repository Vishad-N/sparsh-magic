'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Plays its children's entrance once, when scrolled into view. The finished drawing is the
 * default render, so it is complete without JS, with reduced motion, or if already on screen.
 */
export default function VizStage({ className, label, children }: { className: string; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.state = 'idle';
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.dataset.state = 'in';
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.state;
    };
  }, []);
  return (
    <div ref={ref} className={className} role="img" aria-label={label}>
      {children}
    </div>
  );
}
