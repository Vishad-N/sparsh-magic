'use client';

import { useEffect, useRef, useState } from 'react';
import { hiringShifts } from '@/lib/hiring';
import ShiftArt from './ShiftArt';

/**
 * One switch moves all six pictures from disarray to order. It flips by itself
 * once, after the section has been on screen, unless the visitor got there first.
 */
export default function BeforeAfter() {
  const [after, setAfter] = useState(false);
  const [touched, setTouched] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (touched || !root.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer: ReturnType<typeof setTimeout>;
    const io = new IntersectionObserver(
      ([e]) => {
        clearTimeout(timer);
        if (e.isIntersecting) timer = setTimeout(() => setAfter(true), 2200);
      },
      { rootMargin: '0px 0px -40% 0px' },
    );
    io.observe(root.current);
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, [touched]);

  const choose = (value: boolean) => {
    setTouched(true);
    setAfter(value);
  };

  return (
    <div ref={root}>
      <div className="hi-toggle" role="group" aria-label="Compare">
        <button type="button" aria-pressed={!after} onClick={() => choose(false)}>
          Before
        </button>
        <button type="button" aria-pressed={after} onClick={() => choose(true)}>
          With E-Recruiter
        </button>
      </div>
      <ul className="hi-shifts" data-after={after}>
        {hiringShifts.map((s) => (
          <li key={s.id}>
            <ShiftArt id={s.id} />
            <div>
              <h3>{s.topic}</h3>
              <p key={String(after)}>{after ? s.after : s.before}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
