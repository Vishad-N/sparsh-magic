'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { hiringShifts } from '@/lib/hiring';
import ShiftArt from './ShiftArt';
import './before-after.css';

const GRADS = [
  ['cmp-blue', 'var(--p-chart)', 'var(--p-brand)'],
  ['cmp-violet', 'var(--hg-rose)', 'var(--hg-violet)'],
  ['cmp-mint', 'var(--p-action)', 'var(--hg-mint)'],
  ['cmp-warm', 'var(--p-warn)', 'var(--hg-rose)'],
  ['cmp-paper', 'var(--p-on-deep)', 'var(--p-on-deep-muted)'],
];

/**
 * One change at a time on a large stage. Drag the handle to wipe between the
 * old way (left) and E-Recruiter (right). The handle sweeps once on its own
 * for each change until the visitor takes hold of it.
 */
export default function BeforeAfter() {
  const [topic, setTopic] = useState(0);
  const [x, setX] = useState(86);
  const [seen, setSeen] = useState<number[]>([]);
  const [inView, setInView] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const s = hiringShifts[topic];
  const after = x < 50;

  const stop = () => cancelAnimationFrame(frame.current);

  const glide = useCallback((from: number, to: number) => {
    cancelAnimationFrame(frame.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setX(to);
    let start = 0;
    const step = (now: number) => {
      start ||= now;
      const t = Math.min(1, (now - start) / 1400);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
      setX(from + (to - from) * ease);
      if (t < 1) frame.current = requestAnimationFrame(step);
    };
    setX(from);
    frame.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setInView(true), { threshold: 0.4 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const t = setTimeout(() => glide(86, 46), 500);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(frame.current);
    };
  }, [inView, topic, glide]);

  useEffect(() => {
    if (x < 60) setSeen((v) => (v.includes(topic) ? v : [...v, topic]));
  }, [x, topic]);

  const open = (i: number) => {
    stop();
    setX(86);
    setTopic(i);
  };

  return (
    <div className="cmp" ref={root}>
      <svg className="cmp-defs" aria-hidden="true">
        <defs>
          {GRADS.map(([id, from, to]) => (
            <linearGradient key={id} id={id} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={from} />
              <stop offset="1" stopColor={to} />
            </linearGradient>
          ))}
        </defs>
      </svg>

      <div className="cmp-list">
        <p aria-live="polite">
          <b>{seen.length}</b> of {hiringShifts.length} changes explored
        </p>
        <span className="cmp-meter" aria-hidden="true">
          <i style={{ transform: `scaleX(${seen.length / hiringShifts.length})` }} />
        </span>
        <ul>
          {hiringShifts.map((h, i) => (
            <li key={h.id}>
              <button type="button" aria-pressed={topic === i} data-seen={seen.includes(i)} onClick={() => open(i)}>
                <span aria-hidden="true">{seen.includes(i) ? '✓' : i + 1}</span>
                {h.topic}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="cmp-main">
        <div className="cmp-stage" style={{ '--x': `${x}%` } as CSSProperties}>
          <div className="cmp-layer now" data-after="true" key={`a${s.id}`}>
            <ShiftArt id={s.id} />
          </div>
          <div className="cmp-layer old" data-after="false" key={`b${s.id}`}>
            <ShiftArt id={s.id} />
          </div>
          <span className="cmp-tag left" data-show={x > 22}>Before</span>
          <span className="cmp-tag right" data-show={x < 70}>With E-Recruiter</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(x)}
            aria-label={`${s.topic}: drag to compare before and with E-Recruiter`}
            aria-valuetext={after ? 'Showing mostly E-Recruiter' : 'Showing mostly before'}
            onPointerDown={stop}
            onKeyDown={stop}
            onChange={(e) => setX(+e.target.value)}
          />
          <span className="cmp-bar" aria-hidden="true">
            <i>
              <svg viewBox="0 0 24 24">
                <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
              </svg>
            </i>
          </span>
        </div>

        <div className="cmp-words">
          <button type="button" data-on={!after} onClick={() => glide(x, 92)}>
            <b>Before</b>
            {s.before}
          </button>
          <button type="button" data-on={after} onClick={() => glide(x, 8)}>
            <b>With E-Recruiter</b>
            {s.after}
          </button>
        </div>
        <button type="button" className="cmp-next" onClick={() => open((topic + 1) % hiringShifts.length)}>
          Next: {hiringShifts[(topic + 1) % hiringShifts.length].topic}
        </button>
      </div>
    </div>
  );
}
