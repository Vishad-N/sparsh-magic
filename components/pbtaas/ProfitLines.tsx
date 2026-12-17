/** "Can you draw a line from each department to the money it brings in?" Only Sales can. */
const rows = [
  ['Sales', 'has a target'],
  ['Accounts', 'closes the books'],
  ['Dispatch', 'sends the goods'],
  ['HR', 'fills the seats'],
  ['Customer service', 'answers calls'],
];

export default function ProfitLines() {
  return (
    <svg className="pl" viewBox="0 0 520 424" aria-hidden="true">
      {rows.map(([name, does], i) => {
        const y = 44 + i * 84;
        const linked = i === 0;
        const ex = linked ? 392 : 330;
        const ey = linked ? 196 : y + (212 - y) * 0.45;
        return (
          <g key={name} className="pl-row" data-linked={linked} style={{ ['--i' as string]: i }}>
            <path className="pl-line" pathLength={1} d={`M258 ${y}C${(258 + ex) / 2} ${y} ${(258 + ex) / 2} ${ey} ${ex} ${ey}`} />
            {linked && <path className="pl-flow" pathLength={1} d={`M258 ${y}C325 ${y} 325 ${ey} ${ex} ${ey}`} />}
            <rect className="pl-chip" x="1" y={y - 33} width="256" height="66" rx="18" />
            <circle className="pl-dot" cx="30" cy={y} r="9" />
            <text className="pl-name" x="53" y={y - 4}>{name}</text>
            <text className="pl-does" x="53" y={y + 17}>{does}</text>
            {!linked && (
              <g className="pl-ask">
                <circle cx={ex + 17} cy={ey} r="17" />
                <text x={ex + 17} y={ey + 6} textAnchor="middle">?</text>
              </g>
            )}
          </g>
        );
      })}
      <circle className="pl-halo" cx="450" cy="212" r="66" />
      <circle className="pl-coin" cx="450" cy="212" r="62" />
      <text className="pl-rs" x="450" y="221" textAnchor="middle">₹</text>
      <text className="pl-profit" x="450" y="248" textAnchor="middle">Profit</text>
    </svg>
  );
}
