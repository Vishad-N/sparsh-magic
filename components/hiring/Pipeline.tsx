'use client';

import { useEffect, useState } from 'react';

const COLUMNS = ['Applied', 'Screened', 'Interview', 'Decision'];
const CANDIDATES = [
  { id: 'A', verdict: 'Strong fit', tone: 'good', match: 0.92 },
  { id: 'B', verdict: 'Fit', tone: 'good', match: 0.74 },
  { id: 'C', verdict: 'Review', tone: 'warn', match: 0.48 },
  { id: 'D', verdict: 'Strong fit', tone: 'good', match: 0.86 },
];
/** Four columns plus one beat off the board, so every card loops on its own. */
const CYCLE = COLUMNS.length + 1;

/** Hero product window: sample candidates stream through the hiring stages. */
export default function Pipeline() {
  const [tick, setTick] = useState(3);
  const [playing, setPlaying] = useState(true);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStill(true);
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setTick((n) => n + 1), 1500);
    return () => clearInterval(timer);
  }, [playing]);

  const cards = CANDIDATES.map((c, row) => {
    const n = tick - row + CYCLE * 2;
    // with motion off, show everyone at the outcome
    return { ...c, row, stage: still && !playing ? COLUMNS.length - 1 : n % CYCLE, round: Math.floor(n / CYCLE) };
  });

  return (
    <figure className="hi-window" data-playing={playing}>
      <div className="hi-bar">
        <b>
          Open role: pipeline <span className="hi-live" aria-hidden="true" />
        </b>
        <button type="button" onClick={() => setPlaying((p) => !p)}>
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>
      <div className="hi-cols" aria-hidden="true">
        {COLUMNS.map((c, i) => {
          const here = cards.filter((x) => x.stage === i).length;
          return (
            <span key={c} data-on={here > 0}>
              {c}
              <i key={`${tick}-${here}`}>{here}</i>
            </span>
          );
        })}
      </div>
      <div className="hi-board" role="img" aria-label="Sample candidates moving from application to a recommendation">
        <div className="hi-scan" />
        {cards.map((c) => {
          const column = Math.min(c.stage, COLUMNS.length - 1);
          return (
            // a new round remounts the card, so it enters from the left instead of flying back
            <div key={`${c.id}-${c.round}`} className="hi-lane" data-gone={c.stage === COLUMNS.length} style={{ transform: `translateX(${column * 100}%)`, top: c.row * 64 }}>
              {/* keyed by stage so the lift replays on every move */}
              <div key={column} className={`hi-card${column === 3 ? ` done ${c.tone}` : ''}`}>
                <i>{c.id}</i>
                <span className="hi-body">
                  {column < 3 && <b>Candidate {c.id}</b>}
                  {column === 0 && (
                    <span className="hi-lines">
                      <em />
                      <em />
                    </span>
                  )}
                  {column === 1 && (
                    <span className="hi-meter">
                      <em style={{ transform: `scaleX(${c.match})` }} />
                    </span>
                  )}
                  {column === 2 && (
                    <span className="hi-ticks">
                      {[0, 1, 2].map((k) => (
                        <svg key={k} viewBox="0 0 16 16" style={{ animationDelay: `${0.5 + k * 0.25}s` }}>
                          <circle cx="8" cy="8" r="7" />
                          <path d="M4.5 8.2l2.3 2.4 4.6-5" />
                        </svg>
                      ))}
                    </span>
                  )}
                  {column === 3 && <strong className={c.tone}>{c.verdict}</strong>}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <figcaption>Illustrative screen with sample candidates. Your team makes the final decision.</figcaption>
    </figure>
  );
}
