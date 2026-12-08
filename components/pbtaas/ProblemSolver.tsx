'use client';

import { useEffect, useRef, useState } from 'react';
import SolveView from './SolveViews';
import './solve.css';

type Pillar = { id: string; tint: string; benefit: string; name: string; challenge: string; outcome: string; measures: string[] };

/** Pick an owner problem; see how the product answers it and what gets measured. */
export default function ProblemSolver({ pillars }: { pillars: Pillar[] }) {
  const [active, setActive] = useState(pillars[0].id);
  const stage = useRef<HTMLDivElement>(null);

  // the feature buttons in the hero are plain #links; open the matching answer
  useEffect(() => {
    const open = (hash: string) => {
      const id = hash.slice(1);
      if (pillars.some((p) => p.id === id)) setActive(id);
    };
    const click = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.('a[href^="#"]');
      if (link) open(link.getAttribute('href')!);
    };
    open(window.location.hash);
    document.addEventListener('click', click);
    return () => document.removeEventListener('click', click);
  }, [pillars]);

  const pick = (id: string) => {
    setActive(id);
    // stacked layout: the answer sits below the list, so bring it into view
    if (window.matchMedia('(max-width: 959px)').matches) {
      requestAnimationFrame(() => stage.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  };

  return (
    <div className="pbt-solver">
      <ul className="pbt-problems">
        {pillars.map((p) => (
          <li key={p.id} id={p.id} style={{ ['--tint' as string]: `var(--p-${p.tint})` }}>
            <button type="button" aria-pressed={active === p.id} onClick={() => pick(p.id)}>
              <b>{p.benefit}</b>
              <span>{p.challenge}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="pbt-answers" ref={stage} aria-live="polite">
        {pillars.map((p) => (
            <article key={p.id} className="pbt-answer" hidden={active !== p.id} style={{ ['--tint' as string]: `var(--p-${p.tint})` }}>
              <h3>{p.benefit}</h3>
              <p className="pbt-name">{p.name}</p>
              <p className="pbt-outcome">{p.outcome}</p>
              <SolveView id={p.id} />
              <h4>What we measure</h4>
              <ul className="pbt-measures">
                {p.measures.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </article>
        ))}
      </div>
    </div>
  );
}
