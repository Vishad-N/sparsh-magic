/** One animated mock screen per stage. Sample content only, no figures. */

function Bars({ labels, widths }: { labels: string[]; widths: number[] }) {
  return (
    <ul className="v-bars">
      {labels.map((l, i) => (
        <li key={l}>
          <span>{l}</span>
          <i>
            <b style={{ width: `${widths[i]}%`, animationDelay: `${i * 120}ms` }} />
          </i>
        </li>
      ))}
    </ul>
  );
}

function Rows({ items }: { items: [string, string, ('good' | 'warn')?][] }) {
  return (
    <ul className="v-rows">
      {items.map(([text, tag, tone], i) => (
        <li key={text} style={{ animationDelay: `${i * 140}ms` }}>
          <span>{text}</span>
          <em className={tone ?? 'good'}>{tag}</em>
        </li>
      ))}
    </ul>
  );
}

const COMPARE = [
  { name: 'A', verdict: 'Strong fit', height: 150 },
  { name: 'B', verdict: 'Fit', height: 115 },
  { name: 'C', verdict: 'Needs review', height: 76 },
];

export default function StageVisual({ id }: { id: string }) {
  return (
    <div className="hi-visual" aria-hidden="true">
      {id === 'attract' && (
        <>
          <p>Campaign responses by channel</p>
          <Bars labels={['Careers page', 'Social', 'Referrals', 'Job boards']} widths={[78, 56, 88, 42]} />
        </>
      )}
      {id === 'define' && (
        <>
          <p>Role Success Profile: weightages</p>
          <Bars labels={['Role skills', 'Competencies', 'Core values', 'Communication']} widths={[82, 68, 54, 40]} />
        </>
      )}
      {id === 'screen' && (
        <>
          <p>Resume-to-role match</p>
          <div className="v-scan" />
          <Rows items={[['Candidate A', 'Strong match'], ['Candidate B', 'Match'], ['Candidate C', 'Check flag', 'warn'], ['Candidate D', 'Match']]} />
        </>
      )}
      {id === 'interview' && (
        <>
          <p>Interview scorecard</p>
          <Rows items={[['Role-specific questions', 'Asked'], ['Competency insights', 'Scored'], ['Behavioural insights', 'Scored'], ['Flagged answer', 'Human review', 'warn']]} />
        </>
      )}
      {id === 'decide' && (
        <>
          <p>Candidate comparison</p>
          <div className="v-compare">
            {COMPARE.map((c, i) => (
              <div key={c.name}>
                <b style={{ height: c.height, animationDelay: `${i * 150}ms` }} />
                <span>Candidate {c.name}</span>
                <em>{c.verdict}</em>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
