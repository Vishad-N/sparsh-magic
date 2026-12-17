'use client';

import { useState } from 'react';
import { cxProblems } from '@/lib/vchro';

/** Five signs the owner is the real HR head. Nothing is stored; the count only emphasises the turn line. */
export default function OwnerCheck() {
  const [ticked, setTicked] = useState<boolean[]>(() => cxProblems.map(() => false));
  const n = ticked.filter(Boolean).length;
  const hit = n >= 3;

  return (
    <div className="cx-check">
      <fieldset>
        <legend className="sr-only">Tick what is true in your company</legend>
        <ul>
          {cxProblems.map((text, i) => (
            <li key={text}>
              <label>
                <input type="checkbox" checked={ticked[i]} onChange={() => setTicked((v) => v.map((x, j) => (j === i ? !x : x)))} />
                <span>{text}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <p className="cx-count" aria-live="polite">
        {n} of {cxProblems.length} ticked
      </p>
      <p className="cx-turn" data-hit={hit}>
        {hit && (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 4l9 16H3zM12 10v4M12 17.2v.1" />
          </svg>
        )}
        <span>If you ticked three or more, your HR is running on you, not on a system.</span>
      </p>
    </div>
  );
}
