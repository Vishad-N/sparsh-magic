'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { hrmsGains } from '@/lib/hrms';
import GainView from './GainViews';
import './gain.css';

/** Three gains as tabs; the screen beside them shows the answer for the one in focus. */
export default function GainExplorer() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (e: KeyboardEvent, i: number) => {
    const next = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? i - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const n = (next + hrmsGains.length) % hrmsGains.length;
    setActive(n);
    tabs.current[n]?.focus();
  };

  const gain = hrmsGains[active];
  return (
    <div className="ge">
      <div className="ge-tabs" role="tablist" aria-label="What HROrbit gives your business" aria-orientation="vertical">
        {hrmsGains.map((g, i) => (
          <div key={g.id} className="ge-item" data-on={active === i}>
            <button
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              id={`gain-tab-${g.id}`}
              aria-selected={active === i}
              aria-controls="gain-panel"
              tabIndex={active === i ? 0 : -1}
              onClick={() => setActive(i)}
              onKeyDown={(e) => move(e, i)}
            >
              <span className="ge-n">{i + 1}</span>
              <span className="ge-name">{g.name}</span>
            </button>
            <ul>
              {g.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="ge-screen" role="tabpanel" id="gain-panel" aria-labelledby={`gain-tab-${gain.id}`}>
        <p className="ge-bar">
          <b>{gain.short}</b>
          <span>Sample data</span>
        </p>
        {/* keyed so each screen replays its animation */}
        <GainView key={gain.id} id={gain.id} />
      </div>
    </div>
  );
}
