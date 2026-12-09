'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { levels, pillars } from '@/lib/data';
import type { ExplorerItem } from '@/lib/explorer';

const CX = 180;
const CY = 180;
/** Point on pillar axis r at level c (0–6), pushed `out` px past the outer ring. */
const at = (r: number, c: number, out: number): [number, number] => {
  const a = (r / 7) * Math.PI * 2 - Math.PI / 2;
  const d = 28 + c * 17 + out;
  return [Number((CX + Math.cos(a) * d).toFixed(1)), Number((CY + Math.sin(a) * d).toFixed(1))];
};

/**
 * Pillar list + live radar + detail panel. Selecting an item lights its
 * axis; levels 6–7 glow lime. Hovering a level dot reads out its pillar and level.
 */
export default function PillarExplorer({
  items,
  auto = false,
  intro,
  id = 'px',
  stickyView = false,
}: {
  items: ExplorerItem[];
  auto?: boolean;
  intro?: ReactNode;
  id?: string;
  stickyView?: boolean;
}) {
  const [cur, setCur] = useState(0);
  const [hover, setHover] = useState<{ r: number; c: number } | null>(null);
  const [animKey, setAnimKey] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const stop = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }, []);

  const select = useCallback(
    (i: number, user = false) => {
      if (user) stop();
      setCur(i);
      setAnimKey((k) => k + 1);
    },
    [stop],
  );

  useEffect(() => {
    if (!auto || !root.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !timer.current) {
          timer.current = setInterval(() => {
            setCur((c) => (c + 1) % items.length);
            setAnimKey((k) => k + 1);
          }, 3800);
        } else if (!e.isIntersecting) stop();
      },
      { threshold: 0.35 },
    );
    io.observe(root.current);
    return () => {
      io.disconnect();
      stop();
    };
  }, [auto, items.length, stop]);

  const item = items[cur];
  const rowsWithItems = new Set(items.map((x) => x.row));

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    const n =
      e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : (i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length;
    select(n, true);
    tabs.current[n]?.focus();
  };

  return (
    <div className="px" ref={root} onPointerEnter={stop}>
      <div>
        {intro}
        <div className="pillars" role="tablist" aria-orientation="vertical" aria-label="The seven pillars">
          {items.map((it, i) => (
            <button
              key={it.label + i}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`${id}-tab-${i}`}
              className="pillar"
              role="tab"
              aria-selected={i === cur}
              aria-controls={`${id}-panel`}
              tabIndex={i === cur ? 0 : -1}
              onClick={() => select(i, true)}
              onKeyDown={(e) => onKey(e, i)}
            >
              <span className="k">P{it.row + 1}</span>
              <span>
                <b>{it.label}</b>
                {it.sub && <small>{it.sub}</small>}
              </span>
              <span className="chev" aria-hidden="true">
                →
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={`px-view${stickyView ? ' sticky' : ''}`}>
        <div className="fm-wrap">
          <svg className="rd" viewBox="0 0 360 360" role="img" aria-label="Seven pillars on a radar, each with seven levels" onPointerLeave={() => setHover(null)}>
            <defs>
              <linearGradient id={`${id}-sweep`} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#52DDB6" stopOpacity="0" />
                <stop offset="1" stopColor="#52DDB6" stopOpacity="0.28" />
              </linearGradient>
              <radialGradient id={`${id}-glow`}>
                <stop offset="0" stopColor="#52DDB6" stopOpacity="0.22" />
                <stop offset="1" stopColor="#52DDB6" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle className="rd-glow" cx={CX} cy={CY} r="150" fill={`url(#${id}-glow)`} />
            {(() => {
              const d =
                pillars
                  .map((_, r) => {
                    const gap = Math.min((r - item.row + 7) % 7, (item.row - r + 7) % 7);
                    const c = gap === 0 ? 6 : gap === 1 ? 3.6 : gap === 2 ? 2.4 : 1.8;
                    const [x, y] = at(r, c, 0);
                    return `${r ? 'L' : 'M'}${x} ${y}`;
                  })
                  .join('') + 'Z';
              return (
                <g className="rd-profile" aria-hidden="true">
                  <path className="fill" d={d} style={{ d: `path("${d}")` }} />
                  <path className="edge" d={d} style={{ d: `path("${d}")` }} />
                </g>
              );
            })()}
            <g className="rd-orbit o1" aria-hidden="true"><circle cx="180" cy="42" r="2.6" /></g>
            <g className="rd-orbit o2" aria-hidden="true"><circle cx="180" cy="62" r="2" /></g>
            <g className="rd-orbit o3" aria-hidden="true"><circle cx="180" cy="22" r="3" /></g>
            <g className="rd-sweep" aria-hidden="true">
              <path d="M180 180L180 50A130 130 0 0 0 113 67.4Z" fill={`url(#${id}-sweep)`} />
              <line x1="180" y1="180" x2="180" y2="50" />
            </g>
            {levels.map((_, c) => (
              <polygon key={c} style={{ animationDelay: `${c * 0.28}s` }} className={`ring${c >= 5 ? ' top' : ''}`} points={pillars.map((__, r) => at(r, c, 0).join(',')).join(' ')} />
            ))}
            {pillars.map((p, r) => {
              const on = r === item.row;
              const [x, y] = at(r, 6, 0);
              const [nx, ny] = at(r, 6, 34);
              return (
                <g key={p.key} className={`axis${on ? ' on' : ''}${rowsWithItems.has(r) ? ' has' : ''}`}>
                  <line x1={CX} y1={CY} x2={x} y2={y} />
                  <circle className="node" cx={nx} cy={ny} r="16" />
                  <text x={nx} y={ny + 4} textAnchor="middle">
                    P{r + 1}
                  </text>
                </g>
              );
            })}
            <g key={animKey} className="climb">
              {(() => {
                const [x, y] = at(item.row, 6, 0);
                const [nx, ny] = at(item.row, 6, 34);
                return (
                  <>
                    <line className="pulse" x1={CX} y1={CY} x2={x} y2={y} pathLength="100" />
                    <circle className="halo" cx={nx} cy={ny} r="16" />
                  </>
                );
              })()}
              {levels.map((_, c) => {
                const [x, y] = at(item.row, c, 0);
                return <circle key={c} className={`lv${c >= 5 ? ' top' : ''}`} cx={x} cy={y} r={hover?.c === c ? 8 : 5.5} style={{ animationDelay: `${c * 55}ms` }} onPointerEnter={() => setHover({ r: item.row, c })} />;
              })}
            </g>
            <circle className="core" cx={CX} cy={CY} r="5" />
          </svg>
          <div className="fm-read" aria-hidden="true">
            {hover ? (
              <span>
                <b>
                  P{hover.r + 1} {pillars[hover.r].name}
                </b>{' '}
                · L{hover.c + 1} {levels[hover.c].name}
              </span>
            ) : (
              <span>Hover a level to read it</span>
            )}
            <span>7 pillars · 7 levels</span>
          </div>
        </div>

        <div
          key={animKey}
          className="px-detail swap"
          id={`${id}-panel`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${cur}`}
          aria-live="polite"
        >
          {item.tag && <span className="tag">{item.tag}</span>}
          <h3>{item.title}</h3>
          <p>{item.body}</p>
          {item.change && (
            <div className="change">
              <b>WHAT CHANGES FOR THE FOUNDER</b>
              {item.change}
            </div>
          )}
          {item.chips && (
            <ul className="chips">
              {item.chips.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
