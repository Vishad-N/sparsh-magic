import type { ReactNode } from 'react';
import './section-art.css';

const scenes: ReactNode[] = [
  // Choice 1 eats your profit: coins drain out of the profit stack.
  <svg key="profit" viewBox="0 0 240 130">
    <text className="ca-txt" x="20" y="26">Profit</text>
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i} className={`ca-coin ca-d${i}`}>
        <ellipse className="ca-pale" cx="78" cy={108 - i * 16} rx="44" ry="11" />
        <text className="ca-rs" x="78" y={112 - i * 16} textAnchor="middle">₹</text>
      </g>
    ))}
    <path className="ca-line ca-dash" d="M140 50c34 0 46 16 50 48" />
    <path className="ca-line" d="M179 88l11 12 10-13" />
    <text className="ca-txt ca-sm" x="190" y="122" textAnchor="middle">Salary</text>
  </svg>,
  // Choice 2 eats your growth: the line climbs, hits a ceiling and goes flat.
  <svg key="growth" viewBox="0 0 240 130">
    <text className="ca-txt" x="20" y="26">Growth</text>
    <path className="ca-line ca-dash" d="M20 48H220" />
    <path className="ca-rule" d="M20 112H220" />
    <path className="ca-draw" pathLength={1} d="M24 106C58 100 76 70 104 60s38-2 56 0 34-1 56 0" />
    <g className="ca-stop">
      <circle className="ca-pale" cx="216" cy="60" r="13" />
      <path className="ca-line" d="M211 55l10 10M221 55l-10 10" />
    </g>
  </svg>,
  // Choice 3: one executive plus the system, and the line keeps rising.
  <svg key="system" viewBox="0 0 240 130">
    <circle className="ca-glass" cx="52" cy="78" r="34" />
    <circle className="ca-white" cx="52" cy="67" r="12" />
    <path className="ca-white" d="M29 102c2-14 12-20 23-20s21 6 23 20a34 34 0 0 1-46 0Z" />
    <path className="ca-plus" d="M104 66v24M92 78h24" />
    <rect className="ca-glass" x="126" y="26" width="98" height="94" rx="16" />
    {[26, 42, 60].map((h, i) => (
      <rect key={i} className={`ca-bar ca-d${i}`} x={145 + i * 23} y={106 - h} width="15" height={h} rx="6" />
    ))}
    <g className="ca-spark">
      <circle className="ca-gold" cx="206" cy="26" r="17" />
      <path className="ca-tick" d="M198 26l6 6 10-12" />
    </g>
  </svg>,
];

export function ChoiceArt({ index }: { index: number }) {
  return (
    <span className={`ca ca-${index + 1}`} aria-hidden="true">
      {scenes[index]}
    </span>
  );
}

const icons: Record<string, string> = {
  Manufacturing: 'M3 21V10l6 4v-4l6 4V5h6v16ZM7 18h2M12 18h2M17 18h1',
  Retail: 'M5 8h14l-1 13H6ZM9 8V6a3 3 0 0 1 6 0v2',
  Distribution: 'M2 6h11v11H2ZM13 10h5l4 4v3h-9M6.500 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17.500 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
  Services: 'M3 8h18v13H3ZM9 8V4h6v4M3 13h18M12 11v4',
  Education: 'M2 9l10-5 10 5-10 5ZM6 11v6c4 3 8 3 12 0v-6M22 9v7',
  Healthcare: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
  Hospitality: 'M3 18h18M5 18a7 7 0 0 1 14 0M12 11V8M10 8h4',
};

export function IndustryIcon({ name }: { name: string }) {
  return icons[name] ? (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path pathLength={1} d={icons[name]} />
    </svg>
  ) : null;
}

/** Two companies on the same axes: one on systems keeps climbing, one without goes flat. */
export function RaceArt() {
  return (
    <svg className="cx-race" viewBox="0 0 300 190" aria-hidden="true">
      <path className="rule" d="M20 40H280M20 90H280M20 140H280" />
      <path className="you" pathLength={1} d="M24 152C70 140 92 122 130 120s70 4 146 0" />
      <path className="mnc" pathLength={1} d="M24 152C84 142 112 112 158 92S232 56 272 30" />
      <circle className="ring" cx="272" cy="30" r="14" />
      <circle className="dot" cx="272" cy="30" r="9" />
      <circle className="dim" cx="276" cy="120" r="7" />
      <text x="238" y="98" textAnchor="middle" className="on">With a system</text>
      <text x="216" y="150" textAnchor="middle">Without one</text>
    </svg>
  );
}

/** "Whose phone rings?": the owner's phone, with each problem from the copy arriving as a call. */
export function PhoneArt() {
  return (
    <svg className="cx-phone" viewBox="0 0 400 210" aria-hidden="true">
      <circle className="wave" cx="82" cy="105" r="66" />
      <circle className="wave late" cx="82" cy="105" r="66" />
      <g className="set">
        <rect className="body" x="40" y="18" width="84" height="174" rx="22" />
        <rect className="screen" x="48" y="28" width="68" height="154" rx="16" />
        <rect className="notch" x="68" y="35" width="28" height="7" rx="3.500" />
        <circle className="gold" cx="82" cy="98" r="27" />
        <path className="handset" d="M70 84c-3 3-3 9 2 17s12 14 17 15 8-1 9-5l-9-6-5 4c-4-2-8-6-10-10l4-5-5-10Z" />
        <text x="82" y="156" textAnchor="middle" className="who">Owner</text>
      </g>
      {['Key person resigns', 'Salary dispute', 'Compliance notice'].map((t, i) => (
        <g key={t} className={`note n${i}`} transform={`translate(0 ${i * 58})`}>
          <rect className="chip" x="174" y="26" width="214" height="42" rx="14" />
          <circle className="gold" cx="197" cy="47" r="7" />
          <text x="215" y="52">{t}</text>
        </g>
      ))}
    </svg>
  );
}

/** A question comes in, the answer lands and is ticked off. */
export function FaqArt() {
  return (
    <svg className="cx-faqart" viewBox="0 0 320 190" aria-hidden="true">
      <g className="ask">
        <path className="glass" d="M38 16h156a22 22 0 0 1 22 22v34a22 22 0 0 1-22 22H62l-30 22 8-27a22 22 0 0 1-24-22V38a22 22 0 0 1 22-22Z" />
        <text x="116" y="78" textAnchor="middle">?</text>
      </g>
      <g className="reply">
        <path className="gold" d="M150 86h132a22 22 0 0 1 22 22v28a22 22 0 0 1-21 22l8 26-30-26H150a22 22 0 0 1-22-22v-28a22 22 0 0 1 22-22Z" />
        <path className="tick" pathLength={1} d="M189 122l20 20 37-40" />
      </g>
    </svg>
  );
}
