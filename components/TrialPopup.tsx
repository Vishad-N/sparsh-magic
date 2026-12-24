'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import type { Plan } from '@/lib/pbtaas';
import './trial-popup.css';

const DEPTH = 0.4; // share of the page scrolled
const WAIT = 40_000; // or this long on the page
const EXIT_AFTER = 8_000; // exit intent counts only after a first read
const CALM = 4_000; // after the last tap or keystroke
/* sections the dialog never lands on while they fill the middle of the screen */
const QUIET = '.vc-video, #check, .cx-qa, #find, #plans, footer';
const HERO = '.pb-hero, .vc-hero, .hm-hero, .hi-hero';

/**
 * One free-trial dialog per solution page, at most once per visit.
 * The button goes to the page's own request form; data-pick-plan preselects the trial there.
 */
export default function TrialPopup({ product, logo, title, points, plans }: { product: string; logo: string; title: string; points: string[]; plans: Plan[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const trial = plans.find((p) => p.id === 'trial');

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const key = `trial-pop-${product}`;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {
      /* storage blocked: still once per page load */
    }
    const start = Date.now();
    let touched = 0;
    let scrolled = 0;

    const stop = () => {
      clearInterval(timer);
      events.forEach(([type, fn]) => document.removeEventListener(type, fn, true));
    };
    const done = () => {
      stop();
      try {
        sessionStorage.setItem(key, '1');
      } catch {
        /* see above */
      }
    };
    const across = (selector: string) =>
      [...document.querySelectorAll(selector)].some((el) => {
        const r = el.getBoundingClientRect();
        return r.top < innerHeight / 2 && r.bottom > innerHeight / 2;
      });
    const atForm = () => {
      const r = document.getElementById('start')?.getBoundingClientRect();
      return !!r && r.top < innerHeight && r.bottom > 0;
    };
    const show = (leaving = false) => {
      const now = Date.now();
      // someone who has reached the form needs no invitation to it
      if (atForm()) return done();
      if (document.hidden || now - touched < CALM || now - scrolled < 500) return;
      if (document.activeElement?.matches('input, textarea, select, iframe, [contenteditable="true"]')) return;
      if (document.querySelector('dialog[open], [aria-label="Close menu"]')) return;
      if (across(QUIET) || (!leaving && across(HERO))) return;
      done();
      dialog.showModal();
    };

    const onTouch = (e: Event) => {
      touched = Date.now();
      // they are already on their way to the form
      if (e.type === 'click' && (e.target as Element).closest('[data-pick-plan], a[href="#start"]')) done();
    };
    const onScroll = () => {
      scrolled = Date.now();
    };
    const onLeave = (e: Event) => {
      const m = e as MouseEvent;
      if (!m.relatedTarget && m.clientY <= 0 && Date.now() - start > EXIT_AFTER) show(true);
    };
    const events: [string, (e: Event) => void][] = [
      ['pointerdown', onTouch],
      ['keydown', onTouch],
      ['input', onTouch],
      ['click', onTouch],
      ['scroll', onScroll],
      ['mouseout', onLeave],
    ];
    events.forEach(([type, fn]) => document.addEventListener(type, fn, true));
    const timer = setInterval(() => {
      if (atForm()) return done();
      const depth = scrollY / Math.max(document.documentElement.scrollHeight - innerHeight, 1);
      if (depth >= DEPTH || Date.now() - start >= WAIT) show();
    }, 500);
    return stop;
  }, [product]);

  if (!trial) return null;

  const close = () => ref.current?.close();
  const take = () => {
    close();
    // keyboard and screen readers continue from the form, not from where the dialog opened
    requestAnimationFrame(() => {
      const form = document.getElementById('start');
      form?.setAttribute('tabindex', '-1');
      form?.focus({ preventScroll: true });
    });
  };

  return (
    <dialog ref={ref} className="trial-pop" aria-labelledby="trial-pop-title" aria-describedby="trial-pop-lead" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="trial-pop-head">
        <Image src={logo} alt="" width={44} height={44} />
        <p>
          <b>{product}</b>
          <span>{trial.name}</span>
        </p>
        <button type="button" onClick={close} aria-label="Close">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 5l10 10M15 5L5 15" />
          </svg>
        </button>
      </div>
      <div className="trial-pop-body">
        <h2 id="trial-pop-title">{title}</h2>
        <ul>
          {points.map((point) => (
            <li key={point}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4.5 10.5l3.5 3.5 7.5-8" />
              </svg>
              {point}
            </li>
          ))}
        </ul>
        <p id="trial-pop-lead">{trial.note} Our team sets it up with you.</p>
        <a className="btn btn-lime" href="#start" data-pick-plan="trial" onClick={take}>
          Start free trial
        </a>
        <button type="button" className="trial-pop-later" onClick={close}>
          Not now
        </button>
      </div>
    </dialog>
  );
}
