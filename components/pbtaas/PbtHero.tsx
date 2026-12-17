'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Button from '@/components/Button';
import './client-copy.css';

/* the pieces of work that circle an owner: x and y are percent of the hero */
const ORBIT: [string, number, number, string][] = [
  ['Approvals', 20, 18, 'sun'],
  ['Follow-ups', 9, 42, 'coral'],
  ['Reports', 18, 66, 'sky'],
  ['Targets', 5, 82, 'mint'],
  ['SOPs', 28, 79, 'grape'],
  ['Reviews', 80, 17, 'grape'],
  ['Sales', 91, 41, 'mint'],
  ['Operations', 82, 65, 'sun'],
  ['Team', 95, 82, 'coral'],
  ['Accounts', 72, 79, 'sky'],
];

/* two-tone icons: "a" is the frosted back layer, "b" the solid front, "c" the cut-in line */
const ICONS: Record<string, ReactNode> = {
  Approvals: (
    <>
      <path className="a" d="M16 2.5l3.4 2.6 4.2-.2 1.2 4.1 3.5 2.4-1.5 4 1.5 4-3.5 2.4-1.2 4.1-4.2-.2-3.4 2.6-3.4-2.6-4.2.2-1.2-4.1-3.5-2.4 1.5-4-1.5-4 3.5-2.4 1.2-4.1 4.2.2z" />
      <circle className="b" cx="16" cy="15.4" r="8" />
      <path className="c" d="M12.5 15.6l2.5 2.5 4.6-5" />
    </>
  ),
  'Follow-ups': (
    <>
      <path className="a" d="M11 3h15a3 3 0 013 3v10a3 3 0 01-3 3h-1v5l-6-5h-8a3 3 0 01-3-3V6a3 3 0 013-3z" />
      <path className="b" d="M6 10h14a3 3 0 013 3v8a3 3 0 01-3 3h-7l-6 5v-5H6a3 3 0 01-3-3v-8a3 3 0 013-3z" />
      <path className="c" d="M8 15h10M8 19h6" />
    </>
  ),
  Reports: (
    <>
      <rect className="a" x="3" y="3" width="26" height="26" rx="6" />
      <rect className="b" x="7.5" y="17" width="4.5" height="8" rx="1.5" />
      <rect className="b" x="13.75" y="12" width="4.5" height="13" rx="1.5" />
      <rect className="b" x="20" y="7" width="4.5" height="18" rx="1.5" />
    </>
  ),
  Targets: (
    <>
      <circle className="a" cx="15" cy="17" r="13" />
      <circle className="b" cx="15" cy="17" r="8" />
      <circle className="d" cx="15" cy="17" r="3.2" />
      <path className="e" d="M15 17L26 6" />
      <path className="b" d="M23 3.5l1.2 4.3 4.3 1.2-3.8 3-4.4-.9-.9-4.4z" />
    </>
  ),
  SOPs: (
    <>
      <rect className="a" x="9" y="2.5" width="19" height="23" rx="4" />
      <path className="b" d="M7 7h10l6 6v13a3.5 3.5 0 01-3.5 3.5H7A3.5 3.5 0 013.500 26V10.500A3.5 3.5 0 017 7z" />
      <path className="c" d="M8 17h10M8 21h10M8 25h6" />
    </>
  ),
  Reviews: (
    <>
      <rect className="a" x="3" y="5" width="26" height="24" rx="6" />
      <path className="b" d="M3 11a6 6 0 016-6h14a6 6 0 016 6v2H3z" />
      <rect className="b" x="8.5" y="2" width="3.5" height="7" rx="1.75" />
      <rect className="b" x="20" y="2" width="3.5" height="7" rx="1.75" />
      <path className="e" d="M10.5 21l3.800 3.800 7-7.500" />
    </>
  ),
  Sales: (
    <>
      <path className="a" d="M3 23l8-8 6 4 11-12v19a3 3 0 01-3 3H6a3 3 0 01-3-3z" />
      <path className="e" d="M3.500 20.500L11 13l6 4L27 7" />
      <path className="b" d="M20 3.500h8.500V12z" />
    </>
  ),
  Operations: (
    <>
      <path className="a" d="M13.500 2h5l.8 3.800 2.400 1 3.300-2.100 3.500 3.500-2.100 3.300 1 2.400 3.800.8v5l-3.800.8-1 2.400 2.100 3.300-3.500 3.500-3.300-2.100-2.400 1-.8 3.800h-5l-.8-3.800-2.400-1-3.300 2.100-3.500-3.500 2.100-3.300-1-2.400L1 19.700v-5l3.800-.8 1-2.400-2.100-3.300 3.500-3.500 3.300 2.100 2.400-1z" />
      <circle className="b" cx="16" cy="17" r="7" />
      <circle className="d" cx="16" cy="17" r="3" />
    </>
  ),
  Team: (
    <>
      <circle className="a" cx="22" cy="9" r="5" />
      <path className="a" d="M15 27c0-14 15-14 15 0z" />
      <circle className="b" cx="12" cy="10" r="6.500" />
      <path className="b" d="M2 29c0-15 20-15 20 0z" />
    </>
  ),
  Accounts: (
    <>
      <rect className="a" x="6" y="3" width="23" height="18" rx="4" />
      <circle className="b" cx="13" cy="19" r="11" />
      <path className="c" d="M9 13.500h8M9 17h8M11 13.500c6 0 6 7 0 7h-1.500l6 5" />
    </>
  ),
};

