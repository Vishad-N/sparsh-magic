/** The pieces every insights page is built from. */
import type { ReactNode } from 'react';
import { formatCell } from '@/lib/insights/export';
import type { Filters, Table } from '@/lib/insights/types';

export type Query = Record<string, string | undefined>;

/** Next gives repeated parameters as arrays; the first one counts. */
export const oneOfEach = (params: Record<string, string | string[] | undefined>): Query =>
  Object.fromEntries(Object.entries(params).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]));

export function withQuery(path: string, query: Query | Filters) {
  const q = new URLSearchParams(Object.entries(query).filter((e): e is [string, string] => Boolean(e[1]))).toString();
  return q ? `${path}?${q}` : path;
}

export const registerHref = (filters: Filters) => withQuery('/admin/insights/reports/register', filters);

const DAY_WORDS = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const day = (ymd: string) => DAY_WORDS.format(new Date(`${ymd}T00:00:00Z`));
export const period = (from: string, to: string) => `${day(from)} to ${day(to)}`;

/** The dark band: what the page is, which period, and the one number that matters. */
export function Band({ title, sub, figure, figureLabel, children }: { title: string; sub?: ReactNode; figure?: string; figureLabel?: ReactNode; children?: ReactNode }) {
  return (
    <header className="in-band">
      <div>
        <h1>{title}</h1>
        {sub && <p className="in-band-sub">{sub}</p>}
        {children}
      </div>
      {figure !== undefined && (
        <p className={`in-figure${/^[^\d–]/.test(figure) ? ' is-words' : ''}`}>
          <b>{figure}</b>
          <span>{figureLabel}</span>
        </p>
      )}
    </header>
  );
}

export function Panel({ title, span = 12, note, more, children }: { title: string; span?: 4 | 5 | 7 | 8 | 12; note?: ReactNode; more?: ReactNode; children: ReactNode }) {
  return (
    <section className={`in-panel in-span-${span}`}>
      <div className="in-panel-head">
        <h2>{title}</h2>
        {more}
      </div>
      {note && <p className="in-panel-note">{note}</p>}
      {children}
    </section>
  );
}

const CHIPS: Record<string, [string, string]> = {
  Followed: ['good', '✓'],
  'In progress': ['wait', '◷'],
  'Not followed': ['bad', '✕'],
};

/** Status is never colour alone: each has its own icon and its words. */
export function Status({ label }: { label: string }) {
  const [tone, icon] = CHIPS[label] ?? ['none', '–'];
  return (
    <span className={`in-chip in-chip-${tone}`}>
      <i aria-hidden="true">{icon}</i>
      {label}
    </span>
  );
}

export const Empty = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="in-empty">
    <h2>{title}</h2>
    {children && <p>{children}</p>}
  </div>
);

/** Why there is nothing to show yet, or null when the mirror can be read. */
export function stateMessage(state: 'ok' | 'nodb' | 'failed' | 'nosync') {
  if (state === 'nodb') return <Empty title="No database is connected">Set DATABASE_URL, run npm run db:setup, then restart the site.</Empty>;
  if (state === 'failed') return <Empty title="The figures could not be read">Check DATABASE_URL, then run npm run db:setup to create or update the tables.</Empty>;
  if (state === 'nosync') return <Empty title="No sync has run yet">The CRM is copied here every five minutes. Call /api/cron/insights once, then reload this page.</Empty>;
  return null;
}

/** A report table. Group names and lead counts open the register on the leads behind them. */
export function ReportTable({ table, caption }: { table: Table; caption: string }) {
  const rows = table.totals ? [...table.rows, table.totals] : table.rows;
  if (!table.rows.length) return <p className="in-panel-note">Nothing to list for these filters.</p>;
  return (
    <div className="in-scroll" tabIndex={0} role="region" aria-label={caption}>
      <table className="in-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {table.columns.map((c) => (
              <th key={c.key} scope="col" className={c.type === 'number' || c.type === 'percent' ? 'is-num' : undefined}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={row === table.totals ? 'is-total' : undefined}>
              {table.columns.map((c, n) => {
                const words = formatCell(row.values[c.key], c);
                let body: ReactNode = words;
                if (row.href && c.key === 'name') body = <a href={row.href}>{words}</a>;
                else if (row.drill && (n === 0 || c.key === 'leads')) {
                  body = (
                    <a href={registerHref(row.drill)} aria-label={`${words}: open these leads`}>
                      {words}
                    </a>
                  );
                } else if (c.key === 'status') body = <Status label={words} />;
                const cls = c.type === 'number' || c.type === 'percent' || c.type === 'datetime' ? 'is-num' : undefined;
                return n ? (
                  <td key={c.key} className={cls} data-key={c.key}>
                    {body}
                  </td>
                ) : (
                  <th key={c.key} scope="row" className={c.type === 'datetime' ? 'is-date' : undefined}>
                    {body}
                  </th>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
