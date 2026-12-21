import Link from 'next/link';
import './home-cta.css';

/** The home page ask: one line drawn from the section above it, the free check, and a way to talk. */
export default function HomeCta({ title, text, action = 'Find My Team’s Growth Gap' }: { title: string; text: string; action?: string }) {
  return (
    <aside className="hc-band" aria-label={title}>
      <div className="hc-card">
        {/* the two circles of the mark, with profit climbing across them */}
        <svg className="hc-art" viewBox="0 0 96 96" aria-hidden="true">
          <circle className="hc-teal" cx="38" cy="56" r="32" />
          <circle className="hc-rose" cx="64" cy="56" r="26" />
          <circle className="hc-dot" cx="70" cy="14" r="8" />
          <path d="M14 68l20-18 14 9 30-32M62 27h16v16" pathLength={1} />
        </svg>
        <div className="hc-copy">
          <p>{title}</p>
          <span>{text}</span>
        </div>
        <div className="hc-asks">
          <a className="hc-go" href="#quiz">
            {action}
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 10h11M11 5l5 5-5 5" />
            </svg>
          </a>
          <Link className="hc-talk" href="/contact">
            Talk to our team
          </Link>
        </div>
      </div>
    </aside>
  );
}
