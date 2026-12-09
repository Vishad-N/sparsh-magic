'use client';

import { useEffect, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { levels, pillars, type PillarKey } from '@/lib/data';
import './matrix.css';

/* an example reading, to show what a scan result looks like */
const SAMPLE = [3, 2, 4, 2, 1, 3, 2];
const stage = (level: number) => (level < 2 ? 'low' : level < 4 ? 'mid' : 'high');
const vars = (v: Record<string, string | number>) => v as CSSProperties;

const PILLAR_ICON: Record<PillarKey, string> = {
  clarity: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10-3a3 3 0 100 6 3 3 0 000-6z',
  ownership: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-4 4-6 8-6s7 2 8 6',
  rhythm: 'M20 11a8 8 0 00-14-4L4 9m0-5v5h5M4 13a8 8 0 0014 4l2-2m0 5v-5h-5',
  metrics: 'M4 20V11M10 20V4M16 20v-6M22 20H2',
  solving: 'M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.8.7 1 1.5 1 2.5h6c0-1 .2-1.8 1-2.5A6 6 0 0012 3z',
  growth: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  rewards: 'M8 4h8v6a4 4 0 01-8 0zM8 6H4c0 3 2 4 4 4m8-4h4c0 3-2 4-4 4m-4 0v5m-4 5h8l-1-3H9z',
};

const Glyph = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

/* head and shoulders, centred on 0,0 */
const Person = () => (
  <>
    <circle cy="-7" r="7" />
    <path d="M-12 15c0-9 5-13 12-13s12 4 12 13z" />
  </>
);

const TEAM = [46, 118, 190, 262];
/* how many of the four people own their result at each level */
const OWNERS = [0, 0, 1, 2, 3, 4, 4];

/** Who is driving the work: the founder's pushes fade as people turn green. */
function TeamScene({ level }: { level: number }) {
  const owners = OWNERS[level];
  return (
    <svg
      className="mx-scene"
      viewBox="0 0 308 160"
      role="img"
      aria-label={`${owners} of 4 people own their result without a push from the founder`}
    >
      <g className="founder" transform="translate(154 28)">
        <circle className="halo" r="26" />
        <Person />
      </g>
      {TEAM.map((x, i) => {
        const owns = i < owners;
        return (
          <g key={x} data-owns={owns}>
            <path className="push" d={`M154 58 L${x} 98`} />
            <g className="member" transform={`translate(${x} 122)`}>
              <circle className="halo" r="24" />
              <Person />
              <path className="tick" d="M8 -20l5 5 9-10" />
            </g>
          </g>
        );
      })}
      {/* the top two levels: owners help each other */}
      <path className="peer" data-on={level >= 5} d="M60 148q22 14 44 0M132 148q22 14 44 0M204 148q22 14 44 0" />
    </svg>
  );
}

/** The 7 × 7 grid as a climb. Hover, tap or use arrow keys to read any checkpoint. */
export default function Matrix() {
  const [cell, setCell] = useState({ p: 1, l: 4 });
  const [sample, setSample] = useState(false);
  const [playing, setPlaying] = useState(false);
  const pillar = pillars[cell.p];
  const level = levels[cell.l];

  /* walk the chosen pillar from level 1 to 7, then stop */
  useEffect(() => {
    if (!playing) return;
    if (cell.l === 6) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setCell((c) => ({ ...c, l: c.l + 1 })), 900);
    return () => clearTimeout(t);
  }, [playing, cell.l]);

  const pick = (p: number, l: number) => {
    setPlaying(false);
    setCell({ p, l });
  };

  const play = () => {
    if (playing) return setPlaying(false);
    setCell((c) => ({ ...c, l: 0 }));
    setPlaying(true);
  };

  /* left / right change the level, up / down change the pillar */
  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    const step: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const d = step[e.key];
    if (!d) return;
    e.preventDefault();
    const p = Math.max(0, Math.min(6, cell.p + d[0]));
    const l = Math.max(0, Math.min(6, cell.l + d[1]));
    pick(p, l);
    e.currentTarget.querySelector<HTMLButtonElement>(d[0] ? `[data-p="${p}"]` : `[data-l="${l}"]`)?.focus();
  };

  return (
    <div className="mx">
      <div className="hm-glass mx-board">
        <div className="mx-bar">
          <p>
            {['Founder-dependent', 'Managed', 'Self-driven'].map((name, i) => (
              <span key={name}>
                <i className={['low', 'mid', 'high'][i]} />
                {name}
              </span>
            ))}
          </p>
          <button type="button" className="hm-chip" aria-pressed={sample} onClick={() => setSample((v) => !v)}>
            {sample ? 'Hide sample team' : 'Show a sample team'}
          </button>
        </div>

        <div onKeyDown={move}>
          <div className="mx-pillars" role="group" aria-label="Pillars">
            {pillars.map((p, pi) => (
              <button
                key={p.key}
                type="button"
                data-p={pi}
                aria-pressed={cell.p === pi}
                tabIndex={cell.p === pi ? 0 : -1}
                onClick={() => pick(pi, cell.l)}
              >
                <Glyph d={PILLAR_ICON[p.key]} />
                <span>{p.name}</span>
                {sample && <em className={stage(SAMPLE[pi])}>L{SAMPLE[pi] + 1}</em>}
              </button>
            ))}
          </div>

          {/* the climb: each level is a step higher than the last */}
          <div className="mx-steps" data-sample={sample} role="group" aria-label={`${pillar.name}: the seven levels`}>
            {levels.map((l, li) => {
              const on = cell.l === li;
              return (
                <button
                  key={l.name}
                  type="button"
                  data-l={li}
                  className={stage(li)}
                  data-trail={li < cell.l}
                  data-here={sample && li <= SAMPLE[cell.p]}
                  aria-pressed={on}
                  tabIndex={on ? 0 : -1}
                  aria-label={`${pillar.name}, level ${li + 1}: ${l.name}`}
                  style={vars({ '--h': (li + 1) / 7, '--i': li })}
                  onClick={() => pick(cell.p, li)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && !playing && setCell({ p: cell.p, l: li })}
                >
                  {on && (
                    <svg viewBox="-16 -18 32 36" aria-hidden="true">
                      <Person />
                    </svg>
                  )}
                  <b>{li + 1}</b>
                  <small>{l.name}</small>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="hm-glass mx-detail">
        <div className="mx-head" aria-live={playing ? 'off' : 'polite'}>
          <span className={`mx-badge ${stage(cell.l)}`}>
            <Glyph d={PILLAR_ICON[pillar.key]} />
          </span>
          <div>
            <p>
              {pillar.name}, level {cell.l + 1} of 7
            </p>
            <h3>{level.name}</h3>
          </div>
        </div>
        <p className="mx-text">{level.text}</p>

        <TeamScene level={cell.l} />
        <p className="mx-key">Green means that person delivers without your push</p>

        <button type="button" className="mx-play" onClick={play}>
          <Glyph d={playing ? 'M8 5v14M16 5v14' : 'M7 4l13 8-13 8z'} />
          {playing ? 'Pause' : `Play the ${pillar.name.toLowerCase()} climb`}
        </button>

        <dl>
          <dt>The standard</dt>
          <dd>{pillar.promise}</dd>
          <dt>On the floor</dt>
          <dd>{pillar.example}</dd>
          <dt>First fix</dt>
          <dd>{pillar.fixHint}</dd>
        </dl>
      </div>
    </div>
  );
}
