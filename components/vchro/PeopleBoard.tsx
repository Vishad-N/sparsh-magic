'use client';

import { useEffect, useState } from 'react';
import { vchroPillars } from '@/lib/vchro';

/* sample owners for each pillar's measures; the names are roles, and no results are claimed */
const OWNERS: Record<string, string[]> = {
  ownership: ['Operations HOD', 'Sales HOD', 'Plant HOD'],
  engagement: ['HR partner', 'Team leads', 'Leadership'],
  reliability: ['Payroll', 'Compliance', 'HR operations'],
  'cost-control': ['Finance', 'Operations', 'Leadership'],
  readiness: ['Leadership', 'HR partner', 'Training'],
};
const STATUS = ['Open', 'In review', 'Closed'];

/**
 * Hero product window. It tours the five pillars and moves each item from open
 * to closed, until the visitor picks a pillar or pauses.
 */
export default function PeopleBoard() {
  const [pillar, setPillar] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const p = vchroPillars[pillar];

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPlaying(false);
      setStep(4);
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (step < 5) setStep(step + 1);
      else {
        setStep(0);
        setPillar((i) => (i + 1) % vchroPillars.length);
      }
    }, 900);
    return () => clearTimeout(t);
  }, [playing, step]);

  return (
    <figure className="vc-window vc-app">
      <div className="vc-bar">
        <b>People board</b>
        <button type="button" onClick={() => setPlaying((v) => !v)}>
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>
      <div className="vc-app-body">
        <div className="vc-side" role="group" aria-label="Pillars">
          {vchroPillars.map((x, i) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={pillar === i}
              onClick={() => {
                setPillar(i);
                setStep(4);
                setPlaying(false);
              }}
            >
              {x.benefit}
            </button>
          ))}
        </div>
        <div className="vc-main" key={p.id}>
          <p className="vc-title">{p.name}</p>
          <ul>
            {p.measures.map((m, i) => {
              const state = Math.max(0, Math.min(2, step - i));
              return (
                <li key={m} data-state={state} style={{ animationDelay: `${i * 80}ms` }}>
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="10" cy="10" r="8" />
                    <path d="M6 10.4l2.8 2.8 5.4-6" />
                  </svg>
                  <span>
                    <b>{m}</b>
                    <small>{OWNERS[p.id][i]}</small>
                  </span>
                  <i aria-hidden="true">
                    <em />
                  </i>
                  <strong key={state}>{STATUS[state]}</strong>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <figcaption>Illustrative screen, not client results</figcaption>
    </figure>
  );
}
