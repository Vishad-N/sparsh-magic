'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { industries } from '@/lib/data';
import './floors.css';

const LOADING_MS = 2200;
const at = (i: number) => ({ '--i': i }) as CSSProperties;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/* ---------- loaders, one per trade (120 x 120) ---------- */

const Spoon = () => (
  <>
    <ellipse cx="60" cy="14" rx="7" ry="11" />
    <path d="M60 25v26" />
  </>
);

const Gear = ({ r, teeth }: { r: number; teeth: number }) => (
  <>
    <circle r={r} />
    <circle r={r / 3} />
    {range(teeth).map((i) => (
      <path key={i} d={`M0 ${-r}v-7`} transform={`rotate(${(i * 360) / teeth})`} />
    ))}
  </>
);

const LOADERS: Record<string, ReactNode> = {
  restaurants: (
    <>
      <circle cx="60" cy="60" r="28" />
      <circle className="soft" cx="60" cy="60" r="18" />
      <g className="orbit">
        <g transform="rotate(90 60 60)">
          <Spoon />
        </g>
        <g transform="rotate(-90 60 60)">
          <Spoon />
        </g>
      </g>
    </>
  ),
  manufacturing: (
    <>
      <g transform="translate(46 54)">
        <g className="spin">
          <Gear r={24} teeth={10} />
        </g>
      </g>
      <g transform="translate(86 82)">
        <g className="spin back">
          <Gear r={14} teeth={7} />
        </g>
      </g>
    </>
  ),
  retail: (
    <>
      {[44, 60, 76].map((x, i) => (
        <rect key={x} className="drop" style={at(i)} x={x - 6} y="14" width="12" height="12" rx="3" />
      ))}
      <path d="M30 48h60l-6 52H36z" />
      <path d="M45 58V46a15 15 0 0130 0v12" />
    </>
  ),
  fitness: (
    <>
      <g className="lift">
        <path d="M26 56h68" />
        <rect x="18" y="38" width="10" height="36" rx="4" />
        <rect x="92" y="38" width="10" height="36" rx="4" />
        <rect x="8" y="46" width="10" height="20" rx="4" />
        <rect x="102" y="46" width="10" height="20" rx="4" />
      </g>
      <path className="soft" d="M32 100h56" />
    </>
  ),
};

/* ---------- charts. Every figure is an example, not a client result ---------- */

const Ring = ({ value, tone }: { value: number; tone: string }) => (
  <svg aria-hidden="true" viewBox="0 0 80 80" className={tone}>
    <circle className="track" cx="40" cy="40" r="32" />
    <circle className="arc" cx="40" cy="40" r="32" pathLength={100} strokeDasharray={`${value} 100`} transform="rotate(-90 40 40)" />
  </svg>
);

const Bars = ({ values, tone, target }: { values: number[]; tone: string; target?: number }) => (
  <svg aria-hidden="true" viewBox="0 0 80 80" className={tone}>
    {values.map((v, i) => (
      <rect key={i} className="grow" style={at(i)} x={4 + i * (76 / values.length)} y={76 - v} width={76 / values.length - 6} height={v} rx="3" />
    ))}
    {target ? <path className="target" d={`M0 ${76 - target}H80`} /> : null}
  </svg>
);

/** `lit` of `total` small shapes switched on, in a grid `cols` wide. */
const Units = ({ total, lit, cols, tone, square }: { total: number; lit: number[]; cols: number; tone: string; square?: boolean }) => {
  const step = 80 / cols;
  const top = (80 - Math.ceil(total / cols) * step) / 2;
  return (
    <svg aria-hidden="true" viewBox="0 0 80 80" className={tone}>
      {range(total).map((i) => (
        <rect
          key={i}
          className={lit.includes(i) ? 'pop on' : 'pop'}
          style={at(i)}
          x={(i % cols) * step + 2}
          y={top + Math.floor(i / cols) * step + 2}
          width={step - 4}
          height={step - 4}
          rx={square ? 3 : step}
        />
      ))}
    </svg>
  );
};

const Clock = () => (
  <svg aria-hidden="true" viewBox="0 0 80 80" className="good">
    <circle className="track" cx="40" cy="40" r="32" />
    <circle className="arc" cx="40" cy="40" r="32" pathLength={60} strokeDasharray="14 60" transform="rotate(-90 40 40)" />
    <path className="hand" d="M40 40V16M40 40l16 4" />
  </svg>
);

