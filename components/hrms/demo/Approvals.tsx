'use client';

import { Avatar } from './charts';
import { Icon } from './icons';
import type { Demo } from './useDemo';

export default function Approvals({ d }: { d: Demo }) {
  return (
    <div className="dm-card">
      <div className="dm-tools">
        <p className="dm-note"><Icon name="info" size={16} />{d.approvals.length ? `${d.approvals.length} waiting for a decision` : 'Nothing waiting'}</p>
        <button type="button" className="dm-btn ghost" disabled={!d.approvals.length} onClick={() => d.approvals.slice().forEach((a) => d.decide(a, true))}><Icon name="check" size={16} />Approve all</button>
      </div>
      {d.approvals.length ? (
        <ul className="dm-appr">
          {d.approvals.map((a) => (
            <li key={a.id}>
              <Avatar name={a.who} dept={a.dept} size={40} />
              <span>{a.what}<small>{a.who}, {a.dept}, waiting {a.age}</small></span>
              <button type="button" className="dm-btn ghost" onClick={() => d.decide(a, false)}><Icon name="x" size={15} />Decline</button>
              <button type="button" className="dm-btn" onClick={() => d.decide(a, true)}><Icon name="check" size={15} />Approve</button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ha-empty big"><Icon name="check" size={26} />All caught up. New requests will appear here.</p>
      )}
    </div>
  );
}
