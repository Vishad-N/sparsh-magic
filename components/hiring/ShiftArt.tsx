/**
 * One picture per before/after row. The same objects start in disarray and move
 * into order when the section switches, so the change is visible, not just read.
 */
import type { CSSProperties, ReactNode } from 'react';
import { Person } from './scenes';

/** Move something between its before (a) and after (b) place. */
function M({ a, b = 'none', oa = 1, ob = 1, d = 0, children }: { a: string; b?: string; oa?: number; ob?: number; d?: number; children: ReactNode }) {
  return (
    <g className="m" style={{ '--a': a, '--b': b, '--oa': oa, '--ob': ob, transitionDelay: `${d}ms` } as CSSProperties}>
      {children}
    </g>
  );
}

const at = (x: number, y: number, turn = 0, size = 1) => `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${size})`;

/** A small CV centred on (0, 0). */
const Cv = () => (
  <>
    <rect className="s-paper s-edge" x="-17" y="-23" width="34" height="46" rx="4" />
    <circle className="s-skin1" cx="-7" cy="-12" r="5" />
    <path className="s-text" d="M3 -14h8M-9 0h18M-9 9h18M-9 16h12" />
  </>
);

const Badge = ({ tone, mark }: { tone: 'action' | 'warn'; mark: 'tick' | 'ask' }) => (
  <>
    <circle className={`s-${tone}`} r="13" />
    <path className="s-mark" d={mark === 'tick' ? 'M-6 0l4 5 8-9' : 'M-4 -4c1-6 11-4 8 1-1 2-4 2-4 5M0 7v.5'} />
  </>
);

/** Employer brand: an unanswered notice becomes a place people walk up to. */
const Brand = (
  <>
    <M a={at(120, 56, -7)} b={at(120, 48)}>
      <rect className="s-paper" x="-34" y="-30" width="68" height="60" rx="6" />
      <path className="s-text" d="M-22 -12h44M-22 0h44M-22 12h28" />
      <rect className="s-chart" x="-34" y="-30" width="68" height="10" rx="5" />
    </M>
    {([[44, 1, 'action'], [196, 2, 'chart'], [82, 3, 'warn']] as const).map(([x, skin, shirt], i) => (
      <M key={x} a={at(x < 120 ? -40 : 280, 66)} b={at(i === 2 ? 76 : x, i === 2 ? 78 : 62)} oa={0} d={i * 120}>
        <Person x={0} y={0} s={i === 2 ? 0.75 : 0.95} skin={skin} shirt={shirt} />
      </M>
    ))}
    <M a={at(120, 20, 0, 0.4)} b={at(172, 24)} oa={0} d={400}>
      <path className="s-action" d="M0 12C-22 -4 -8 -18 0 -6C8 -18 22 -4 0 12z" />
    </M>
  </>
);

/** Role clarity: a vague page gains named criteria. */
const Role = (
  <>
    <M a={at(120, 52, 5)} b={at(88, 52)}>
      <rect className="s-paper" x="-44" y="-40" width="88" height="80" rx="7" />
      <rect className="s-brand" x="-30" y="-28" width="40" height="8" rx="4" />
    </M>
    {[0, 1, 2].map((i) => (
      <M key={i} a={at([96, 138, 108][i], [52, 62, 78][i], [-16, 12, -6][i])} b={at(70, 50 + i * 16)} oa={0.45} d={i * 110}>
        <path className="s-text" d="M0 0h34" />
      </M>
    ))}
    {[0, 1, 2].map((i) => (
      <M key={i} a={at(58, 50 + i * 16, 0, 0.2)} b={at(58, 50 + i * 16)} oa={0} d={250 + i * 140}>
        <path className="s-check" d="M-5 0l3 4 6-8" />
      </M>
    ))}
    <M a={at(172, 30, 14)} b={at(180, 52, 0, 0.3)} oa={1} ob={0}>
      <Badge tone="warn" mark="ask" />
    </M>
    <M a={at(180, 52, 0, 0.4)} b={at(180, 52)} oa={0} d={300}>
      <circle className="s-action" r="28" />
      <circle className="s-paper" r="18" />
      <circle className="s-action" r="8" />
    </M>
  </>
);

