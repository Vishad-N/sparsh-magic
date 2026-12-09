'use client';

import { useState } from 'react';
import { Icon } from './icons';
import type { Demo } from './useDemo';

const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['August', 'September', 'October'];
const pct = (i: number, m: number) => Math.min(0.97, Math.max(0.72, 0.95 - ((i * 7 + m * 13) % 11) / 110 - (i % 6 === 5 ? 0.07 : 0)));
const split = (i: number, m: number) => {
  const present = Math.round(pct(i, m) * 248);
  const away = 248 - present;
  const leave = Math.round(away * 0.58);
  return { present, leave, absent: away - leave, p: pct(i, m) };
};
const level = (p: number) => (p >= 0.93 ? 4 : p >= 0.9 ? 3 : p >= 0.86 ? 2 : 1);

export default function Attendance({ d }: { d: Demo }) {
  const [m, setM] = useState(2);
  const [day, setDay] = useState(13);
  const s = split(day, m);
  return (
    <div className="dm-split">
      <div className="dm-card">
        <div className="dm-tools">
          <div className="dm-month">
            <button type="button" aria-label="Previous month" disabled={m === 0} onClick={() => setM(m - 1)}><Icon name="left" size={16} /></button>
            <b>{MONTHS[m]} 2026</b>
            <button type="button" aria-label="Next month" disabled={m === MONTHS.length - 1} onClick={() => setM(m + 1)}><Icon name="right" size={16} /></button>
          </div>
          <button type="button" className="dm-btn ghost" onClick={() => d.notify(`${MONTHS[m]} attendance report prepared`)}><Icon name="download" size={16} />Export</button>
        </div>
        <div className="dm-cal" role="grid" aria-label="Attendance heat map">
          {DAY.map((x) => <span key={x} className="dm-dh">{x}</span>)}
          {Array.from({ length: 30 }, (_, i) => {
            const sp = split(i, m);
            return (
              <button key={i} type="button" role="gridcell" data-l={level(sp.p)} aria-pressed={i === day} aria-label={`Day ${i + 1}: ${Math.round(sp.p * 100)} percent present`} onClick={() => setDay(i)}>
                {i + 1}
              </button>
            );
          })}
        </div>
        <p className="dm-legend"><span>Lower</span><i data-l="1" /><i data-l="2" /><i data-l="3" /><i data-l="4" /><span>Higher presence</span></p>
      </div>

      <aside className="dm-card dm-detail" key={`${m}-${day}`}>
        <h3>Day {day + 1}, {MONTHS[m]}</h3>
        <p>{DAY[day % 6]}, 248 people on the roll</p>
        <ul className="dm-stats">
          <li><i style={{ background: 'var(--p-brand)' }} />Present<b>{s.present}</b></li>
          <li><i style={{ background: 'var(--p-glow-2)' }} />On leave<b>{s.leave}</b></li>
          <li><i style={{ background: 'var(--p-action)' }} />Absent<b>{s.absent}</b></li>
        </ul>
        <div className="dm-bal">
          <span>Presence<b>{Math.round(s.p * 100)}%</b></span>
          <i><u style={{ transform: `scaleX(${s.p})` }} /></i>
        </div>
        <div className="dm-actions">
          <button type="button" className="dm-btn" onClick={() => d.notify(`Reminder sent to ${s.absent} absent employees' managers`)}><Icon name="bell" size={16} />Nudge managers</button>
        </div>
      </aside>
    </div>
  );
}
