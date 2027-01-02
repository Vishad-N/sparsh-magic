'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { pbtaasPillars } from '@/lib/pbtaas';

/* sample work, to show the shape of the product; no client figures */
const WORK = [
  ['Approve vendor payment', 'Accounts head'],
  ['Weekly sales review', 'Sales head'],
  ['Dispatch delay follow-up', 'Operations head'],
  ['Hiring request: line staff', 'HR lead'],
  ['Stock reorder', 'Stores in-charge'],
] as const;

const LOAD = [
  { name: 'Owner', today: 92, after: 28 },
  { name: 'Operations', today: 22, after: 68 },
  { name: 'Sales', today: 18, after: 62 },
  { name: 'Accounts', today: 14, after: 54 },
  { name: 'HR', today: 12, after: 48 },
];

/** The owner's console: the same work, first all on one desk, then owned by the team. */
export default function PbtDashboard() {
  const [after, setAfter] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (touched) return;
    const t = setTimeout(() => setAfter(true), 2600);
    return () => clearTimeout(t);
  }, [touched]);

  const choose = (v: boolean) => {
    setTouched(true);
    setAfter(v);
  };
  const stats = [
    { label: 'Waiting on you', value: after ? '1' : '5' },
    { label: 'Owned by the team', value: after ? '4' : '0' },
    { label: 'Follow-ups you send', value: after ? '0' : '5' },
    { label: 'Review rhythm', value: after ? 'Weekly' : 'Ad hoc' },
  ];

  return (
    <figure className="pd" data-after={after} aria-label="Sample TeamXpert owner dashboard">
      <div className="pd-window">
        <aside className="pd-side">
          <b>
            <Image src="/brand/pbtaas/pbtaas-mark-white.png" alt="" width={26} height={24} />
            TeamXpert
          </b>
          <ul>
            {pbtaasPillars.map((p) => (
              <li key={p.id}>
                <a href={`#${p.id}`}>
                  <i style={{ background: `var(--p-${p.tint})` }} />
                  {p.benefit}
                </a>
              </li>
            ))}
          </ul>
        </aside>
        <div className="pd-main">
          <div className="pd-top">
            <p>
              <b>Owner overview</b>
              <span>Sample data</span>
            </p>
            <div role="group" aria-label="Compare">
              <button type="button" aria-pressed={!after} onClick={() => choose(false)}>
                Today
              </button>
              <button type="button" aria-pressed={after} onClick={() => choose(true)}>
                With TeamXpert
              </button>
            </div>
          </div>
          <dl className="pd-stats">
            {stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd key={s.value}>{s.value}</dd>
              </div>
            ))}
          </dl>
          <div className="pd-row">
            <section className="pd-card">
              <h2>Open work</h2>
              <ul className="pd-work">
                {WORK.map(([task, owner], i) => {
                  const handed = after && i > 0;
                  return (
                    <li key={task} data-handed={handed} style={{ transitionDelay: `${i * 90}ms` }}>
                      <span>{task}</span>
                      <em key={String(handed)}>{handed ? owner : 'You'}</em>
                    </li>
                  );
                })}
              </ul>
            </section>
            <section className="pd-card">
              <h2>Who carries the load</h2>
              <ul className="pd-load">
                {LOAD.map((l, i) => (
                  <li key={l.name}>
                    <i aria-hidden="true">
                      <u style={{ transform: `scaleY(${(after ? l.after : l.today) / 100})`, transitionDelay: `${i * 90}ms` }} />
                    </i>
                    <span>{l.name}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
      <figcaption>Illustrative screen with sample work, not client results</figcaption>
    </figure>
  );
}
