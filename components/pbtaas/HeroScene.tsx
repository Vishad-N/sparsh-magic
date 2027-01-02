'use client';

import { useEffect, useState } from 'react';
import { Person } from './art';

const OWNER = { x: 280, y: 214 };

const TEAM = [
  { x: 90, y: 74, color: 'coral' },
  { x: 280, y: 36, color: 'mint' },
  { x: 470, y: 74, color: 'sky' },
  { x: 96, y: 300, color: 'sky' },
  { x: 464, y: 300, color: 'coral' },
];

/* Where each task sits while it is still piled on the owner. */
const PILE = [
  { x: 194, y: 160, r: -12 },
  { x: 286, y: 112, r: 6 },
  { x: 374, y: 164, r: 13 },
  { x: 186, y: 242, r: 9 },
  { x: 376, y: 248, r: -9 },
];

const TASKS = ['Approvals', 'Follow-ups', 'Reports', 'Operations', 'Reviews'];

/**
 * Hero animation: five kinds of work move off the owner and onto the team.
 * Loops until the visitor picks a side.
 */
export default function HeroScene() {
  const [after, setAfter] = useState(false);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setAfter((a) => !a), 4200);
    return () => clearInterval(t);
  }, [auto]);

  const choose = (v: boolean) => {
    setAuto(false);
    setAfter(v);
  };

  return (
    <div className="pbt-stage" data-after={after}>
      <svg
        viewBox="0 0 560 400"
        role="img"
        aria-label={after ? 'With TeamXpert: the work is shared across the team and the owner is free' : 'Today: all the work is piled on the owner'}
      >
        {TEAM.map((m, i) => (
          <g key={i}>
            <line className="pbt-link" x1={OWNER.x} y1={OWNER.y} x2={m.x} y2={m.y} />
            <line className="pbt-flow" x1={OWNER.x} y1={OWNER.y} x2={m.x} y2={m.y} />
          </g>
        ))}

        <circle className="pbt-halo" cx={OWNER.x} cy={OWNER.y} r="68" />
        <circle className="pbt-ring" cx={OWNER.x} cy={OWNER.y} r="96" />

        {TEAM.map((m, i) => (
          <g key={i} className="a-bob" style={{ animationDelay: `${i * 0.35}s` }}>
            <Person x={m.x} y={m.y} color={`var(--p-${m.color})`} happy={after} />
          </g>
        ))}

        <Person x={OWNER.x} y={OWNER.y - 4} s={1.55} color="var(--p-sun)" happy={after} />

        {/* the owner gets a coffee back */}
        <g transform="translate(318 240)">
          <g className="pbt-coffee">
            <path d="M0 0h26v16a13 13 0 0 1-26 0z" fill="var(--p-surface)" stroke="var(--p-ink)" strokeWidth="3" />
            <path d="M26 4c12 0 10 16-2 14" fill="none" stroke="var(--p-ink)" strokeWidth="3" />
            <path className="a-steam" d="M8-6c-6-8 6-10 0-18M18-6c-6-8 6-10 0-18" fill="none" stroke="var(--p-on-deep)" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>

        {TASKS.map((label, i) => {
          const p = after ? { x: TEAM[i].x, y: TEAM[i].y + 64, r: 0 } : PILE[i];
          return (
            <g key={label} className="pbt-task" style={{ transform: `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg)`, transitionDelay: `${i * 70}ms` }}>
              <rect x="-62" y="-18" width="124" height="36" rx="18" />
              <circle cx="-44" cy="0" r="7" fill={`var(--p-${TEAM[i].color})`} />
              <text x="9" y="5" textAnchor="middle">
                {label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="pbt-switch" role="group" aria-label="Compare today with TeamXpert">
        <button type="button" aria-pressed={!after} onClick={() => choose(false)}>
          Today
        </button>
        <button type="button" aria-pressed={after} onClick={() => choose(true)}>
          With TeamXpert
        </button>
      </div>
    </div>
  );
}