/** Screening: a heap of CVs becomes a ranked three. */
const Pile = (
  <>
    {[
      [96, 62, -28],
      [150, 46, 22],
      [118, 54, -6],
    ].map(([x, y, r], i) => (
      <M key={`k${i}`} a={at(x, y, r)} b={at(66 + i * 54, 52)} d={i * 100}>
        <Cv />
      </M>
    ))}
    {[
      [70, 44, 16],
      [172, 64, -20],
      [130, 70, 34],
      [100, 34, -12],
    ].map(([x, y, r], i) => (
      <M key={`x${i}`} a={at(x, y, r)} b={at(x, 120, r)} ob={0} d={i * 60}>
        <Cv />
      </M>
    ))}
    <M a={at(66, 24, 0, 0.2)} b={at(80, 28)} oa={0} d={450}>
      <Badge tone="action" mark="tick" />
    </M>
  </>
);

/** Interviews: three different judgements become three matching scorecards. */
const Panel = (
  <>
    {([[52, 1, 'action'], [120, 2, 'chart'], [188, 3, 'warn']] as const).map(([x, skin, shirt], i) => (
      <g key={x}>
        <g transform={`translate(${x} 76)`}>
          <Person x={0} y={0} s={0.8} skin={skin} shirt={shirt} />
        </g>
        <M a={at(x + [-6, 8, -2][i], [30, 20, 38][i], [-12, 9, -4][i], [1, 0.75, 1.15][i])} b={at(x, 30)} d={i * 110}>
          <rect className="s-paper" x="-24" y="-20" width="48" height="38" rx="8" />
          <M a="none" oa={1} ob={0}>
            <path className="s-mark" d={['M-4 -8c1-6 11-4 8 1-1 2-4 2-4 5M0 6v.5', 'M0 -10v10M0 7v.5', 'M-12 0q6-8 12 0t12 0'][i]} />
          </M>
          <M a="none" oa={0} ob={1} d={200}>
            <path className="s-check" d="M-14 -9l3 3 5-6M-14 2l3 3 5-6" />
            <path className="s-text" d="M0 -8h13M0 3h13" />
          </M>
        </M>
      </g>
    ))}
  </>
);

/** Candidate view: loose pieces gather into one profile. */
const Profile = (
  <>
    <M a={at(120, 52, 0, 0.5)} b={at(120, 50)} oa={0} d={150}>
      <rect className="s-paper" x="-70" y="-38" width="140" height="76" rx="9" />
    </M>
    <M a={at(46, 34, -18)} b={at(80, 44)}>
      <circle className="s-chart" r="19" />
      <circle className="s-skin1" cy="-4" r="7" />
      <path className="s-skin1" d="M-11 14c1-14 21-14 22 0z" />
    </M>
    <M a={at(194, 28, 20)} b={at(138, 28)} d={100}>
      <rect className="s-brand" x="-24" y="-8" width="48" height="16" rx="8" />
      <path className="s-pill" d="M-12 0h24" />
    </M>
    <M a={at(60, 80, 14)} b={at(138, 50)} d={200}>
      <rect className="s-action" x="-24" y="-8" width="48" height="16" rx="8" />
      <path className="s-mark" d="M-12 0h24" />
    </M>
    <M a={at(184, 76, -15)} b={at(138, 72)} d={300}>
      <rect className="s-warn" x="-24" y="-8" width="48" height="16" rx="8" />
      <path className="s-mark" d="M-12 0h24" />
    </M>
  </>
);

/** Decision trail: a lost reason becomes steps leading to a recorded choice. */
const Trail = (
  <>
    <M a={at(0, 0)} oa={0.35}>
      <path className="s-trail" d="M44 66C80 20 112 92 150 52S190 40 196 44" />
    </M>
    {[
      [58, 80, 52, 62],
      [104, 28, 98, 56],
      [150, 82, 144, 52],
    ].map(([ax, ay, bx, by], i) => (
      <M key={i} a={at(ax, ay, [-20, 15, -10][i])} b={at(bx, by)} d={i * 140}>
        <M a="none" ob={0}>
          <rect className="s-warn" x="-14" y="-14" width="28" height="28" rx="4" />
          <path className="s-mark" d="M-4 -4c1-6 11-4 8 1-1 2-4 2-4 5M0 7v.5" />
        </M>
        <M a="none" oa={0} d={250}>
          <Badge tone="action" mark="tick" />
        </M>
      </M>
    ))}
    <M a={at(196, 44, -30, 0.3)} b={at(196, 44)} oa={0} d={550}>
      <circle className="s-chart" r="24" />
      <path className="s-mark" d="M-10 0l7 8 14-16" />
    </M>
  </>
);

const ART: Record<string, ReactNode> = { brand: Brand, role: Role, screening: Pile, interviews: Panel, profile: Profile, record: Trail };

export default function ShiftArt({ id }: { id: string }) {
  return (
    <svg className="hi-shift-art" viewBox="0 0 240 104" aria-hidden="true">
      {ART[id]}
    </svg>
  );
}
