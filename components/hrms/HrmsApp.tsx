'use client';

import Image from 'next/image';
import { useState } from 'react';
import { hrmsName } from '@/lib/hrms';
import { TABS } from './demo/data';
import { Icon } from './demo/icons';
import { useDemo } from './demo/useDemo';
import Overview from './demo/Overview';
import People from './demo/People';
import Attendance from './demo/Attendance';
import Hiring from './demo/Hiring';
import Payroll from './demo/Payroll';
import Approvals from './demo/Approvals';
import './hrms-app.css';
import './demo/hrms-demo.css';

/* The product screen under the hero: a click-through demo. Every figure is made up. */
export default function HrmsApp() {
  const d = useDemo();
  const [note, setNote] = useState(false);
  const pending = d.approvals.length;
  return (
    <figure className="ha" aria-label={`Sample ${hrmsName} dashboard, interactive demo`}>
      <div className="ha-bar">
        <b>
          <Image src="/brand/ahrms/ahrms-tile.png" alt="" width={24} height={24} />
          {hrmsName}
        </b>
        <span className="ha-tabs" role="tablist" aria-label="Dashboard sections">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" id={`ha-t-${t.id}`} aria-selected={d.tab === t.id} aria-controls="ha-view" onClick={() => d.go(t.id)}>
              {t.label}
              {t.id === 'approvals' && pending > 0 && <em>{pending}</em>}
            </button>
          ))}
        </span>
        <label className="ha-find">
          <Icon name="search" size={15} />
          <input value={d.query} onChange={(e) => d.search(e.target.value)} placeholder="Search people, roles" aria-label="Search people" />
        </label>
        <button type="button" className="ha-pill" aria-expanded={note} onClick={() => setNote(!note)}>
          Sample data
        </button>
      </div>
      {note && (
        <p className="ha-note" role="note">
          <Icon name="info" size={16} />
          Everything here is sample data. Click around: approve a request, move a candidate, run payroll.
          <button type="button" aria-label="Dismiss" onClick={() => setNote(false)}><Icon name="x" size={14} /></button>
        </p>
      )}

      <div className="ha-body">
        <nav className="ha-rail" aria-label="Sections">
          {TABS.map((t) => (
            <button key={t.id} type="button" data-tip={t.label} aria-label={t.label} aria-pressed={d.tab === t.id} onClick={() => d.go(t.id)}>
              <Icon name={t.icon} size={20} />
              {t.id === 'approvals' && pending > 0 && <em aria-hidden="true" />}
            </button>
          ))}
        </nav>
        <div className="ha-main" id="ha-view" role="tabpanel" aria-labelledby={`ha-t-${d.tab}`} key={d.tab}>
          {d.tab === 'overview' && <Overview d={d} />}
          {d.tab === 'people' && <People d={d} />}
          {d.tab === 'attendance' && <Attendance d={d} />}
          {d.tab === 'hiring' && <Hiring d={d} />}
          {d.tab === 'payroll' && <Payroll d={d} />}
          {d.tab === 'approvals' && <Approvals d={d} />}
        </div>
      </div>
      <p className="ha-toast" role="status" aria-live="polite" data-on={!!d.toast}>
        <Icon name="check" size={16} />
        {d.toast}
      </p>
    </figure>
  );
}
