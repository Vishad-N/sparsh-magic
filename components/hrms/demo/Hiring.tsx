'use client';

import { DEPT_COLOR, STAGES } from './data';
import { Avatar } from './charts';
import { Icon } from './icons';
import type { Demo } from './useDemo';

export default function Hiring({ d }: { d: Demo }) {
  return (
    <div className="dm-card">
      <div className="dm-tools">
        <p className="dm-note"><Icon name="info" size={16} />Move a candidate forward and watch the headcount change on Overview.</p>
        <button type="button" className="dm-btn ghost" onClick={() => d.notify('Interview slots shared with 3 candidates')}><Icon name="calendar" size={16} />Share slots</button>
      </div>
      <div className="dm-board">
        {STAGES.map((st, si) => {
          const list = d.cands.filter((c) => c.stage === si);
          return (
            <section key={st} aria-label={st}>
              <h3>{st}<b>{list.length}</b></h3>
              <ul>
                {list.map((c) => (
                  <li key={c.id} style={{ '--c': DEPT_COLOR[c.dept] } as React.CSSProperties}>
                    <Avatar name={c.name} dept={c.dept} size={30} />
                    <span>{c.name}<small>{c.role}</small></span>
                    {si < STAGES.length - 1 ? (
                      <button type="button" className="ic-btn" aria-label={`Move ${c.name} to ${STAGES[si + 1]}`} onClick={() => d.advance(c)}><Icon name="arrow" size={15} /></button>
                    ) : (
                      <span className="dm-done"><Icon name="check" size={15} /></span>
                    )}
                  </li>
                ))}
                {!list.length && <li className="dm-none">No one here</li>}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
