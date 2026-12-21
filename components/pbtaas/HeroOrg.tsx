import type { CSSProperties } from 'react';
import { FACE, ICONS, type IconName } from './org-art';

/** Sample figures, in lakh: positive earns, negative spends. */
type Dept = [name: string, lakh: number, icon: IconName];

const BRANCHES: { head: Dept; teams: Dept[] }[] = [
  {
    head: ['Sales', 32, 'sales'],
    teams: [
      ['Operations', -14, 'ops'],
      ['Client Success', 14, 'success'],
      ['HR & Admin', -6.5, 'people'],
    ],
  },
  {
    head: ['Marketing', 18, 'marketing'],
    teams: [
      ['IT & Infra', -10, 'it'],
      ['Procurement', -7.2, 'cart'],
      ['Legal', -4, 'legal'],
    ],
  },
];

const all = BRANCHES.flatMap((b) => [b.head, ...b.teams]);
const net = Math.round(all.reduce((sum, d) => sum + d[1], 0) * 10) / 10;
const money = (n: number) => `${n > 0 ? '+' : '−'}₹${Math.abs(n)} L`;
const flow = (lakh: number) => (lakh > 0 ? 'in' : 'out');

type Pt = [number, number];
type Box = { x: number; y: number; w: number; h: number };
type Node = Box & { dept: Dept };
type Wire = { pts: Pt[]; lakh: number };
type Layout = { id: string; w: number; h: number; owner: Box; heads: Node[]; teams: Node[]; wires: Wire[] };

/** Money always travels from the first point to the last: up from earners, down to spenders. */
const wire = (parentToChild: Pt[], lakh: number): Wire => ({ pts: lakh > 0 ? [...parentToChild].reverse() : parentToChild, lakh });

/**
 * A pyramid: the owner stands tall in the middle and the top corners stay empty
 * for the headline and actions (see hero.css). Every line has its own port.
 */
function wide(): Layout {
  const owner = { x: 440, y: 4, w: 260, h: 194 };
  const heads: Node[] = [];
  const teams: Node[] = [];
  const wires: Wire[] = [];
  BRANCHES.forEach((b, c) => {
    const cx = c ? 855 : 285;
    heads.push({ dept: b.head, x: cx - 120, y: 256, w: 240, h: 56 });
    wires.push(wire([[c ? 630 : 510, 198], [c ? 630 : 510, 226], [cx, 226], [cx, 256]], b.head[1]));
    b.teams.forEach((t, i) => {
      const tx = cx + (i - 1) * 190;
      const px = cx + (i - 1) * 64;
      teams.push({ dept: t, x: tx - 86, y: 382, w: 172, h: 122 });
      wires.push(wire([[px, 312], [px, 346], [tx, 346], [tx, 382]], t[1]));
    });
  });
  return { id: 'w', w: 1140, h: 510, owner, heads, teams, wires };
}

/** Phones: each head over its own row of three; the second head is fed by a rail down the side. */
function narrow(): Layout {
  const owner = { x: 40, y: 6, w: 280, h: 112 };
  const heads: Node[] = [];
  const teams: Node[] = [];
  const wires: Wire[] = [];
  BRANCHES.forEach((b, c) => {
    const top = 158 + c * 250;
    heads.push({ dept: b.head, x: 70, y: top, w: 220, h: 56 });
    wires.push(
      wire(
        c
          ? [[40, 62], [5, 62], [5, top + 28], [70, top + 28]]
          : [[180, 118], [180, top]],
        b.head[1],
      ),
    );
    b.teams.forEach((t, i) => {
      const tx = 180 + (i - 1) * 114;
      const px = 180 + (i - 1) * 64;
      teams.push({ dept: t, x: tx - 54, y: top + 100, w: 108, h: 118 });
      wires.push(wire([[px, top + 56], [px, top + 77], [tx, top + 77], [tx, top + 100]], t[1]));
    });
  });
  return { id: 'n', w: 360, h: 632, owner, heads, teams, wires };
}

/** A polyline with rounded corners, and its rough length for constant coin speed. */
function route(pts: Pt[], r = 14) {
  let d = `M${pts[0]}`;
  let length = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const len = Math.hypot(bx - ax, by - ay);
    length += len;
    const next = pts[i + 1];
    if (!next) d += `L${bx},${by}`;
    else if (len) {
      const out = Math.hypot(next[0] - bx, next[1] - by);
      const k = Math.min(r, len / 2, out / 2);
      d += `L${bx - ((bx - ax) / len) * k},${by - ((by - ay) / len) * k}`;
      d += `Q${bx},${by} ${bx + ((next[0] - bx) / (out || 1)) * k},${by + ((next[1] - by) / (out || 1)) * k}`;
    }
  }
  return { d, length };
}

const step = (i: number) => ({ '--i': i }) as CSSProperties;

function Pill({ lakh, x, y }: { lakh: number; x: number; y: number }) {
  return (
    <g className="org-pill" transform={`translate(${x} ${y})`}>
      <rect x="-37" y="-12" width="74" height="24" rx="12" />
      <text y="4.5">{money(lakh)}</text>
    </g>
  );
}

