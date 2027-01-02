'use client';

import { useEffect, useRef, useState } from 'react';
import { vchroShifts } from '@/lib/vchro';
import './shifts.css';

/* one icon per row, in the order of the client's rows: decisions, hiring, increments, compliance, productivity, talent */
const ICONS = [
  'M12 5a3.5 3.5 0 100 7 3.5 3.5 0 100-7M5 20c1-4 4-5 7-5s6 1 7 5M18 4l2 2 3-3',
  'M4 5h16v11H10l-5 4v-4H4zM8 10h8',
  'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6zM9 12l2 2 4-4',
  'M4 20V4M4 20h16M8 15l4-4 3 2 5-6',
  'M4 20h5v-5h5v-5h6M16 6l4-2v5',
  'M5 21V4h10v17M15 9h4v12M3 21h18M9 8h2M9 12h2M9 16h2',
];

/**
 * The client's before/after rows. Each starts as something being chased and
 * resolves into something tracked, one at a time, until the visitor takes over.
 */
export default function Shifts() {
  const [tracked, setTracked] = useState<boolean[]>(() => vchroShifts.map(() => false));
  const [touched, setTouched] = useState(false);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const total = vchroShifts.length;
  const done = tracked.filter(Boolean).length;

  useEffect(() => {
    if (!root.current) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: '0px 0px -30% 0px' });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || touched || done >= total || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setTracked((v) => v.map((on, i) => on || i === v.indexOf(false))), done === 0 ? 1000 : 750);
    return () => clearTimeout(t);
  }, [seen, touched, done, total]);

  const flip = (row: number) => {
    setTouched(true);
    setTracked((v) => v.map((on, i) => (i === row ? !on : on)));
  };

  return (
    <div className="sh" ref={root}>
      <div className="sh-head">
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="20" />
          <circle className="arc" cx="24" cy="24" r="20" pathLength={100} strokeDasharray={`${(done / total) * 100} 100`} transform="rotate(-90 24 24)" />
        </svg>
        <b aria-live="polite">
          {done} of {total} now tracked
        </b>
        <button
          type="button"
          onClick={() => {
            setTouched(true);
            setTracked(vchroShifts.map(() => done !== total));
          }}
        >
          {done === total ? 'Show today' : 'Track all six'}
        </button>
      </div>
      <div className="sh-cols" aria-hidden="true">
        <span>Your company today</span>
        <span>Your company with vCHROXpert</span>
      </div>
      <ul>
        {vchroShifts.map((s, i) => (
          <li key={s.today} data-on={tracked[i]}>
            <p className="sh-old">
              <span>Today: </span>
              {s.today}
            </p>
            <button type="button" aria-pressed={tracked[i]} aria-label={`Track change ${i + 1}`} onClick={() => flip(i)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={ICONS[i]} />
              </svg>
            </button>
            <p className="sh-new">
              <span>With vCHROXpert: </span>
              {s.after}
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 10.5l4 4 8-9" pathLength={1} />
              </svg>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
