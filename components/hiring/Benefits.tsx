import { hiringBenefits } from '@/lib/hiring';

const CHANNELS = [
  ['Careers page', 0.86],
  ['Referrals', 0.68],
  ['Social', 0.46],
] as const;

const CANDIDATES = [
  ['A', 0.9, 'Strong fit'],
  ['B', 0.72, 'Fit'],
  ['C', 0.48, 'Review'],
] as const;

/* small product views, one per benefit; shapes only, no real results */
const VIEWS: Record<string, React.ReactNode> = {
  attract: (
    <>
      {CHANNELS.map(([name, v]) => (
        <p className="bv-bar" key={name}>
          <span>{name}</span>
          <i style={{ transform: `scaleX(${v})` }} />
        </p>
      ))}
    </>
  ),
  assess: (
    <>
      {CANDIDATES.map(([id, v, verdict]) => (
        <p className="bv-row" key={id}>
          <b>{id}</b>
          <span>
            <i style={{ transform: `scaleX(${v})` }} />
          </span>
          <em data-tone={verdict === 'Review' ? 'warn' : 'good'}>{verdict}</em>
        </p>
      ))}
    </>
  ),
  decide: (
    <>
      <p className="bv-line">
        <b>Recommendation</b>
        <em data-tone="good">Strong fit</em>
      </p>
      <p className="bv-line">
        <b>Final decision</b>
        <em>Your team</em>
      </p>
    </>
  ),
  clarity: (
    <>
      {['Role success profile', 'Competency framework', 'Assessment criteria'].map((t) => (
        <p className="bv-check" key={t}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 10.5l3.5 3.5L15 7" />
          </svg>
          {t}
        </p>
      ))}
    </>
  ),
};

export default function Benefits() {
  return (
    <ul className="hi-bento">
      {hiringBenefits.map((b) => (
        <li key={b.id} className={`b-${b.id} rv`}>
          <div className="bv" aria-hidden="true">
            {VIEWS[b.id]}
          </div>
          <h3>{b.title}</h3>
          <p>{b.body}</p>
        </li>
      ))}
    </ul>
  );
}