type Metric = { value: string; note: string; tone: 'good' | 'mid' | 'bad'; chart: ReactNode };

/* same order as each industry's first three KPIs in lib/data */
const METRICS: Record<string, Metric[]> = {
  manufacturing: [
    { value: '940', note: 'units, target 1,000', tone: 'good', chart: <Bars tone="good" values={[58, 64, 68]} target={72} /> },
    { value: '91%', note: 'right the first time', tone: 'mid', chart: <Ring value={91} tone="mid" /> },
    { value: '3.2 h', note: 'lost this week', tone: 'bad', chart: <Units tone="bad" total={24} cols={6} lit={[4, 11, 17]} square /> },
  ],
  retail: [
    { value: '286', note: 'walk-ins today', tone: 'mid', chart: <Bars tone="mid" values={[34, 52, 46, 68, 40]} /> },
    { value: '2 in 10', note: 'walk-ins buy', tone: 'bad', chart: <Units tone="bad" total={10} cols={5} lit={[0, 1]} /> },
    { value: '₹1,840', note: 'per bill', tone: 'good', chart: <Bars tone="good" values={[38, 46, 55, 70]} /> },
  ],
  fitness: [
    { value: '4 in 10', note: 'leads join', tone: 'mid', chart: <Units tone="mid" total={10} cols={5} lit={[0, 1, 2, 3]} /> },
    {
      value: '78%',
      note: 'came in this week',
      tone: 'good',
      chart: <Units tone="good" total={28} cols={7} lit={range(28).filter((i) => ![3, 9, 13, 20, 24, 27].includes(i))} square />,
    },
    { value: '62%', note: 'renewed', tone: 'mid', chart: <Ring value={62} tone="mid" /> },
  ],
  restaurants: [
    { value: '14 min', note: 'order to table', tone: 'good', chart: <Clock /> },
    { value: '34%', note: 'of sales, target 30%', tone: 'mid', chart: <Ring value={34} tone="mid" /> },
    { value: '2.8', note: 'turns per table', tone: 'good', chart: <Units tone="good" total={9} cols={3} lit={[0, 1, 2, 3, 4, 5, 6]} /> },
  ],
};

const STATUS = { good: 'On track', mid: 'Watch', bad: 'Act now' };

function Floor({ ind }: { ind: (typeof industries)[number] }) {
  const ref = useRef<HTMLLIElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  /* "done" on the server, so the figures are there without scripts */
  const [phase, setPhase] = useState<'wait' | 'loading' | 'done'>('done');

  const run = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clearTimeout(timer.current);
    setPhase('loading');
    timer.current = setTimeout(() => setPhase('done'), LOADING_MS);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setPhase('wait');
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        run();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer.current);
    };
  }, []);

  return (
    <li ref={ref} className="fl" data-phase={phase}>
      <div className="fl-head">
        <div>
          <h3>
            <Link href={`/industries/${ind.slug}`}>{ind.title}</Link>
          </h3>
          <p>{ind.outcome}</p>
        </div>
        <button type="button" onClick={run} aria-label={`Replay the ${ind.title} scorecard`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12a7 7 0 107-7H7m0 0l3-3M7 5l3 3" />
          </svg>
        </button>
      </div>

      <div className="fl-stage">
        <div className="fl-loader" aria-hidden="true">
          <svg viewBox="0 0 120 120">{LOADERS[ind.slug]}</svg>
          <span>Reading the floor</span>
        </div>
        <dl>
          {METRICS[ind.slug]?.map((m, i) => (
            <div key={ind.kpis[i]} style={at(i)}>
              <dt>{ind.kpis[i]}</dt>
              <dd className="chart" aria-hidden="true">
                {m.chart}
              </dd>
              <dd className="value">{m.value}</dd>
              <dd className="note">{m.note}</dd>
              <dd className={`status ${m.tone}`}>{STATUS[m.tone]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </li>
  );
}

export default function Floors() {
  return (
    <ul className="fls">
      {industries
        .filter((x) => x.primary)
        .map((ind) => (
          <Floor key={ind.slug} ind={ind} />
        ))}
    </ul>
  );
}
