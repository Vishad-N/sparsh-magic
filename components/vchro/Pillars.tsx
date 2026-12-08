'use client';

import { useEffect, useRef, useState } from 'react';
import { vchroPillars } from '@/lib/vchro';
import PillarView from './PillarViews';

/** Scroll through the five problems; the pinned screen shows the answer to each. */
export default function Pillars() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const p = vchroPillars[active];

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
        {vchroPillars.map((x, i) => (
          <li key={x.id} id={x.id} data-i={i} data-on={active === i}>
            <p className="vc-name">{x.name}</p>
            <h3>{x.challenge}</h3>
            <p>{x.outcome}</p>
            <div className="vc-inline vc-window">
              <PillarView id={x.id} />
            </div>
            <ul className="vc-chips" aria-label="What we measure">
              {x.measures.map((m) => (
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
              {vchroPillars.map((x, i) => (
                <i key={x.id} data-on={i <= active} />
              ))}
            </span>
          </div>
          <div className="vc-views">
            {vchroPillars.map((x, i) => (
              <div key={x.id} data-on={active === i} aria-hidden={active !== i}>
                {/* keyed so a scene replays each time it comes forward */}
                <PillarView key={String(active === i)} id={x.id} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
