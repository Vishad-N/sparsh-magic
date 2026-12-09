'use client';

import { useMemo, useState } from 'react';
import { DEPTS, PEOPLE, type Dept } from './data';
import { Avatar } from './charts';
import { Icon } from './icons';
import type { Demo } from './useDemo';

export default function People({ d }: { d: Demo }) {
  const [dept, setDept] = useState<Dept | 'All'>('All');
  const [sel, setSel] = useState<string>(PEOPLE[0].id);
  const q = d.query.trim().toLowerCase();
  const rows = useMemo(
    () => PEOPLE.filter((p) => (dept === 'All' || p.dept === dept) && (!q || `${p.name} ${p.role} ${p.dept}`.toLowerCase().includes(q))),
    [dept, q],
  );
  const p = PEOPLE.find((x) => x.id === sel) ?? PEOPLE[0];
  return (
    <div className="dm-split">
      <div className="dm-card">
        <div className="dm-tools">
          <label className="dm-search">
            <Icon name="search" size={16} />
            <input value={d.query} onChange={(e) => d.search(e.target.value)} placeholder="Search people, roles" aria-label="Search people" />
          </label>
          <div className="seg-ctl" role="group" aria-label="Department">
            {(['All', ...DEPTS] as const).map((x) => (
              <button key={x} type="button" aria-pressed={dept === x} onClick={() => setDept(x)}>{x}</button>
            ))}
          </div>
        </div>
        {rows.length ? (
          <ul className="dm-list">
            {rows.map((r) => (
              <li key={r.id}>
                <button type="button" aria-pressed={r.id === p.id} onClick={() => setSel(r.id)}>
                  <Avatar name={r.name} dept={r.dept} />
                  <span>{r.name}<small>{r.role}, {r.dept}</small></span>
                  <em data-s={r.status}>{r.status}</em>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ha-empty"><Icon name="search" size={20} />No one matches "{d.query}"</p>
        )}
      </div>

      <aside className="dm-card dm-detail" key={p.id}>
        <Avatar name={p.name} dept={p.dept} size={56} />
        <h3>{p.name}</h3>
        <p>{p.role}, {p.dept}</p>
        <dl>
          <div><dt>Status</dt><dd>{p.status}</dd></div>
          <div><dt>With us since</dt><dd>{p.since}</dd></div>
          <div><dt>Reports to</dt><dd>{p.manager}</dd></div>
        </dl>
        <div className="dm-bal">
          <span>Leave used<b>{p.leave[0]} of {p.leave[1]} days</b></span>
          <i><u style={{ transform: `scaleX(${p.leave[0] / p.leave[1]})` }} /></i>
        </div>
        <div className="dm-actions">
          <button type="button" className="dm-btn" onClick={() => d.notify(`Message drafted for ${p.name}`)}><Icon name="mail" size={16} />Message</button>
          <button type="button" className="dm-btn ghost" onClick={() => d.notify(`Opening ${p.name}'s record`)}>View record</button>
        </div>
      </aside>
    </div>
  );
}
