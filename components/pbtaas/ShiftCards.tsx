'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import './shift-cards.css';

/** A shape that sits at `a` (today, loose) and glides to `b` (in order). */
function M({ a, b, i = 0, only, children }: { a: number[]; b: number[]; i?: number; only?: 'today' | 'after'; children?: ReactNode }) {
  const at = ([x, y, r = 0]: number[]) => `translate(${x}px, ${y}px) rotate(${r}deg)`;
  return (
    <g className="hb-m" data-only={only} style={{ '--a': at(a), '--b': at(b), '--i': i } as CSSProperties}>
      {children}
    </g>
  );
}

const Box = ({ w, h, tone = 'paper' }: { w: number; h: number; tone?: string }) => (
  <rect className={`hb-${tone}`} x={-w / 2} y={-h / 2} width={w} height={h} rx="6" />
);
const Head = ({ tone = 'deep' }: { tone?: string }) => (
  <>
    <circle className={`hb-${tone}`} cy="-6" r="6" />
    <path className={`hb-${tone}`} d="M-11 13c0-17 22-17 22 0z" />
  </>
);
const Tick = () => (
  <>
    <circle className="hb-mint" r="8" />
    <path className="hb-stroke" d="M-4 0l3 3 5-6" />
  </>
);

/* one picture per row of the data, in the same order */
const ART: ReactNode[] = [
  // decisions: all piled on the owner, then held at three levels
  <>
    <path className="hb-link" d="M140 34L60 66M140 34V66M140 34L220 66" />
    <g transform="translate(140 22)"><Head /></g>
    {[60, 140, 220].map((x, i) => (
      <g key={x} transform={`translate(${x} 80)`}><Head tone="brand" /></g>
    ))}
    {[[108, 20], [170, 16], [122, 44]].map(([x, y], i) => (
      <M key={i} i={i} a={[x, y, i * 20 - 20]} b={[[60, 140, 220][i] + 18, 70]}><Box w={18} h={18} tone="warn" /></M>
    ))}
  </>,
  // follow-ups: the same chaser again and again, then a closed list
  <>
    {[[70, 30, -9], [190, 34, 8], [128, 70, -4]].map((a, i) => (
      <M key={i} i={i} a={a} b={[140, 20 + i * 31]}>
        <Box w={150} h={24} />
        <path className="hb-line" d="M-40 0h72" />
        <M a={[-60, 0]} b={[-60, 0]} only="today"><circle className="hb-warn" r="8" /><path className="hb-stroke" d="M0 -4v4M0 3.5v.5" /></M>
        <M a={[-60, 0]} b={[-60, 0]} only="after"><Tick /></M>
      </M>
    ))}
  </>,
  // responsibilities: people and targets adrift, then paired
  <>
    {[0, 1, 2].map((i) => (
      <M key={`p${i}`} i={i} a={[[60, 150, 222][i], [66, 30, 70][i]]} b={[60 + i * 80, 28]}><Head tone="brand" /></M>
    ))}
    {[0, 1, 2].map((i) => (
      <M key={`t${i}`} i={i + 1} a={[[196, 66, 126][i], [22, 26, 78][i], [14, -12, 8][i]]} b={[60 + i * 80, 72]}>
        <Box w={64} h={24} />
        <path className="hb-line" d="M-18 0h36" />
      </M>
    ))}
  </>,
  // reports: loose sheets, then one dashboard
  <>
    <M a={[140, 50]} b={[140, 50]} only="after"><Box w={196} h={92} /></M>
    {[[54, 38, -16, 30], [112, 68, 10, 46], [172, 30, -6, 22], [228, 62, 15, 54]].map(([x, y, r, h], i) => (
      <M key={i} i={i} a={[x, y, r]} b={[74 + i * 44, 84 - h / 2]}>
        <M a={[0, 0]} b={[0, 0]} only="today">
          <Box w={36} h={46} />
          <path className="hb-line" d="M-10 -10h20M-10 0h20M-10 10h12" />
        </M>
        <M a={[0, 0]} b={[0, 0]} only="after"><Box w={30} h={h} tone="brand" /></M>
      </M>
    ))}
  </>,
  // individual-dependent: one person carries it all, then written steps
  <>
    <M a={[140, 76]} b={[36, 50]}><Head /></M>
    <M a={[140, 50]} b={[160, 50]} only="after"><path className="hb-link" d="M-70 0H70" /></M>
    {[0, 1, 2].map((i) => (
      <M key={i} i={i} a={[[132, 150, 138][i], [54, 38, 22][i], [-8, 9, -12][i]]} b={[90 + i * 70, 50]}>
        <Box w={40} h={30} tone="warn" />
        <M a={[0, 0]} b={[0, 0]} only="after"><Box w={40} h={30} /><Tick /></M>
      </M>
    ))}
  </>,
  // reactive: alarms spiking, then a review rhythm
  <>
    <M a={[0, 0]} b={[0, 0]} only="today"><path className="hb-alarm" d="M30 60L62 22 92 84 124 30 150 76 184 14 214 70 250 36" /></M>
    <M a={[0, 0]} b={[0, 0]} only="after"><path className="hb-trend" d="M30 76C80 70 100 58 140 52S210 34 250 22" /></M>
    {[[62, 22], [150, 76], [184, 14]].map((a, i) => (
      <M key={i} i={i} a={a} b={[[70, 140, 218][i], [70, 52, 30][i]]}>
        <M a={[0, 0]} b={[0, 0]} only="today"><circle className="hb-warn" r="9" /></M>
        <M a={[0, 0]} b={[0, 0]} only="after"><Tick /></M>
      </M>
    ))}
  </>,
];

/** The client's before/after rows: each picture falls into order when swapped. */
export default function ShiftCards({ shifts, product }: { shifts: { today: string; after: string }[]; product: string }) {
  const [open, setOpen] = useState<boolean[]>(() => shifts.map(() => false));
  const count = open.filter(Boolean).length;

  return (
    <div className="hb">
      <div className="hb-bar">
        <div role="group" aria-label="Show all habits">
          <button type="button" aria-pressed={count === 0} onClick={() => setOpen(shifts.map(() => false))}>Today</button>
          <button type="button" aria-pressed={count === shifts.length} onClick={() => setOpen(shifts.map(() => true))}>With {product}</button>
        </div>
        <p aria-live="polite">{count} of {shifts.length} swapped</p>
      </div>
      <ul>
        {shifts.map((s, i) => (
          <li key={s.today}>
            <button type="button" aria-pressed={open[i]} onClick={() => setOpen((o) => o.map((v, j) => (j === i ? !v : v)))}>
              <svg viewBox="0 0 280 100" aria-hidden="true">{ART[i]}</svg>
              <span className="hb-today">
                <span>Today</span>
                <s>{s.today}</s>
              </span>
              <span className="hb-after">
                <span>With {product}</span>
                <b>{s.after}</b>
              </span>
              <span className="hb-switch" aria-hidden="true"><i /></span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
