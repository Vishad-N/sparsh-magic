'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { hrmsRoles } from '@/lib/hrms';
import './roles.css';

/** What each role sees first. Figures are sample data, labelled as such on screen. */
const GLANCE: Record<string, { label: string; rows: { k: string; v: string; note: string }[] }> = {
  owner: {
    label: 'Owner view',
    rows: [
      { k: 'Headcount', v: '248', note: '+9 this quarter' },
      { k: 'Attrition', v: '6.2%', note: 'down from 7.4%' },
      { k: 'Payroll variance', v: '+1.8%', note: 'vs budget' },
    ],
  },
  hr: {
    label: 'HR desk',
    rows: [
      { k: 'Offers pending', v: '5', note: '2 older than a week' },
      { k: 'Follow-ups sent', v: '18', note: 'automatically today' },
      { k: 'Open roles', v: '12', note: 'Sales 5, Plant 4, Accounts 3' },
    ],
  },
  heads: {
    label: 'Team view',
    rows: [
      { k: 'In today', v: '11 of 12', note: '1 on leave' },
      { k: 'Waiting on you', v: '2', note: 'leave and salary revision' },
      { k: 'Reviews due', v: '3', note: 'this month' },
    ],
  },
};

/** Three people who open the system; pick one to see their view and the points that matter most to them. */
export default function Roles() {
  const [i, setI] = useState(0);
  const uid = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const role = hrmsRoles[i];
  const glance = GLANCE[role.id];

  const onKey = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const n = (i + step + hrmsRoles.length) % hrmsRoles.length;
    setI(n);
    tabs.current[n]?.focus();
  };

  return (
    <div className="rl">
      <div className="rl-tabs" role="tablist" aria-orientation="vertical" onKeyDown={onKey}>
        {hrmsRoles.map((r, n) => (
          <button
            key={r.id}
            ref={(el) => {
              tabs.current[n] = el;
            }}
            id={`${uid}-t${n}`}
            role="tab"
            type="button"
            aria-selected={n === i}
            aria-controls={`${uid}-p`}
            tabIndex={n === i ? 0 : -1}
            onClick={() => setI(n)}
          >
            <span className="rl-n">{n + 1}</span>
            <span>
              <b>{r.name}</b>
              <small>{r.lead}</small>
            </span>
          </button>
        ))}
      </div>

      <div className="rl-panel" role="tabpanel" id={`${uid}-p`} aria-labelledby={`${uid}-t${i}`} key={role.id}>
        <div className="rl-glance">
          <p className="rl-tag">
            {glance.label}
            <span>Sample data</span>
          </p>
          <dl>
            {glance.rows.map((r) => (
              <div key={r.k}>
                <dt>{r.k}</dt>
                <dd>{r.v}</dd>
                <small>{r.note}</small>
              </div>
            ))}
          </dl>
        </div>
        <div className="rl-points">
          <h3>What matters most to a {role.name.toLowerCase()}</h3>
          <ol>
            {role.points.map((p, n) => (
              <li key={p}>
                <span>{n + 1}</span>
                {p}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
