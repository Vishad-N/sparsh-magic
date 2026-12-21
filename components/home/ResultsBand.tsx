import CountUp from '@/components/CountUp';
import { benefits, stats } from '@/lib/data';
import './results-band.css';

/* the same four figures as the Results page, each with a small drawing of what it measures */
const HEADLINE = [
  { value: <CountUp to={stats.profit} />, unit: '%', title: 'Profit increase', text: 'From focused execution and fewer leaks, with the same team.', art: <path pathLength={1} d="M4 38C22 36 28 28 42 29S66 24 78 16s22-8 38-12" /> },
  { value: stats.cost, unit: '%', title: 'Annual cost reduction', text: 'Right roles, right output. Less waste, not mass layoffs.', art: <path pathLength={1} d="M4 6h22v10h22v8h22v8h22v8h24" /> },
  { value: <CountUp to={stats.msmes} />, unit: '+', title: 'MSMEs transformed', text: 'Built from real Indian case studies, not imported theory.', art: <path pathLength={1} d="M8 40V26M24 40V20M40 40V28M56 40V14M72 40V22M88 40V8M104 40V16" /> },
  { value: <CountUp to={32} />, unit: 'K+', title: 'Team members analysed', text: 'Patterns from 32,000+ people across industries.', art: <path strokeWidth="6" d="M8 8h.1M23 8h.1M38 8h.1M53 8h.1M68 8h.1M83 8h.1M98 8h.1M15 21h.1M30 21h.1M45 21h.1M60 21h.1M75 21h.1M90 21h.1M105 21h.1M8 34h.1M23 34h.1M38 34h.1M53 34h.1M68 34h.1M83 34h.1M98 34h.1" /> },
];

/** Proof in one glance: four headline figures, then what each part of the system moves. */
export default function ResultsBand() {
  return (
    <section className="rb" aria-labelledby="rb-h">
      <div className="rb-wrap">
        <h2 id="rb-h">
          What changes when the <span>system runs</span>
        </h2>
        <ul className="rb-top">
          {HEADLINE.map((s) => (
            <li key={s.title}>
              <svg viewBox="0 0 120 44" aria-hidden="true">
                {s.art}
              </svg>
              <p className="rb-num">
                {s.value}
                <sup>{s.unit}</sup>
              </p>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ul>
        <ul className="rb-more">
          {benefits.map((b) => (
            <li key={b.title}>
              <b>{b.metric}</b>
              <h3>{b.title}</h3>
              <span>{b.metricLabel}</span>
            </li>
          ))}
        </ul>
        <p className="rb-note">Reported across Sparsh Magic client engagements. Individual results depend on implementation.</p>
      </div>
    </section>
  );
}
