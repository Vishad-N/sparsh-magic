'use client';

import { useEffect, useState } from 'react';
import { vchroPillars } from '@/lib/vchro';
import './people-board.css';

/* sample owners for each pillar's measures; the names are roles, and no results are claimed */
const OWNERS: Record<string, string[]> = {
  ownership: ['Operations HOD', 'Sales HOD', 'Plant HOD'],
  engagement: ['HR partner', 'Team leads', 'Leadership'],
  reliability: ['Payroll', 'Compliance', 'HR operations'],
  'cost-control': ['Finance', 'Operations', 'Leadership'],
  readiness: ['Leadership', 'HR partner', 'Training'],
};
const STATUS = ['Open', 'In review', 'Closed'];
const DID = ['picked up', 'sent for review', 'closed'];

/* sidebar and counter icons, 24px line art */
const ICON: Record<string, string> = {
  ownership: 'M12 4a4 4 0 100 8 4 4 0 100-8M5 20c1-8 13-8 14 0',
  engagement: 'M12 20C-2 11 6 0 12 8c6-8 14 3 0 12z',
  reliability: 'M12 3l8 3v5c0 5-3 8-8 10-5-2-8-5-8-10V6zM8.5 12l2.5 2.5 4.5-5',
  'cost-control': 'M7 5h10M7 9h10M9 5c7 0 7 8 0 8H8l7 7',
  readiness: 'M5 15c0-7 5-11 14-11 0 9-4 14-11 14zM5 19l4-4M13 9.5v.5',
};
const STATE_ICON = ['M12 4a8 8 0 100 16 8 8 0 100-16', 'M12 4a8 8 0 100 16 8 8 0 100-16M12 8v4l3 2', 'M5 12.500l4.500 4.500L19 7'];

const Icon = ({ d }: { d: string }) => (
  <svg className="pb-ic" viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);
const initials = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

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

  const states = p.measures.map((_, i) => Math.max(0, Math.min(2, step - i)));
  const count = (state: number) => states.filter((x) => x === state).length;
  const done = count(2) / states.length;
  const feed = p.measures
    .map((m, i) => ({ m, who: OWNERS[p.id][i], state: states[i], at: i + states[i] }))
    .filter((x) => x.state > 0)
    .sort((a, b) => b.at - a.at)
    .slice(0, 3);

  const pick = (i: number) => {
    setPillar(i);
    setStep(4);
    setPlaying(false);
  };

  return (
    <figure className="vc-window vc-app">
      <div className="vb-body">
        <div className="vb-side">
          <b>People board</b>
          <div role="group" aria-label="Pillars">
            {vchroPillars.map((x, i) => (
              <button key={x.id} type="button" aria-pressed={pillar === i} onClick={() => pick(i)}>
                <Icon d={ICON[x.id]} />
                {x.benefit}
              </button>
            ))}
          </div>
        </div>

        <div className="vb-main">
          <div className="vb-head">
            <p>{p.name}</p>
            <button type="button" data-live={playing} onClick={() => setPlaying((v) => !v)}>
              <Icon d={playing ? 'M9 6v12M15 6v12' : 'M8 5l11 7-11 7z'} />
              {playing ? 'Pause' : 'Play'}
            </button>
          </div>

          <dl className="vb-sum">
            {STATUS.map((label, state) => (
              <div key={label} data-state={state}>
                <Icon d={STATE_ICON[state]} />
                <dt>{label}</dt>
                <dd key={count(state)}>{count(state)}</dd>
              </div>
            ))}
          </dl>

          <div className="vb-split">
            <ul className="vb-rows">
              {p.measures.map((m, i) => (
                <li key={`${p.id}-${m}`} data-state={states[i]} style={{ animationDelay: `${i * 80}ms` }}>
                  <i aria-hidden="true">{initials(OWNERS[p.id][i])}</i>
                  <span>
                    <b>{m}</b>
                    <small>{OWNERS[p.id][i]}</small>
                  </span>
                  <span className="vb-steps" aria-hidden="true">
                    <u />
                    <u />
                    <u />
                  </span>
                  <strong key={states[i]}>{STATUS[states[i]]}</strong>
                </li>
              ))}
            </ul>

            <div className="vb-aside">
              <div className="vb-ring">
                <svg viewBox="0 0 80 80" aria-hidden="true">
                  <circle cx="40" cy="40" r="32" />
                  <circle cx="40" cy="40" r="32" pathLength={1} style={{ strokeDashoffset: 1 - done }} />
                </svg>
                <p>
                  <b>
                    {count(2)}/{states.length}
                  </b>
                  closed
                </p>
              </div>
              <ul className="vb-feed" aria-label="Recent activity">
                {feed.length === 0 && <li>Waiting for the first update</li>}
                {feed.map((x) => (
                  <li key={`${x.m}-${x.state}`}>
                    <b>{x.who}</b> {DID[x.state]} {x.m}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <figcaption>Illustrative screen, not client results</figcaption>
    </figure>
  );
}
