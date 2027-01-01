'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { Plan } from '@/lib/pbtaas';
import TrialPopupForm, { INTENTS, type Intent } from './TrialPopupForm';
import './trial-popup.css';

const DEPTH = 0.4; // share of the page scrolled
const WAIT = 15_000; // or this long on the page
const EXIT_AFTER = 8_000; // exit intent counts only after a first read
const CALM = 4_000; // after the last tap or keystroke
/* sections the dialog never lands on while they fill the middle of the screen */
const QUIET = '.vc-video, #check, .cx-qa, #find, #plans, footer';

/**
 * One free-trial dialog per solution page, at most once per visit.
 * Trial, tool expert and free training are all requested inside it.
 */
export default function TrialPopup({
  product,
  leadProduct = product,
  logo,
  title,
  points,
  plans,
}: {
  product: string;
  /** The name the lead is filed under, where it differs from the one shown. */
  leadProduct?: string;
  logo: string;
  title: string;
  points: string[];
  plans: Plan[];
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const trial = plans.find((p) => p.id === 'trial');
  // null shows the offer; an intent shows its form
  const [intent, setIntent] = useState<Intent | null>(null);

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
    const show = () => {
      const now = Date.now();
      // someone who has reached the form needs no invitation to it
      if (atForm()) return done();
      if (document.hidden || now - touched < CALM || now - scrolled < 500) return;
      if (document.activeElement?.matches('input, textarea, select, iframe, [contenteditable="true"]')) return;
      if (document.querySelector('dialog[open], [aria-label="Close menu"]')) return;
      if (across(QUIET)) return;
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
      if (!m.relatedTarget && m.clientY <= 0 && Date.now() - start > EXIT_AFTER) show();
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
  // back to the offer: focus returns to the button that opened the form
  const back = () => {
    const from = intent;
    setIntent(null);
    requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>(`[data-intent="${from}"]`)?.focus());
  };

  return (
    <dialog ref={ref} className="trial-pop" aria-label={`${product}: ${intent ? INTENTS[intent].title : title}`}
      // a tap outside never throws away a half-filled form
      onClick={(e) => e.target === e.currentTarget && !intent && close()}
    >
      <div className="trial-pop-head">
        <Image src={logo} alt="" width={44} height={44} />
        <p>
          <b>{product}</b>
          <span>{intent ? INTENTS[intent].tab : trial.name}</span>
        </p>
        <button type="button" onClick={close} aria-label="Close">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 5l10 10M15 5L5 15" />
          </svg>
        </button>
      </div>
      {intent ? (
        <TrialPopupForm product={leadProduct} intent={intent} onIntent={setIntent} onBack={back} onClose={close} />
      ) : (
      <div className="trial-pop-body">
        <h2>{title}</h2>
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
        <p>{trial.note} Our team sets it up with you.</p>
        <button type="button" className="btn btn-lime" data-intent="trial" onClick={() => setIntent('trial')}>
          Start free trial
        </button>
        <div className="trial-pop-more">
          <button type="button" data-intent="expert" onClick={() => setIntent('expert')}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 14v-2a8 8 0 0116 0v2M4 14a2 2 0 012-2h1v6H6a2 2 0 01-2-2zm16 0a2 2 0 00-2-2h-1v6h1a2 2 0 002-2zm-2 4c0 2-2.500 3-6 3" />
            </svg>
            Book a tool expert
          </button>
          <button type="button" data-intent="training" onClick={() => setIntent('training')}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2.500 9L12 4.500 21.500 9 12 13.500zM6.500 11.500v4.500c3 3 8 3 11 0v-4.500M21.500 9v6" />
            </svg>
            Free tool training
          </button>
        </div>
        <button type="button" className="trial-pop-later" onClick={close}>
          Not now
        </button>
      </div>
      )}
    </dialog>
  );
}
