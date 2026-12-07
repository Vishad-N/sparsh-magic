'use client';

import Link from 'next/link';
import { useState } from 'react';

export type Field = {
  id: string;
  name: string;
  problems: { title: string; body: string }[];
  uses: string[];
  measures: string[];
  href?: string;
};

const VIEWS = [
  { id: 'industry', label: 'By business' },
  { id: 'role', label: 'By role' },
] as const;

/** The same product seen from a particular kind of business or a particular seat in it. */
export default function FieldGuide({ industry, role }: { industry: Field[]; role: Field[] }) {
  const [view, setView] = useState<'industry' | 'role'>('industry');
  const [picked, setPicked] = useState({ industry: industry[0].id, role: role[0].id });
  const list = view === 'industry' ? industry : role;
  const field = list.find((f) => f.id === picked[view]) ?? list[0];

  return (
    <div className="pbt-guide">
      <div className="pbt-views" role="group" aria-label="Choose how to look">
        {VIEWS.map((v) => (
          <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => setView(v.id)}>
            {v.label}
          </button>
        ))}
      </div>

      <ul className="pbt-fields">
        {list.map((f) => (
          <li key={f.id}>
            <button type="button" aria-pressed={field.id === f.id} onClick={() => setPicked((p) => ({ ...p, [view]: f.id }))}>
              {f.name}
            </button>
          </li>
        ))}
      </ul>

      <div className="pbt-field" key={`${view}-${field.id}`} aria-live="polite">
        <div>
          <h3>What goes wrong</h3>
          <ul className="pbt-wrong">
            {field.problems.map((p) => (
              <li key={p.title}>
                <b>{p.title}</b>
                {p.body && <span>{p.body}</span>}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>How it gets solved</h3>
          <ul className="pbt-right">
            {field.uses.map((u) => (
              <li key={u}>{u}</li>
            ))}
          </ul>
          <h3>What you watch</h3>
          <ul className="pbt-measures">
            {field.measures.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          {field.href && (
            <p className="pbt-more">
              <Link href={field.href}>More on {field.name.toLowerCase()}</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
