'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import { hrmsGains, hrmsMeasureTitles } from '@/lib/hrms';
import './measures.css';

/* One small drawing per measure, all on the same 120 x 64 canvas and stroke style. */
const ART: ReactNode[] = [
  <g key="0"><rect x="6" y="8" width="26" height="12" rx="4" /><rect x="6" y="26" width="26" height="12" rx="4" /><rect x="6" y="44" width="26" height="12" rx="4" /><path d="M32 14h22q6 0 6 6v4M32 32h28M32 50h22q6 0 6-6v-4" /><circle cx="86" cy="32" r="16" className="f" /><path d="M78 32l6 6 11-12" className="w" /></g>,
  <g key="1"><path d="M10 54h100" /><rect x="14" y="30" width="12" height="24" rx="4" className="f" /><rect x="34" y="22" width="12" height="32" rx="4" className="f" /><rect x="54" y="14" width="12" height="40" rx="4" className="f" /><rect x="74" y="24" width="12" height="30" rx="4" className="f" /><rect x="94" y="10" width="12" height="44" rx="4" className="f" /><rect x="14" y="20" width="12" height="8" rx="3" className="a" /><rect x="54" y="6" width="12" height="6" rx="3" className="a" /></g>,
  <g key="2">{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={i} cx={14 + (i % 4) * 30} cy={18 + Math.floor(i / 4) * 28} r="8" className={i === 2 ? 'a' : i === 6 ? 's' : 'f'} />)}<path d="M10 62h100" className="d" /></g>,
  <g key="3"><path d="M10 40h100" /><circle cx="18" cy="40" r="6" className="f" /><circle cx="48" cy="40" r="6" className="f" /><circle cx="78" cy="40" r="6" className="a" /><circle cx="106" cy="40" r="6" /><path d="M18 22h30M48 22v10M78 22v10" /><rect x="40" y="8" width="48" height="14" rx="7" className="f" /></g>,
  <g key="4"><rect x="8" y="30" width="104" height="14" rx="7" /><rect x="8" y="30" width="72" height="14" rx="7" className="f" /><path d="M92 20v8M88 24h8" className="a" /><path d="M92 54l-5-8h10z" className="a f" /><path d="M20 12h20M20 58h40" className="d" /></g>,
  <g key="5"><circle cx="60" cy="32" r="22" /><path d="M60 18v14l10 6" className="w2" /><path d="M96 14l8-6M98 32h12M96 50l8 6M24 14l-8-6M22 32H10M24 50l-8 6" className="a" /></g>,
  <g key="6"><circle cx="38" cy="32" r="22" className="t" /><path d="M38 10a22 22 0 1 1-20.900 29" className="f2" /><path d="M30 33l6 6 11-12" /><path d="M72 22h38M72 34h30M72 46h22" className="d" /></g>,
  <g key="7"><rect x="8" y="6" width="104" height="16" rx="8" className="f" /><rect x="8" y="26" width="104" height="16" rx="8" /><rect x="8" y="46" width="104" height="16" rx="8" /><path d="M20 14l5 5 9-10" className="w" /><circle cx="98" cy="34" r="4" className="a f" /><circle cx="98" cy="54" r="4" className="a f" /></g>,
  <g key="8"><path d="M10 54h100M10 10v44" /><path d="M14 16c18 2 22 18 38 20s24 8 40 12l14 2" className="line" /><path d="M14 16c18 2 22 18 38 20s24 8 40 12l14 2V54H14z" className="f t" stroke="none" /><circle cx="106" cy="50" r="5" className="a f" /></g>,
];

const GROUP_LABEL = ['Visibility', 'Operations', 'Control'];

/** The nine points as a bento board. Pick a gain to light up its three. */
export default function Measures() {
  const [g, setG] = useState<number | null>(null);
  let n = 0;
  return (
    <div className="ms">
      <div className="ms-filter" role="group" aria-label="Filter by gain">
        <button type="button" aria-pressed={g === null} onClick={() => setG(null)}>All nine</button>
        {hrmsGains.map((x, i) => (
          <button key={x.id} type="button" data-g={i} aria-pressed={g === i} onClick={() => setG(g === i ? null : i)}>
            <span>{i + 1}</span>
            {GROUP_LABEL[i]}
          </button>
        ))}
      </div>
      <ul className="ms-grid">
        {hrmsGains.flatMap((gain, gi) =>
          gain.points.map((p) => {
            const i = n++;
            return (
              <li key={p} data-g={gi} data-on={g === null || g === gi} data-big={[0, 1, 5, 6, 7, 8].includes(i)} style={{ '--i': i } as CSSProperties}>
                <svg viewBox="0 0 120 64" aria-hidden="true">{ART[i]}</svg>
                <small>{GROUP_LABEL[gi]}</small>
                <b>{hrmsMeasureTitles[i]}</b>
                <p>{p}</p>
              </li>
            );
          }),
        )}
      </ul>
    </div>
  );
}
