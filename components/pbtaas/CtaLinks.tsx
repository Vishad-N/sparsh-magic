import './nudge.css';

/**
 * The two asks as a banner that is hard to scroll past. Both land on the request
 * form; `data-pick-*` preselects the plan and, if the visitor has typed nothing,
 * notes what brought them there.
 */
export default function CtaLinks({ note, line }: { note?: string; line: string }) {
  return (
    <div className="cta-row">
      {/* profit climbing: bars rise, the arrow breaks out, a coin lands */}
      <svg className="cta-art" viewBox="0 0 96 96" aria-hidden="true">
        <circle className="cta-halo" cx="48" cy="52" r="40" />
        <rect className="cta-bar" x="18" y="58" width="13" height="22" rx="3" />
        <rect className="cta-bar b2" x="37" y="46" width="13" height="34" rx="3" />
        <rect className="cta-bar b3" x="56" y="32" width="13" height="48" rx="3" />
        <path className="cta-trend" d="M14 50l22-16 14 8 28-26M64 14h16v16" pathLength={1} />
        <g className="cta-coin">
          <circle cx="24" cy="22" r="13" />
          <text x="24" y="27.500">₹</text>
        </g>
      </svg>
      <div className="cta-copy">
        <p>{line}</p>
        <span>Our team sets it up with you.</span>
      </div>
      <div className="cta-asks">
        <a className="btn liquid btn-lime cta-go" href="#start" data-pick-plan="trial" data-pick-note={note}>
          Start free trial
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 10h11M11 5l5 5-5 5" />
          </svg>
        </a>
        <a className="cta-talk" href="#start" data-pick-plan="session" data-pick-note={note}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 5h14v12H3zM3 8.500h14M7 2.500v4M13 2.500v4M7 13l2 2 4-4" />
          </svg>
          Book a session
        </a>
      </div>
    </div>
  );
}
