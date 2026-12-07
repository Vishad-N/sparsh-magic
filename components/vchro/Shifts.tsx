'use client';

import { useEffect, useRef, useState } from 'react';
import { vchroShifts } from '@/lib/vchro';

/** The client's before/after rows as a worklist that resolves one row at a time. */
export default function Shifts() {
  const [done, setDone] = useState(0);
  const [touched, setTouched] = useState(false);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const total = vchroShifts.length;

  useEffect(() => {
    if (!root.current) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '0px 0px -30% 0px' });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || touched || done >= total || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setDone(done + 1), done === 0 ? 1200 : 800);
    return () => clearTimeout(t);
  }, [seen, touched, done, total]);

  return (
    <div className="vc-window vc-list" ref={root}>
      <div className="vc-bar">
        <b aria-live="polite">
          {done} of {total} now tracked
        </b>
        <button
          type="button"
          onClick={() => {
            setTouched(true);
            setDone(done === total ? 0 : total);
          }}
        >
          {done === total ? 'Show today' : 'Show all with Virtual CHRO'}
        </button>
      </div>
      <ul>
        {vchroShifts.map((s, i) => {
          const on = i < done;
          return (
            <li key={s.today} data-on={on}>
              <em>{on ? 'Tracked' : 'Today'}</em>
              <p key={String(on)}>{on ? s.after : s.today}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
