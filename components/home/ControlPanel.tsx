'use client';

import { useEffect, useRef, useState } from 'react';
import './control-panel.css';

type Mode = 'chaos' | 'system';

/* an example team, shown to explain the product. Not a client record. */
const STATES = {
  chaos: { followUps: 37, score: 60, done: 71, trend: [44, 52, 39, 50, 41, 49, 40, 46] },
  system: { followUps: 3, score: 92, done: 96, trend: [42, 50, 55, 66, 70, 81, 88, 96] },
};

const MICRO = [
  { label: 'Hours returned today', value: '3.5' },
  { label: 'Roles with clear ownership', value: '12 of 12' },
];

const DURATION = 1200;

/** Ease-out count towards `to`. One value drives label, arc and needle, so they stay in step. */
function useTween(to: number) {
  const [value, setValue] = useState(to);
  const current = useRef(to);
  useEffect(() => {
    const from = current.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = still ? 1 : Math.min(1, (now - start) / DURATION);
      current.current = from + (to - from) * (1 - Math.pow(1 - p, 4));
      setValue(current.current);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return value;
}

const ARC = 'M10 62a50 50 0 0 1 100 0';

function Gauge({ label, value }: { label: string; value: number }) {
  const v = useTween(value);
  return (
    <div className="cp-gauge">
      <svg viewBox="0 0 120 70" aria-hidden="true">
        <path className="track" d={ARC} pathLength={100} />
        <path className="fill" d={ARC} pathLength={100} style={{ strokeDashoffset: 100 - v }} />
        <path className="needle" d="M60 62H24" transform={`rotate(${v * 1.8} 60 62)`} />
        <circle className="hub" cx="60" cy="62" r="5" />
      </svg>
      <b>{Math.round(v)}%</b>
      <span>{label}</span>
    </div>
  );
}

const line = (trend: number[]) => 'M' + trend.map((v, i) => `${i * 40},${64 - v * 0.62}`).join(' L');

/** Hero product view: the same team before and after the Sparsh Magic System. */
export default function ControlPanel() {
  const [mode, setMode] = useState<Mode>('chaos');
  const touched = useRef(false);
  const s = STATES[mode];
  const followUps = useTween(s.followUps);

  /* show the change once, then leave the control to the visitor */
  useEffect(() => {
    /* the opening scan covers the hero on a first visit, so wait for it to lift (5.45s) */
    const scan = document.querySelector('.boot') && !document.documentElement.classList.contains('boot-seen') ? 5450 : 0;
    const t = setTimeout(() => !touched.current && setMode('system'), scan + 2400);
    return () => clearTimeout(t);
  }, []);

  const pick = (m: Mode) => {
    touched.current = true;
    setMode(m);
  };

  return (
    <figure className="cp" data-mode={mode}>
      <div className="cp-bar">
        <b>control panel</b>
        <div className="cp-switch" role="group" aria-label="Compare">
          <button type="button" aria-pressed={mode === 'chaos'} onClick={() => pick('chaos')}>
            Chaos
          </button>
          <button type="button" aria-pressed={mode === 'system'} onClick={() => pick('system')}>
            With the system
          </button>
        </div>
      </div>

      <div className="cp-kpi">
        <span>Founder follow-ups today</span>
        <b>{Math.round(followUps)}</b>
      </div>

      <div className="cp-gauges">
        <Gauge label="Accountability score" value={s.score} />
        <Gauge label="Tasks done on time" value={s.done} />
      </div>

      <div className="cp-spark">
        <span>Task completion, last 8 weeks</span>
        <svg viewBox="-4 0 288 68" preserveAspectRatio="none" aria-hidden="true">
          {/* keyed by mode so each change redraws the line */}
          <path key={mode} d={line(s.trend)} pathLength={1} />
        </svg>
      </div>
      <p className="cp-note">Illustrative team, not a client record</p>

      <dl className="cp-micro">
        {MICRO.map((m) => (
          <div key={m.label}>
            <dt>{m.label}</dt>
            <dd>
              <span className="off" aria-hidden={mode === 'system'}>
                Not tracked
              </span>
              <span className="on" aria-hidden={mode === 'chaos'}>
                {m.value}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
