'use client';

/**
 * Motion for the Website behaviour page: figures count up, and each panel plays when it scrolls into view.
 * The page is complete without it. Nothing moves when the visitor has asked for reduced motion.
 */
import { useEffect } from 'react';

const FIGURES = '.in-figure b,.in-hero-stats dd,.in-sign-value>b,.in-device>b,.in-bar-value,.in-gauge-text b';
const STAGGERED = ['.in-col', '.in-bars>li', '.in-signs>li', '.in-device', '.in-hero-stats>div'];

/** Counts the element's own text node up from 0, so React keeps hold of the same node. Ends on the exact words. */
function countUp(el: Element, frames: number[]) {
  const node = el.firstChild;
  const words = node?.nodeValue ?? '';
  const found = /^([\d,]+)(\.\d+)?(%?)$/.exec(words);
  if (!node || !found) return () => {};
  const target = Number(`${found[1].replace(/,/g, '')}${found[2] ?? ''}`);
  const places = found[2] ? found[2].length - 1 : 0;
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - start) / 900));
    node.nodeValue = t === 1 ? words : `${(target * (1 - (1 - t) ** 3)).toLocaleString('en-IN', { minimumFractionDigits: places, maximumFractionDigits: places })}${found[3]}`;
    if (t < 1) frames.push(requestAnimationFrame(step));
  };
  step(start);
  return () => {
    node.nodeValue = words;
  };
}

export default function Alive() {
  useEffect(() => {
    const page = document.querySelector('.in-cw');
    if (!page || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const selector of STAGGERED) page.querySelectorAll<HTMLElement>(selector).forEach((el) => el.style.setProperty('--i', String([...el.parentElement!.children].indexOf(el))));

    const frames: number[] = [];
    const restore: (() => void)[] = [];
    const blocks = page.querySelectorAll('.in-band,.in-panel');
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          seen.unobserve(entry.target);
          entry.target.classList.remove('is-waiting');
          entry.target.querySelectorAll(FIGURES).forEach((el) => restore.push(countUp(el, frames)));
        }
      },
      { threshold: 0.15 },
    );
    blocks.forEach((block) => {
      if (block.getBoundingClientRect().top > innerHeight) block.classList.add('is-waiting');
      seen.observe(block);
    });
    return () => {
      seen.disconnect();
      frames.forEach(cancelAnimationFrame);
      restore.forEach((put) => put());
      blocks.forEach((block) => block.classList.remove('is-waiting'));
    };
  });
  return null;
}