/* sample activity: work closing without the owner */
const FEED = [
  ['Sales head', 'closed the weekly review', 'No follow-up needed'],
  ['Accounts head', 'approved a vendor payment', 'Within defined authority'],
  ['Operations head', 'cleared a dispatch delay', 'Action closed'],
  ['HR lead', 'updated the training plan', 'On the review list'],
];

export default function PbtHero({ lines }: { lines: { name: string; href: string }[] }) {
  const [top, setTop] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setTop((i) => (i + 1) % FEED.length), 2600);
    return () => clearInterval(t);
  }, []);

  return (
    <section className="pb-hero">
      <div className="pb-rings" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <ul className="pb-orbit" aria-hidden="true">
        {ORBIT.map(([name, x, y, tint], i) => (
          <li key={name} style={{ '--x': `${x}%`, '--y': `${y}%`, '--i': i, '--tint': `var(--p-${tint})` } as CSSProperties}>
            <b>
              <svg viewBox="0 0 32 32">{ICONS[name]}</svg>
            </b>
            <span>{name}</span>
          </li>
        ))}
      </ul>

      <div className="wrap pb-hero-in">
        <span className="pb-mark">
          <Image src="/brand/pbtaas/pbtaas-tile.png" alt="" width={88} height={88} priority />
          <b>PBTaaS</b>
        </span>
        <h1>Turn Every Department Into a Profit Centre Without Burdening Your Team</h1>
        <p className="pbt-sub">
          Turn every department into a profit centre without burdening your busy team. PBTaaS builds revenue contribution, customer satisfaction, team
          engagement and process discipline into each function’s daily work.
        </p>
        <p className="cc-quick">
          Quick question: if your accounts team, your dispatch team or your HR team had to pay its own salary from what it adds to profit, which one would
          survive the month?
        </p>
        <div className="btn-row">
          <Button href="#check" variant="lime">
            Check My Department Profit Score
          </Button>
          <Button href="#start" variant="ghost">
            Start free trial
          </Button>
          <Button href="#plans" variant="ghost">
            See plans
          </Button>
        </div>
        <p className="cc-under">A diagnostic. No obligation. You see which functions are earning and which are only spending.</p>
        <p className="cc-proof">
          Implemented across Manufacturing · Retail · Distribution · Services · Education · Healthcare · Hospitality, with 100+ online and offline handholding
          sessions
        </p>

        <ul className="pb-feed" aria-label="Sample activity">
          {FEED.map(([who, did, note], i) => {
            const place = (i - top + FEED.length) % FEED.length;
            return (
              <li key={who} data-place={place} aria-hidden={place !== 0}>
                <i aria-hidden="true">{who[0]}</i>
                <span>
                  <b>
                    {who} <small>{did}</small>
                  </b>
                  <em>{note}</em>
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="wrap pb-lines">
        <p>Built for your line of work</p>
        <ul>
          {lines.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>{l.name}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
