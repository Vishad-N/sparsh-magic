'use client';

import { useState } from 'react';

function Glyph({ done }: { done: boolean }) {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true">
      <circle cx="36" cy="36" r="33" fill={done ? 'var(--p-mint)' : 'var(--p-coral)'} stroke="var(--p-ink)" strokeWidth="3" />
      {done ? (
        <path d="M21 37l11 12 21-25" fill="none" stroke="var(--p-ink)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M18 40c4-22 30-24 28-6s-28 12-18-4 30-2 24 14-26 14-24 2" fill="none" stroke="var(--p-ink)" strokeWidth="4" strokeLinecap="round" />
      )}
    </svg>
  );
}

/** The client's before/after rows as cards that flip from tangle to tick. */
export default function ShiftCards({ shifts, product }: { shifts: { today: string; after: string }[]; product: string }) {
  const [open, setOpen] = useState<boolean[]>(() => shifts.map(() => false));
  const all = open.every(Boolean);

  return (
    <>
      <button type="button" className="btn btn-ghost pbt-all" onClick={() => setOpen(shifts.map(() => !all))}>
        {all ? 'Show today again' : `Untangle all ${shifts.length}`}
      </button>
      <div className="pbt-meter" role="img" aria-label={`${open.filter(Boolean).length} of ${open.length} habits swapped`}>
        {open.map((_, i) => (
          <span key={i} data-on={i < open.filter(Boolean).length} />
        ))}
      </div>
      <ul className="pbt-shifts">
        {shifts.map((s, i) => (
          <li key={s.today}>
            <button type="button" className="pbt-flip" aria-pressed={open[i]} onClick={() => setOpen((o) => o.map((v, j) => (j === i ? !v : v)))}>
              <span className="pbt-face front" aria-hidden={open[i]}>
                <Glyph done={false} />
                <small>Today</small>
                <b>{s.today}</b>
              </span>
              <span className="pbt-face back" aria-hidden={!open[i]}>
                <Glyph done />
                <small>With {product}</small>
                <b>{s.after}</b>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
