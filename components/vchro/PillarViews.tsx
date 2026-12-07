/** One animated product view per pillar. Sample content only, no figures. */

const Rows = ({ items }: { items: [string, string, 'done' | 'wait'][] }) => (
  <ul className="vv-rows">
    {items.map(([text, tag, tone], i) => (
      <li key={text} style={{ animationDelay: `${i * 140}ms` }}>
        <span>{text}</span>
        <em className={tone}>{tag}</em>
      </li>
    ))}
  </ul>
);

const MONTH = Array.from({ length: 28 }, (_, i) => i);
const DUE: Record<number, string> = { 6: 'Payroll', 14: 'PF filing', 20: 'ESI filing', 27: 'Claims' };

export default function PillarView({ id }: { id: string }) {
  return (
    <div className="vv" aria-hidden="true">
      {id === 'ownership' && (
        <Rows
          items={[
            ['Monthly review: Operations', 'Closed', 'done'],
            ['Hiring plan sign-off: Sales', 'Closed', 'done'],
            ['KPI update: Plant', 'Due Friday', 'wait'],
            ['Action from last review', 'Closed', 'done'],
          ]}
        />
      )}
      {id === 'engagement' && (
        <div className="vv-chat">
          <p>Shift timings clash with the last bus</p>
          <p className="reply">Roster moved by 30 minutes from Monday</p>
          <p>Appraisal date is still not shared</p>
          <p className="reply">Assigned to HR partner, update this week</p>
        </div>
      )}
      {id === 'reliability' && (
        <div className="vv-cal">
          {MONTH.map((d) => (
            <i key={d} className={DUE[d] ? 'due' : undefined} style={{ animationDelay: `${d * 28}ms` }}>
              {DUE[d] ?? d + 1}
            </i>
          ))}
        </div>
      )}
      {id === 'cost-control' && (
        <div className="vv-cost">
          <svg viewBox="0 0 400 180">
            <path className="grid" d="M0 45H400M0 90H400M0 135H400" />
            <path className="line muted" pathLength={1} d="M0 130C70 120 100 100 160 104S290 80 400 62" />
            <path className="line" pathLength={1} d="M0 150C70 146 110 112 170 96S300 44 400 24" />
          </svg>
          <p>
            <span className="rev">Revenue per employee</span>
            <span className="cost">Employee cost</span>
          </p>
        </div>
      )}
      {id === 'readiness' && (
        <div className="vv-tree">
          <p className="role">Plant head</p>
          <p className="role">Sales head</p>
          <p className="next ready">Successor ready</p>
          <p className="next gap">No successor yet</p>
          <p className="plan">Training plan: leadership basics</p>
        </div>
      )}
    </div>
  );
}
