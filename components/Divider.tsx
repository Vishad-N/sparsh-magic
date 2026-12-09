/**
 * Section dividers drawn from the pillars and levels.
 * Minimal, low-contrast and decorative only (aria-hidden).
 *
 *  grid  – seven pillar nodes on one line, a glow travelling through them
 *  cells – seven level steps climbing into a dashed rule
 *  trail – seven dots rising to a lit one: the climb to "leads others"
 *  scan  – a dashed hairline with a short purple→lime scan light
 */

type Variant = 'grid' | 'cells' | 'trail' | 'scan';

export default function Divider({
  variant = 'grid',
  tone = 'light',
  align = 'center',
  className = '',
}: {
  variant?: Variant;
  tone?: 'light' | 'dark';
  align?: 'center' | 'left' | 'right';
  className?: string;
}) {
  const cls = `dv dv-${variant} ${tone === 'dark' ? 'dv-dark dark' : ''} ${className}`;
  const left = align !== 'left';
  const right = align !== 'right';

  return (
    <div className={cls} aria-hidden="true" role="presentation">
      <div className="wrap">
        {variant === 'grid' && (
          <>
            {left && <span className="dv-line l" />}
            <span className="pillars-row">
              {Array.from({ length: 7 }, (_, i) => (
                <i key={i} />
              ))}
            </span>
            {right && <span className="dv-line r" />}
          </>
        )}
        {variant === 'cells' && (
          <>
            {left && <span className="dv-line l" />}
            <span className="steps">
              {Array.from({ length: 7 }, (_, i) => (
                <i key={i} className={i === 6 ? 'hot' : i >= 4 ? 'on' : ''} style={{ ['--k' as string]: i }} />
              ))}
            </span>
            {right && <span className="dv-line r" />}
          </>
        )}
        {variant === 'trail' && (
          <>
            {left && <span className="dv-line l" />}
            <span className="trail">
              {Array.from({ length: 7 }, (_, k) => (
                <i key={k} style={{ ['--k' as string]: k }} />
              ))}
            </span>
            {right && <span className="dv-line r" />}
          </>
        )}
        {variant === 'scan' && (
          <>
            <span className="tick" />
            <span className="beam" />
            <span className="tick" />
          </>
        )}
      </div>
    </div>
  );
}
