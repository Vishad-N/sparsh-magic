'use client';

import { useEffect, useRef, useState } from 'react';
import { hiringStages } from '@/lib/hiring';
import StageVisual from './StageVisual';

/** Scroll through the five stages; the pinned screen follows along. */
export default function Journey() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);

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
    <div className="hi-journey">
      <ol ref={list}>
        {hiringStages.map((s, i) => (
          <li key={s.id} id={`stage-${s.id}`} data-i={i} data-on={active === i}>
            <p className="hi-stage-name">{s.name}</p>
            <h3>{s.benefit}</h3>
            <p>{s.message}</p>
            <div className="hi-inline">
              <StageVisual id={s.id} />
            </div>
            <h4>You get</h4>
            <ul className="hi-get">
              {s.deliverables.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
            <h4>You measure</h4>
            <ul className="hi-chips">
              {s.measures.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <div className="hi-pinned">
        <div className="hi-window">
          <div className="hi-bar">
            <b>{hiringStages[active].benefit}</b>
            <span className="hi-progress">
              {hiringStages.map((s, i) => (
                <i key={s.id} data-on={i <= active} />
              ))}
            </span>
          </div>
          {/* keyed so each stage replays its animation */}
          <StageVisual key={hiringStages[active].id} id={hiringStages[active].id} />
        </div>
      </div>
    </div>
  );
}
