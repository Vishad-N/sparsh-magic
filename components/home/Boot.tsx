'use client';

import { useEffect, useLayoutEffect, useState } from 'react';
import BootSky from './BootSky';
import './boot.css';

/* problem wording follows the PBTaaS checklist and the industry pages.
   c/r: the card's seat around the scanner, which is also the side of the screen it is pulled in from.
   tint is the soft layer of the icon, icon is the line drawn over it. */
const DEPTS = [
  { name: 'Sales', problem: 'Sales depend on a few people', fix: 'Targets with owners', c: -1, r: -1, angle: -150, hue: '#43D6A6',
    tint: 'M5 27V19h5v8zM13.5 27V14h5v13zM22 27V9h5v18z', icon: 'M5 27h22M5 15l7-6 5 4 9-8M20 5h6v6' },
  { name: 'Marketing', problem: 'Leads go cold', fix: 'Follow-up on time', c: 0, r: -1, angle: -90, hue: '#FF8FC7',
    tint: 'M6 12h6l12-6v18l-12-6H6z', icon: 'M6 12h6l12-6v18l-12-6H6zM9 18l2 8h4l-2-8M27 12a5 5 0 010 6' },
  { name: 'Operations', problem: 'Unowned downtime', fix: 'One owner per stoppage', c: 1, r: -1, angle: -30, hue: '#6FB4FF',
    tint: 'M16 8a8 8 0 100 16 8 8 0 000-16z', icon: 'M16 8a8 8 0 100 16 8 8 0 000-16zM16 13a3 3 0 100 6 3 3 0 000-6zM16 3v5M16 24v5M3 16h5M24 16h5M7 7l3.5 3.5M21.5 21.5L25 25M25 7l-3.5 3.5M10.5 21.5L7 25' },
  { name: 'HR & Admin', problem: 'Right hire comes too late', fix: 'Manpower planned ahead', c: -1, r: 0, angle: 180, hue: '#FFC46B',
    tint: 'M12 5a5.5 5.500 0 100 11 5.5 5.500 0 000-11zM2.5 27c0-5 4-8 9.500-8s9.500 3 9.500 8z', icon: 'M12 5a5.5 5.500 0 100 11 5.5 5.500 0 000-11zM2.5 27c0-5 4-8 9.500-8s9.500 3 9.500 8M21.500 6a5 5 0 010 9.500M24 20c3.500 1 5.500 3.500 5.500 7' },
  { name: 'Stores & Purchase', problem: 'Stock surprises', fix: 'Reorder owner named', c: 1, r: 0, angle: 0, hue: '#B79CFF',
    tint: 'M16 4l11 6-11 6-11-6z', icon: 'M16 4l11 6v12l-11 6-11-6V10zM5 10l11 6 11-6M16 16v12M10.500 7l11 6v5' },
  { name: 'Customer Service', problem: 'Complaints keep escalating', fix: 'Closed by their owner', c: -1, r: 1, angle: 150, hue: '#5FD9E8',
    tint: 'M5 18h5v8H7a2 2 0 01-2-2zM22 18h5v6a2 2 0 01-2 2h-3z', icon: 'M5 20v-4a11 11 0 0122 0v4M5 18h5v8H7a2 2 0 01-2-2zM22 18h5v6a2 2 0 01-2 2h-3zM25 26c0 2.500-3 3.500-8 3.500' },
  { name: 'Finance', problem: 'Profit needs your push', fix: 'Each team adds profit', c: 0, r: 1, angle: 90, hue: '#9BE564',
    tint: 'M16 3a13 13 0 100 26 13 13 0 000-26z', icon: 'M16 3a13 13 0 100 26 13 13 0 000-26zM11.500 10h10M11.500 14h10M11.500 10c8 0 8 9 0 9l7.500 6' },
  { name: 'Management', problem: 'Every decision returns to you', fix: 'Heads decide', c: 1, r: 1, angle: 30, hue: '#FF9E7A',
    tint: 'M16 4l12 6.500L16 17 4 10.500z', icon: 'M16 4l12 6.500L16 17 4 10.500zM4 16.500L16 23l12-6.500M4 22l12 6.500L28 22' },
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
 * The opening scan: departments are pulled in from off screen and throw errors, a sweep
 * fixes them, the scanner draws them back in and the page opens.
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

  const card = (d: (typeof DEPTS)[number], i: number) => (
    <li
      key={d.name}
      className="boot-card"
      style={{ ['--i' as string]: i, ['--c' as string]: d.c, ['--r' as string]: d.r, ['--a' as string]: `${d.angle}deg`, ['--hue' as string]: d.hue }}
    >
      <span className="boot-ico" aria-hidden="true">
        <svg viewBox="0 0 32 32">
          <path className="tint" d={d.tint} />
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
  );

  return (
    <>
      {/* runs while the page is parsed, so a repeat visit never flashes the scan */}
      <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem('${KEY}'))document.documentElement.classList.add('boot-seen')}catch(e){}` }} />
      {!gone && (
        <div className="boot" data-transient role="dialog" aria-label="Scanning the business for problems" onAnimationEnd={(e) => e.animationName === 'boot-out' && done()}>
          <div className="boot-half top" aria-hidden="true" />
          <div className="boot-half bottom" aria-hidden="true" />
          <BootSky />
          <div className="boot-in">
            <p className="boot-title">
              <span className="boot-a">Scanning your business</span>
              <span className="boot-b">Every problem has a system fix</span>
            </p>
            <ul className="boot-grid">
              {DEPTS.slice(0, 4).map(card)}
              <li className="boot-core" aria-hidden="true">
                <span className="boot-pull" />
                <span className="boot-pull late" />
                <span className="boot-radar" />
                <svg viewBox="0 0 160 160">
                  <circle className="boot-ticks" cx="80" cy="80" r="72" />
                  <circle className="boot-track" cx="80" cy="80" r="56" />
                  <circle className="boot-progress" cx="80" cy="80" r="56" pathLength={100} />
                  <circle className="boot-disc" cx="80" cy="80" r="40" />
                </svg>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/brand/sparsh-mark-on-dark.svg" alt="" width={52} height={52} />
              </li>
              {DEPTS.slice(4).map((d, i) => card(d, i + 4))}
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
