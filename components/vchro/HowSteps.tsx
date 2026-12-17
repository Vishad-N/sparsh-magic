'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { cxSteps, cxWhyJunior } from '@/lib/vchro';
import './how-steps.css';

/** One looping scene per step, in the order of `cxSteps`. Each acts out its step's copy. */
const scenes: ReactNode[] = [
  // Set up: structure, roles, policies and compliance load into the system.
  <svg key="setup" viewBox="0 0 240 180">
    {['Structure', 'Roles', 'Policies', 'Compliance'].map((t, i) => (
      <g key={t} className={`cs-row cs-d${i}`} transform={`translate(0 ${i * 38})`}>
        <rect className="cs-card" x="24" y="17" width="192" height="31" rx="10" />
        <rect className="cs-track" x="138" y="29" width="42" height="7" rx="3.500" />
        <rect className={`cs-fill cs-d${i}`} x="138" y="29" width="42" height="7" rx="3.500" />
        <text className="cs-txt" x="38" y="37">{t}</text>
        <circle className={`cs-gold cs-pop cs-d${i}`} cx="197" cy="32.500" r="9" />
        <path className={`cs-tick cs-pop cs-d${i}`} d="M193 32.500l3 3 5.500-6" />
      </g>
    ))}
  </svg>,

  // Train: the executive is shown what to do, when, and how to report it.
  <svg key="train" viewBox="0 0 240 180">
    <circle className="cs-halo" cx="66" cy="90" r="50" />
    <circle className="cs-card" cx="66" cy="90" r="40" />
    <circle className="cs-fig" cx="66" cy="77" r="14" />
    <path className="cs-fig" d="M40 118c2-16 13-23 26-23s24 7 26 23a40 40 0 0 1-52 0Z" />
    <g className="cs-cap">
      <path className="cs-gold" d="M66 31 98 45 66 59 34 45Z" />
      <path className="cs-gold" d="M48 54v11c10 8 26 8 36 0V54l-18 8Z" />
      <path className="cs-tassel" d="M95 47v18" />
    </g>
    {['What to do', 'When', 'How to report'].map((t, i) => (
      <g key={t} className={`cs-say cs-d${i}`} transform={`translate(0 ${i * 46})`}>
        <rect className="cs-card" x="122" y="28" width="108" height="32" rx="16" />
        <circle className="cs-gold" cx="138" cy="44" r="6" />
        <text className="cs-txt cs-sm" x="150" y="48">{t}</text>
      </g>
    ))}
  </svg>,

  // Auto-trigger: the bell rings and each task is raised on time.
  <svg key="trigger" viewBox="0 0 240 180">
    <circle className="cs-ping" cx="58" cy="90" r="34" />
    <circle className="cs-ping cs-late" cx="58" cy="90" r="34" />
    <circle className="cs-card" cx="58" cy="90" r="38" />
    <g className="cs-bell">
      <path className="cs-gold" d="M58 66a19 19 0 0 0-19 19v15l-6 9h50l-6-9V85a19 19 0 0 0-19-19Z" />
      <path className="cs-gold" d="M50 113a8 8 0 0 0 16 0Z" />
    </g>
    {['Hiring needs', 'Reviews', 'Compliance', 'Retention'].map((t, i) => (
      <g key={t} className={`cs-task cs-d${i}`} transform={`translate(0 ${i * 38})`}>
        <rect className="cs-card" x="112" y="18" width="118" height="30" rx="10" />
        <circle className="cs-gold" cx="128" cy="33" r="5" />
        <text className="cs-txt cs-sm" x="141" y="37">{t}</text>
      </g>
    ))}
  </svg>,

  // Review: one dashboard with headcount, cost, attrition and productivity.
  <svg key="review" viewBox="0 0 240 180">
    <rect className="cs-card" x="20" y="14" width="200" height="152" rx="18" />
    <text className="cs-txt cs-sm" x="38" y="40">Headcount</text>
    <text className="cs-txt cs-sm" x="136" y="40">Cost</text>
    {[28, 40, 34, 50].map((h, i) => (
      <rect key={i} className={`cs-col cs-d${i}`} x={38 + i * 19} y={104 - h} width="12" height={h} rx="5" />
    ))}
    <path className="cs-line" pathLength={1} d="M136 64l20 10 18-4 28 26" />
    <path className="cs-rule" d="M38 116H202" />
    <text className="cs-txt cs-sm" x="38" y="138">Attrition</text>
    <text className="cs-txt cs-sm" x="136" y="138">Productivity</text>
    <rect className="cs-track" x="38" y="147" width="66" height="7" rx="3.500" />
    <rect className="cs-bar1" x="38" y="147" width="22" height="7" rx="3.500" />
    <rect className="cs-track" x="136" y="147" width="66" height="7" rx="3.500" />
    <rect className="cs-bar2" x="136" y="147" width="56" height="7" rx="3.500" />
  </svg>,
];

const whyIcons = [
  'M12 3a7 7 0 0 0-4 12.700V18h8v-2.300A7 7 0 0 0 12 3ZM9 21h6',
  'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3.500 2',
  'M12 3 4 6v6c0 5 3.500 8 8 9 4.500-1 8-4 8-9V6l-8-3ZM8.500 12l2.500 2.500 4.500-5',
];

export default function HowSteps() {
  const ref = useRef<HTMLDivElement>(null);

  // Loops run only while on screen. Without JS, or with reduced motion, scenes show their finished frame.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      el.dataset.play = e.isIntersecting ? 'on' : 'off';
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="cs" ref={ref}>
      <ol className="cs-steps">
        {cxSteps.map((s, i) => (
          <li key={s.name}>
            <div className="cs-scene" aria-hidden="true">
              {scenes[i]}
            </div>
            <div className="cs-copy">
              <i aria-hidden="true">{i + 1}</i>
              <h3>{s.name}</h3>
              <p>{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="cs-why">
        <h3>Why it works with a junior HR person</h3>
        <ul>
          {cxWhyJunior.map((p, i) => (
            <li key={p.lead}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={whyIcons[i]} />
              </svg>
              <span>
                <b>{p.lead}:</b> {p.text}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