function Icon({ name, x, y, size }: { name: IconName; x: number; y: number; size: number }) {
  return (
    <svg className={`org-ico org-ico-${name}`} x={x} y={y} width={size} height={size} viewBox="0 0 40 40">
      <rect className="bg" width="40" height="40" rx="12" />
      {ICONS[name]}
    </svg>
  );
}

function Chart({ l }: { l: Layout }) {
  const routes = l.wires.map((w) => ({ ...w, ...route(w.pts) }));
  const { owner } = l;
  const phone = l.id === 'n';
  return (
    <svg className={`org-svg org-${l.id}`} viewBox={`0 0 ${l.w} ${l.h}`} aria-hidden="true">
      {/* wires: heavier line, more money */}
      {routes.map((w, i) => (
        <g key={i} data-flow={flow(w.lakh)}>
          <path id={`org-${l.id}-${i}`} className="org-wire" d={w.d} strokeWidth={2 + Math.abs(w.lakh) / 9} />
          <path className="org-dash" d={w.d} />
        </g>
      ))}

      {/* coins ride the same paths, under the cards, so they leave one card and land in the next */}
      {routes.map((w, i) => {
        const dur = Math.max(w.length / 60, 1.4);
        const count = w.length > 150 ? 2 : 1;
        return Array.from({ length: count }, (_, n) => (
          <g key={`${i}-${n}`} className="org-coin" data-flow={flow(w.lakh)}>
            <circle r="7.5" />
            <text y="3.6">₹</text>
            <animateMotion dur={`${dur.toFixed(2)}s`} begin={`-${((n / count) * dur + i * 0.31).toFixed(2)}s`} repeatCount="indefinite">
              <mpath href={`#org-${l.id}-${i}`} />
            </animateMotion>
          </g>
        ));
      })}

      <g transform={`translate(${owner.x} ${owner.y})`}>
        <g className="org-node org-owner" style={step(0)}>
          <rect className="org-halo" width={owner.w} height={owner.h} rx="24" />
          <rect className="org-box" width={owner.w} height={owner.h} rx="24" />
          {phone ? (
            <>
              <svg x="10" y="10" width="92" height="92" viewBox="0 0 96 96">
                {FACE}
              </svg>
              <text className="org-title" x="118" y="34">
                Owner / Founder
              </text>
              <text className="org-sub" x="118" y="60">
                Net this month
              </text>
              <text className="org-net" x="118" y="92">
                {money(net)}
              </text>
            </>
          ) : (
            <g className="org-mid">
              <svg x={owner.w / 2 - 52} y="8" width="104" height="104" viewBox="0 0 96 96">
                {FACE}
              </svg>
              <text className="org-title" x={owner.w / 2} y="130">
                Owner / Founder
              </text>
              <text className="org-net" x={owner.w / 2} y="161">
                {money(net)}
              </text>
              <text className="org-sub" x={owner.w / 2} y="182">
                Net this month
              </text>
            </g>
          )}
        </g>
      </g>

      {l.heads.map((h, i) => (
        <g key={h.dept[0]} transform={`translate(${h.x} ${h.y})`}>
          <g className="org-node org-head" data-flow={flow(h.dept[1])} style={step(i + 1)}>
            <rect className="org-box" width={h.w} height={h.h} rx="18" />
            <Icon name={h.dept[2]} x={8} y={8} size={40} />
            <text className="org-name" x="58" y="33">
              {h.dept[0]}
            </text>
            <Pill lakh={h.dept[1]} x={h.w - 47} y={28} />
          </g>
        </g>
      ))}

      {l.teams.map((t, i) => (
        <g key={t.dept[0]} transform={`translate(${t.x} ${t.y})`}>
          <g className="org-node org-team" data-flow={flow(t.dept[1])} style={step(i + 3)}>
            <rect className="org-box" width={t.w} height={t.h} rx="18" />
            <Icon name={t.dept[2]} x={t.w / 2 - (phone ? 21 : 24)} y={12} size={phone ? 42 : 48} />
            <text className="org-name org-mid" x={t.w / 2} y={phone ? 74 : 80}>
              {t.dept[0]}
            </text>
            <Pill lakh={t.dept[1]} x={t.w / 2} y={t.h - 23} />
          </g>
        </g>
      ))}

      {/* ports: where each line meets its card */}
      {routes.map((w, i) =>
        [w.pts[0], w.pts[w.pts.length - 1]].map(([x, y], end) => (
          <circle key={`${i}-${end}`} className="org-port" data-flow={flow(w.lakh)} cx={x} cy={y} r="4.5" />
        )),
      )}
    </svg>
  );
}

const WIDE = wide();
const NARROW = narrow();

/** The owner's view: every department, and whether it earns or spends. */
export default function HeroOrg() {
  return (
    <div
      className="org"
      role="img"
      aria-label={`Sample org chart. Sales, Marketing and Client Success earn; Operations, HR, IT, Procurement and Legal spend. Net ${money(net)} lakh this month.`}
    >
      <Chart l={WIDE} />
      <Chart l={NARROW} />
      <p className="org-key" aria-hidden="true">
        <span data-flow="in">Money earned flows up</span>
        <span data-flow="out">Money spent flows down</span>
        <span>Sample figures</span>
      </p>
    </div>
  );
}
