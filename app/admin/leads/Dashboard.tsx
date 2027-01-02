'use client';

import { useState } from 'react';
import { applyFilter, KINDS, noFilter, SOLUTIONS, SOLUTION_LABELS, type Filter, type Lead } from '@/lib/lead-filter';

const PAGE = 50;
const WEEK = 7 * 24 * 60 * 60 * 1000;

export default function Dashboard({ leads, now }: { leads: Lead[]; now: number }) {
  const [filter, setFilter] = useState<Filter>(noFilter);
  const [shown, setShown] = useState(PAGE);
  const set = (change: Partial<Filter>) => {
    setFilter((f) => ({ ...f, ...change }));
    setShown(PAGE);
  };

  const found = applyFilter(leads, filter, now);
  // tab counts respect the other filters, so each number is what you get by clicking it
  const beforeSolution = applyFilter(leads, { ...filter, solution: '' }, now);
  const filtered = Object.values(filter).some(Boolean);
  const thisWeek = leads.filter((l) => now - l.at < WEEK).length;

  return (
    <div className="ld">
      <div className="wrap">
        <header className="ld-head">
          <div>
            <h1>Leads</h1>
            <p>
              {leads.length} in total, {thisWeek} in the last 7 days.{' '}
              <a href="/admin/blog">Edit the blog</a>
            </p>
          </div>
          <a className="ld-download" href={`/admin/leads/export?${new URLSearchParams(filter)}`} download>
            Download {filtered ? `these ${found.length}` : 'all'} for Excel
          </a>
        </header>

        <div className="ld-tabs" role="group" aria-label="Filter by solution">
          {(['', ...SOLUTIONS] as const).map((s) => (
            <button key={s} type="button" aria-pressed={filter.solution === s} onClick={() => set({ solution: s })}>
              {s ? SOLUTION_LABELS[s] : 'All solutions'}
              <b>{s ? beforeSolution.filter((l) => l.solution === s).length : beforeSolution.length}</b>
            </button>
          ))}
        </div>

        <div className="ld-bar">
          <label className="ld-search">
            Search
            <input type="search" value={filter.q} onChange={(e) => set({ q: e.target.value })} placeholder="Name, phone, email, business or message" />
          </label>
          <label>
            Form
            <select value={filter.kind} onChange={(e) => set({ kind: e.target.value })}>
              <option value="">All forms</option>
              {Object.entries(KINDS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Received
            <select value={filter.days} onChange={(e) => set({ days: e.target.value })}>
              <option value="">Any time</option>
              <option value="1">Last 24 hours</option>
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
          </label>
          {filtered && (
            <button type="button" className="ld-clear" onClick={() => set(noFilter)}>
              Clear filters
            </button>
          )}
        </div>

        <p className="ld-count" role="status">
          {filtered ? `${found.length} matching` : `Showing newest first`}
        </p>

        {found.length === 0 ? (
          <p className="ld-note">{leads.length ? 'No leads match these filters.' : 'No leads yet. They appear here when a visitor submits any form on the website.'}</p>
        ) : (
          <ul className="ld-list">
            {found.slice(0, shown).map((l) => (
              <li key={l.id}>
                <div className="ld-who">
                  <h2>{l.name}</h2>
                  {l.business && <p>{l.business}</p>}
                </div>
                <div className="ld-contact">
                  <a href={`tel:${l.phone.replace(/[^+\d]/g, '')}`}>{l.phone}</a>
                  {l.email && <a href={`mailto:${encodeURIComponent(l.email).replace('%40', '@')}`}>{l.email}</a>}
                </div>
                <div className="ld-from">
                  <span data-solution={l.solution}>{SOLUTION_LABELS[l.solution]}</span>
                  <p>{KINDS[l.kind]}</p>
                </div>
                <time dateTime={new Date(l.at).toISOString()}>{l.when}</time>
                {l.details.length > 0 && (
                  <details>
                    <summary>Details</summary>
                    <dl>
                      {l.details.map(([label, value]) => (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                )}
              </li>
            ))}
          </ul>
        )}

        {found.length > shown && (
          <button type="button" className="ld-more" onClick={() => setShown((n) => n + PAGE)}>
            Show {Math.min(PAGE, found.length - shown)} more
          </button>
        )}
      </div>
    </div>
  );
}
