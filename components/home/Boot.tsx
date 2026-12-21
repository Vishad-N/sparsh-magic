'use client';

import { useEffect, useLayoutEffect, useState } from 'react';
import './boot.css';

/* problem wording follows the PBTaaS checklist and the industry pages */
const DEPTS = [
  { name: 'Sales', problem: 'Sales depend on a few people', fix: 'Targets with owners', icon: 'M4 18l5-6 4 3 7-9M15 6h5v5' },
  { name: 'Marketing', problem: 'Leads go cold', fix: 'Follow-up on time', icon: 'M4 10v4l11 4V6zM15 9a3 3 0 010 6M7 15l1 5h3l-1-4' },
  { name: 'Operations', problem: 'Unowned downtime', fix: 'One owner per stoppage', icon: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2' },
  { name: 'HR & Admin', problem: 'Right hire comes too late', fix: 'Manpower planned ahead', icon: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 010 7M18 15c2.5.8 4 2.8 4 6' },
  { name: 'Stores & Purchase', problem: 'Stock surprises', fix: 'Reorder owner named', icon: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10' },
  { name: 'Customer Service', problem: 'Complaints keep escalating', fix: 'Closed by their owner', icon: 'M4 14v-2a8 8 0 0116 0v2M4 13h3v6H4zM17 13h3v6h-3zM20 19c0 2-3 3-7 3' },
  { name: 'Finance', problem: 'Profit needs your push', fix: 'Each team adds profit', icon: 'M7 5h10M7 9h10M7 5c7 0 7 9 0 9l8 7' },
  { name: 'Management', problem: 'Every decision returns to you', fix: 'Heads decide', icon: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5' },
];

/* one more wave of alerts, straight from the industry pages */
const ALERTS = [
  'Quality caught too late',
  'Skilled operators leave',
  'Branches run on personality',
  'Rush-hour chaos',
  'Food cost drift',
  'High staff churn',
  'Silent drop-offs',
  'Follow-ups never end',
  'Targets nobody knows',
  'Departments blame each other',
];

const KEY = 'sm-boot';

/**
 * The opening scan: departments throw errors, a sweep fixes them, the page opens.
 * The whole timeline is CSS, so it ends on its own even if scripts are slow; with
 * scripting off or reduced motion it never shows. It plays once per visit.
 */
export default function Boot({ industries }: { industries: string[] }) {
  const [gone, setGone] = useState(false);

  useLayoutEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === '1';
    } catch {
      /* storage blocked: play it */
    }
    if (seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.classList.add('boot-seen');
      setGone(true);
    }
  }, []);

  const done = () => {
    document.documentElement.classList.add('boot-seen');
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      /* nothing to remember */
    }
    setGone(true);
  };

  useEffect(() => {
    if (gone) return;
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    const skip = (e: KeyboardEvent) => e.key === 'Escape' && done();
    window.addEventListener('keydown', skip);
    return () => {
      root.style.overflow = '';
      window.removeEventListener('keydown', skip);
    };
  }, [gone]);

  return (
    <>
      {/* runs while the page is parsed, so a repeat visit never flashes the scan */}
      <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem('${KEY}'))document.documentElement.classList.add('boot-seen')}catch(e){}` }} />
      {!gone && (
        <div className="boot" role="dialog" aria-label="Scanning the business for problems" onAnimationEnd={(e) => e.animationName === 'boot-out' && done()}>
          <div className="boot-half top" aria-hidden="true" />
          <div className="boot-half bottom" aria-hidden="true" />
          <div className="boot-in">
            <p className="boot-title">
              <span className="boot-a">Scanning your business</span>
              <span className="boot-b">Every problem has a system fix</span>
            </p>
            <ul className="boot-grid">
              {DEPTS.map((d, i) => (
                <li key={d.name} style={{ ['--i' as string]: i }}>
                  <span className="boot-ico" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d={d.icon} />
                    </svg>
                  </span>
                  <b>{d.name}</b>
                  <span className="boot-state">
                    <span className="boot-err">{d.problem}</span>
                    <span className="boot-ok">{d.fix}</span>
                  </span>
                  <span className="boot-badge" aria-hidden="true">
                    <svg viewBox="0 0 20 20">
                      <path className="x" d="M6 6l8 8M14 6l-8 8" />
                      <path className="tick" d="M5 10.500l3.500 3.500L15 7" />
                    </svg>
                  </span>
                </li>
              ))}
            </ul>
            <ul className="boot-alerts" aria-hidden="true">
              {ALERTS.map((a, i) => (
                <li key={a} style={{ ['--i' as string]: i }}>
                  {a}
                </li>
              ))}
            </ul>
            <p className="boot-inds">
              {industries.map((name, i) => (
                <span key={name} style={{ ['--i' as string]: i }}>
                  {name}
                </span>
              ))}
            </p>
            <span className="boot-beam" aria-hidden="true" />
          </div>
          <button type="button" className="boot-skip" onClick={done}>
            Skip intro
          </button>
        </div>
      )}
    </>
  );
}
