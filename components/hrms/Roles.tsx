'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { hrmsRoles } from '@/lib/hrms';
import './roles.css';

/** What each role sees first. Figures are sample data, labelled as such on screen. */
const GLANCE: Record<string, { label: string; rows: { k: string; v: string; note: string }[] }> = {
  owner: {
    label: 'At 50 people',
    rows: [
      { k: 'Files complete', v: '48 of 50', note: '2 documents to collect' },
      { k: 'Confirmations due', v: '3', note: 'this month' },
      { k: 'Reviews due', v: '6', note: 'this month' },
    ],
  },
  hr: {
    label: 'At 500 people',
    rows: [
      { k: 'Departments', v: '8', note: 'same process in each' },
      { k: 'Confirmations due', v: '14', note: 'with their managers' },
      { k: 'Open handovers', v: '5', note: '2 older than a week' },
    ],
  },
  heads: {
    label: 'At 5,000 people',
    rows: [
      { k: 'Headcount', v: '5,000', note: 'across 12 locations' },
      { k: 'Confirmations due', v: '112', note: 'this month' },
      { k: 'Open handovers', v: '27', note: 'across all locations' },
    ],
  },
};

/** Three company sizes; pick one to see what the owner needs and what the product does there. */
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
          <h3>What HROrbit does at {role.name}</h3>
          <ol>
            {[
              ['What the owner needs', role.lead],
              ['What HROrbit does', role.does],
              ['What it feels like', role.feels],
            ].map(([label, value], n) => (
              <li key={label}>
                <span>{n + 1}</span>
                <div>
                  <small>{label}</small>
                  {value}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
