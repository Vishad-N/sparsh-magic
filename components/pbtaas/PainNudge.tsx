'use client';

import { useEffect, useState } from 'react';
import './nudge.css';

export type NudgeIndustry = { id: string; name: string; problems: { title: string; body: string; cost: string }[] };

const STAY = 14_000;
const GAP = 30_000; // after it leaves on its own
const SNOOZE = 40_000; // after it is closed; doubles each time so it never nags
/* the card never covers these: they already ask for something */
const QUIET = '.pb-hero, .vc-hero, .vc-video, #check, .cx-qa, #start, footer';

const read = (k: string) => {
  try {
    return sessionStorage.getItem(`pbt-nudge-${k}`);
  } catch {
    return null;
  }
};
const write = (k: string, v: string) => {
  try {
    sessionStorage.setItem(`pbt-nudge-${k}`, v);
  } catch {
    /* storage blocked: the card just forgets between pages */
  }
};

/** A small, dismissible card: one real pain from an industry, what it costs, and the two asks. */
type Ask = { label: string; href: string };

export default function PainNudge({
  industries,
  label = 'Common in',
  primary = { label: 'Start free trial', href: '#start' },
  secondary = { label: 'Book a session', href: '#start' },
  quiet = QUIET,
  className = '',
}: {
  industries: NudgeIndustry[];
  label?: string;
  primary?: Ask;
  secondary?: Ask;
  quiet?: string;
  className?: string;
}) {
  const [allowed, setAllowed] = useState(false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false); // pointer or focus is on the card
  const [shows, setShows] = useState(0);
  const [done, setDone] = useState(true); // true once the visitor takes one of the asks
  const [picked, setPicked] = useState('');
  const [until, setUntil] = useState(0); // earliest time it may return

  useEffect(() => {
    setDone(read('done') === '1');
    setShows(Number(read('shows') ?? 0));
    setUntil(Number(read('until') ?? 0));
    setPicked(read('industry') ?? '');
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setAllowed(seen.size === 0);
    });
    document.querySelectorAll(quiet).forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [quiet]);

  const hide = (wait = GAP) => {
    setOpen(false);
    setBusy(false);
    setUntil(Date.now() + wait);
    write('until', String(Date.now() + wait));
  };
  const close = () => {
    const closes = Number(read('closes') ?? 0);
    write('closes', String(closes + 1));
    hide(SNOOZE * 2 ** Math.min(closes, 3));
  };
  const take = () => {
    setDone(true);
    write('done', '1');
  };

  useEffect(() => {
    if (done || open || !allowed) return;
    const t = setTimeout(
      () => {
        setOpen(true);
        setShows(shows + 1);
        write('shows', String(shows + 1));
      },
      Math.max(1200, until - Date.now()),
    );
    return () => clearTimeout(t);
  }, [allowed, done, open, shows, until]);

  useEffect(() => {
    if (!open) return;
    if (!allowed) return hide();
    if (busy) return;
    const t = setTimeout(() => hide(), STAY);
    return () => clearTimeout(t);
  }, [open, allowed, busy]);

  // without a choice, walk across industries; with one, through its pains
  const step = Math.max(shows - 1, 0);
  const own = industries.find((i) => i.id === picked);
  const industry = own ?? industries[step % industries.length];
  const pain = industry.problems[own ? step % own.problems.length : 0];
  const note = `${industry.name}: ${pain.title}`;
  const on = open && !done && allowed;

  return (
    <aside
      className={`nudge ${className}`}
      data-on={on}
      aria-label="A common problem"
      onPointerEnter={() => setBusy(true)}
      onPointerLeave={() => setBusy(false)}
      onFocus={() => setBusy(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setBusy(false)}
      onKeyDown={(e) => e.key === 'Escape' && close()}
    >
      <span className="nudge-coin" aria-hidden="true">
        ₹
      </span>
      <div className="nudge-top">
        <label>
          {label}
          <select
            value={industry.id}
            onChange={(e) => {
              setPicked(e.target.value);
              write('industry', e.target.value);
            }}
          >
            {industries.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={close} aria-label="Close for now">
          ×
        </button>
      </div>
      <div key={note} className="nudge-pain">
        <b>{pain.title}</b>
        <p>{pain.body}</p>
        <em>{pain.cost}</em>
      </div>
      <div className="nudge-asks">
        <a className="btn liquid btn-lime" href={primary.href} data-pick-plan="trial" data-pick-note={note} onClick={take}>
          {primary.label}
        </a>
        <a href={secondary.href} data-pick-plan="session" data-pick-note={note} onClick={take}>
          {secondary.label}
        </a>
      </div>
    </aside>
  );
}
