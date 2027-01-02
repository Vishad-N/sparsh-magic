'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Records for the heatmaps where a page is clicked, how far it is scrolled and which parts stay on screen.
 * It reads positions only: never text, never anything typed. No cookie and no storage, so one page view cannot
 * be linked to the next. Off on the admin pages, inside frames, and for browsers that ask not to be tracked.
 */
const BANDS = 20;
const IDLE_MS = 60_000;
const CONTROL = 'a[href],button,input,select,textarea,label,summary,[role="button"]';

function selectorOf(target: Element): string | null {
  const steps: string[] = [];
  for (let el: Element | null = target; el && el !== document.body && steps.length < 24; el = el.parentElement) {
    if (/^[A-Za-z][\w-]{0,40}$/.test(el.id)) {
      steps.unshift(`#${el.id}`);
      return steps.join('>');
    }
    const tag = el.tagName.toLowerCase();
    let n = 1;
    // temporary layers are not counted: they are gone for some visitors and from the preview
    for (let prev = el.previousElementSibling; prev; prev = prev.previousElementSibling) if (prev.tagName === el.tagName && !prev.hasAttribute('data-transient')) n++;
    steps.unshift(`${tag}:nth-of-type(${n})`);
  }
  return steps.length ? ['body', ...steps].join('>') : null;
}

export default function Track() {
  const path = usePathname();

  useEffect(() => {
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (!path || path.startsWith('/admin') || window.self !== window.top || nav.doNotTrack === '1' || nav.globalPrivacyControl) return;

    const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
    const width = window.innerWidth;
    const device = width <= 767 ? 'mobile' : width <= 1100 ? 'tablet' : 'pc';
    const bands = new Array<number>(BANDS).fill(0);
    const clicks: Record<string, number> = {};
    let depth = 0;
    let seconds = 0;
    let sent = '';
    let active = Date.now();

    const height = () => Math.max(document.documentElement.scrollHeight, 1);
    const look = () => {
      active = Date.now();
      depth = Math.max(depth, Math.min(100, Math.round(((window.scrollY + window.innerHeight) / height()) * 100)));
    };
    const send = () => {
      const body = JSON.stringify({ id, path, device, depth, seconds, bands, clicks });
      if (body === sent) return;
      sent = body;
      // a beacon is still delivered when the page is being closed, where an ordinary request is often dropped
      navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }));
    };
    const click = (e: MouseEvent) => {
      active = Date.now();
      // a click made by code has no pointer behind it
      if (!e.isTrusted || !(e.target instanceof Element) || e.detail === 0 || e.target.closest('[data-transient]')) return;
      const selector = selectorOf(e.target.closest(CONTROL) ?? e.target);
      if (selector && (selector in clicks || Object.keys(clicks).length < 60)) clicks[selector] = (clicks[selector] ?? 0) + 1;
    };
    const tick = () => {
      if (document.visibilityState !== 'visible' || Date.now() - active > IDLE_MS || seconds >= 3600) return;
      seconds++;
      const slice = height() / BANDS;
      for (let i = 0; i < BANDS; i++) {
        const middle = (i + 0.5) * slice - window.scrollY;
        if (middle >= 0 && middle < window.innerHeight) bands[i]++;
      }
    };
    const hidden = () => document.visibilityState === 'hidden' && send();

    // a new page is still at the old scroll position for a moment
    const first = window.setTimeout(() => {
      look();
      send();
    }, 1500);
    const clock = window.setInterval(tick, 1000);
    const beat = window.setInterval(send, 15_000);
    window.addEventListener('scroll', look, { passive: true });
    window.addEventListener('pointermove', look, { passive: true });
    window.addEventListener('keydown', look);
    window.addEventListener('click', click, true);
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', send);
    return () => {
      clearTimeout(first);
      clearInterval(clock);
      clearInterval(beat);
      window.removeEventListener('scroll', look);
      window.removeEventListener('pointermove', look);
      window.removeEventListener('keydown', look);
      window.removeEventListener('click', click, true);
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', send);
      // leaving before the first look (a quick bounce or a redirect) records nothing
      if (sent) send();
    };
  }, [path]);

  return null;
}
