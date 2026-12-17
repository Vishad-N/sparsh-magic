'use client';

import { useEffect, useRef, useState } from 'react';
import { vchroCards } from '@/lib/vchro';
import PillarView from './PillarViews';

/** Scroll through the six areas CHROxpert covers; the pinned screen shows the answer to each. */
export default function Pillars() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const p = vchroCards[active];

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    list.current?.querySelectorAll(':scope > li').forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);

  return (
    <div className="vc-journey">
      <ol ref={list}>
        {vchroCards.map((x, i) => (
          <li key={x.id} id={x.id} data-i={i} data-on={active === i}>
            <p className="vc-name">{x.name}</p>
            <p className="vc-label">What it handles</p>
            <h3>{x.handles}</h3>
            <p className="vc-label">What the owner gets</p>
            <p className="vc-gets">{x.gets}</p>
            <div className="vc-inline vc-window">
              <PillarView id={x.view} />
            </div>
            <ul className="vc-chips" aria-label="What it handles">
              {x.chips.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <div className="vc-pinned">
        <div className="vc-window">
          <div className="vc-bar">
            <b>{p.benefit}</b>
            <span className="vc-progress">
              {vchroCards.map((x, i) => (
                <i key={x.id} data-on={i <= active} />
              ))}
            </span>
          </div>
          <div className="vc-views">
            {vchroCards.map((x, i) => (
              <div key={x.id} data-on={active === i} aria-hidden={active !== i}>
                {/* keyed so a scene replays each time it comes forward */}
                <PillarView key={String(active === i)} id={x.view} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
