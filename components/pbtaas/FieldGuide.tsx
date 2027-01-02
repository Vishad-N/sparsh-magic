'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import FieldIcon from './field-icons';
import './field-guide.css';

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

/** Lines running from each card into the hub (or out of it), one per card. */
function Flow({ count, out }: { count: number; out?: boolean }) {
  return (
    <svg className={out ? 'fg-flow out' : 'fg-flow'} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const y = ((i + 0.5) / count) * 100;
        return <path key={i} d={out ? `M0 50C50 50 50 ${y} 100 ${y}` : `M0 ${y}C50 ${y} 50 50 100 50`} vectorEffect="non-scaling-stroke" />;
      })}
    </svg>
  );
}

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

      <ul className="fg-tabs">
        {list.map((f) => (
          <li key={f.id}>
            <button type="button" aria-pressed={field.id === f.id} onClick={() => setPicked((p) => ({ ...p, [view]: f.id }))}>
              <FieldIcon id={f.id} />
              {f.name}
            </button>
          </li>
        ))}
      </ul>

      <div className="fg-window" key={`${view}-${field.id}`} aria-live="polite">
        <div className="fg-top">
          <FieldIcon id={field.id} />
          <p>{field.name}</p>
          {field.href && <Link href={field.href}>More on {field.name.toLowerCase()}</Link>}
        </div>

        <div className="fg-body">
          <h3 className="wrong">What goes wrong</h3>
          <h3 className="right">How it gets solved</h3>
          <ul className="fg-wrong">
            {field.problems.map((p, i) => (
              <li key={p.title} style={{ animationDelay: `${i * 90}ms` }}>
                <b>{p.title}</b>
                {p.body && <span>{p.body}</span>}
              </li>
            ))}
          </ul>
          <Flow count={field.problems.length} />
          <span className="fg-hub">
            <Image src="/brand/pbtaas/pbtaas-mark-white.png" alt="TeamXpert" width={56} height={51} />
          </span>
          <Flow count={field.uses.length} out />
          <ul className="fg-right">
            {field.uses.map((u, i) => (
              <li key={u} style={{ animationDelay: `${600 + i * 120}ms` }}>
                {u}
              </li>
            ))}
          </ul>
        </div>

        <div className="fg-watch">
          <h3>What you watch</h3>
          <ul>
            {field.measures.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
