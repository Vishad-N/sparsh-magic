import type { Metadata } from 'next';
import Button from '@/components/Button';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

/* seven pillar nodes along a rising route; the fourth is the missing page */
const NODES = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ x: 36 + i * 58, y: 300 - i * 34 - Math.sin(i * 1.2) * 18 }));
const GONE = 3;

export default function NotFound() {
  return (
    <section className="nf">
      <div className="wrap nf-grid">
        <div>
          <span className="eyebrow">Error 404 · Page not found</span>
          <h1 className="h1">This page isn’t on the map.</h1>
          <p className="lead">The page you’re looking for has moved or never existed. Let’s put you back into a system that works.</p>
          <div className="btn-row">
            <Button href="/" variant="lime" arrow>
              Back to home
            </Button>
            <Button href="/aura" variant="ghost">
              Start AURA Scan
            </Button>
          </div>
        </div>
        <div className="nf-route dark" aria-hidden="true">
          <svg viewBox="0 0 420 360">
            {NODES.slice(1).map((n, i) => (
              <line key={i} className={i === GONE - 1 || i === GONE ? 'cut' : ''} x1={NODES[i].x} y1={NODES[i].y} x2={n.x} y2={n.y} />
            ))}
            {NODES.map((n, i) => (
              <g key={i} className={i === GONE ? 'gone' : i >= 5 ? 'top' : ''} transform={`translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})`}>
                <circle r="15" />
                <text y="4" textAnchor="middle">
                  {i === GONE ? '?' : `P${i + 1}`}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>
    </section>
  );
}
