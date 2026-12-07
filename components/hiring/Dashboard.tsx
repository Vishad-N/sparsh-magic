'use client';

import { useEffect, useState } from 'react';
import { hiringDashboard } from '@/lib/hiring';
import AreaChart from './charts';

/**
 * The six dashboard areas from the spreadsheet. The highlight tours the measures
 * on its own until the visitor picks one.
 */
export default function Dashboard() {
  const [area, setArea] = useState(0);
  const [active, setActive] = useState(0);
  const [touring, setTouring] = useState(true);
  const d = hiringDashboard[area];

  useEffect(() => {
    if (!touring || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setActive((i) => (i + 1) % d.measures.length), 2200);
    return () => clearInterval(t);
  }, [touring, d]);

  const pick = (i: number) => {
    setTouring(false);
    setActive(i);
  };

  return (
    <div className="hi-window hi-dash">
      <div className="hi-tabs" role="group" aria-label="Dashboard areas">
        {hiringDashboard.map((a, i) => (
          <button
            key={a.area}
            type="button"
            aria-pressed={area === i}
            onClick={() => {
              setArea(i);
              setActive(0);
              setTouring(true);
            }}
          >
            {a.area}
          </button>
        ))}
      </div>
      <div className="hi-panel">
        <div>
          <p className="hi-sees">{d.sees}</p>
          <ul className="hi-measures">
            {d.measures.map((m, i) => (
              <li key={m}>
                <button type="button" aria-pressed={active === i} onClick={() => pick(i)} onFocus={() => pick(i)} onPointerEnter={() => pick(i)}>
                  {m}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <figure className="hi-stage pbt-deep">
          {/* keyed so each area draws itself in */}
          <AreaChart key={d.area} area={area} n={d.measures.length} active={active} pick={pick} />
          <figcaption>
            <b>{d.measures[active]}</b>
            <span>Illustrative shape, not real results</span>
          </figcaption>
        </figure>
      </div>
      <p className="hi-why">
        <b>What it tells you:</b> {d.visibility}
      </p>
    </div>
  );
}
