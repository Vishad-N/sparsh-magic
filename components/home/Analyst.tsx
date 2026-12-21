'use client';

import { Plus_Jakarta_Sans } from 'next/font/google';
import Link from 'next/link';
import { useState } from 'react';
import Button from '@/components/Button';
import CountUp from '@/components/CountUp';
import HeroSky from '@/components/home/HeroSky';
import { founder, stats } from '@/lib/data';
import './analyst.css';

/* hero face only; the rest of the site keeps its own stack */
const face = Plus_Jakarta_Sans({ subsets: ['latin'], display: 'swap', variable: '--an-face' });

const DEPTS = [
  { name: 'Sales', was: 'Depends on you', now: 'Has owners' },
  { name: 'Marketing', was: 'Leads go cold', now: 'Follows up' },
  { name: 'Operations', was: 'Unowned downtime', now: 'One owner' },
  { name: 'HR & Admin', was: 'Hires too late', now: 'Plans ahead' },
  { name: 'Finance', was: 'Needs a push', now: 'Adds profit' },
  { name: 'Service', was: 'Complaints pile up', now: 'Closes them' },
];

/** Page opener: the promise on one side, the person who keeps it on the other, proof running below. */
export default function Analyst() {
  const [paused, setPaused] = useState(false);

  return (
    <section className={`an ${face.variable}${paused ? ' paused' : ''}`} aria-labelledby="an-h">
      <div className="an-hero">
        <HeroSky />
        <div className="an-copy">
          <h2 id="an-h">
            Your Business Problems Have a{' '}
            <span>
              System Fix.
              <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
                <path d="M4 14C80 5 190 3 296 10" pathLength={1} />
              </svg>
            </span>
          </h2>
          <p className="an-lead">
            {founder.name} has spent {stats.years} years inside Indian businesses building it.
          </p>
          <div className="an-actions">
            <Button href="#quiz" variant="lime">
              Find My Team’s Growth Gap. Free.
            </Button>
            <Link className="an-link" href="/about">
              Read Rupak’s story
            </Link>
          </div>
          <dl className="an-stats">
            <div>
              <dt>Years inside businesses</dt>
              <dd>{stats.years}</dd>
            </div>
            <div>
              <dt>Founders and MSMEs</dt>
              <dd>
                <CountUp to={stats.msmes} />+
              </dd>
            </div>
            <div>
              <dt>Team members analysed</dt>
              <dd>32K+</dd>
            </div>
          </dl>
        </div>

        <figure className="an-figure">
          <span className="an-disc" aria-hidden="true" />
          <span className="an-ring" aria-hidden="true">
            <i />
            <i />
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/rupak-aich-cutout.webp" alt={founder.name} width={620} height={1050} decoding="async" />
          <figcaption>
            <b>{founder.name}</b>
            <span>{founder.title}</span>
          </figcaption>
        </figure>
      </div>

      <div className="an-ribbon">
        {/* two copies, so the strip loops without a seam */}
        <div aria-hidden="true">
          {[...DEPTS, ...DEPTS].map((d, i) => (
            <span key={i}>
              <b>{d.name}</b>
              <s>{d.was}</s>
              <svg viewBox="0 0 20 20">
                <path d="M3 10h13M11 5l5 5-5 5" />
              </svg>
              <em>{d.now}</em>
            </span>
          ))}
        </div>
        <ul className="sr-only">
          {DEPTS.map((d) => (
            <li key={d.name}>
              {d.name}: from “{d.was}” to “{d.now}”
            </li>
          ))}
        </ul>
        <button type="button" className="an-pause" aria-label={paused ? 'Play motion' : 'Pause motion'} title={paused ? 'Play motion' : 'Pause motion'} onClick={() => setPaused(!paused)}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d={paused ? 'M7 5l8 5-8 5z' : 'M7 5v10M13 5v10'} />
          </svg>
        </button>
      </div>

      <details className="an-more">
        <summary>About {founder.name}</summary>
        {founder.bio.map((p) => (
          <p key={p.slice(0, 20)}>{p}</p>
        ))}
        <p className="an-book">
          <b>{founder.book}</b> by {founder.name}
        </p>
      </details>
    </section>
  );
}
