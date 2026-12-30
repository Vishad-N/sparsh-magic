/**
 * Plain HTML/CSS charts: no library, no client script. Every mark can be focused and shows its figure on
 * hover and focus, and every chart carries its numbers as a table. Styles: app/admin/insights/insights.css.
 * Callers pass ready-made words for values, so nothing is calculated here beyond mark sizes.
 */
import type { ReactNode } from 'react';
import { DAY, HOUR, istDateTime, toMs, workingMs } from '@/lib/insights/clock';
import type { CampaignPlan, Journey } from '@/lib/insights/types';

export const SERIES = '#00869C';

const Tip = ({ children }: { children: ReactNode }) => (
  <span className="in-tip" aria-hidden="true">
    {children}
  </span>
);

export function DataTable({ columns, rows }: { columns: string[]; rows: (string | number)[][] }) {
  return (
    <details className="in-data">
      <summary>Show table</summary>
      <div className="in-scroll" tabIndex={0} role="region" aria-label="Figures behind the chart">
        <table>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((v, n) => (n ? <td key={n}>{v}</td> : <th key={n} scope="row">{v}</th>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export type BarRow = {
  label: string;
  /** null = not read: no bar, shown as "–" */
  value: number | null;
  /** words for the value; the number itself when left out */
  text?: string;
  /** a second, quieter figure on the right */
  aside?: string;
  href?: string;
};

/** Ranked horizontal bars, one colour, labelled rows. */
export function Bars({ rows, unit, sample, max, table }: { rows: BarRow[]; unit: string; sample?: boolean; max?: number; table?: [string, string] }) {
  const top = max ?? Math.max(1, ...rows.map((r) => r.value ?? 0));
  const words = (r: BarRow) => r.text ?? (r.value === null ? '–' : String(r.value));
  return (
    <>
      <ul className={`in-bars${sample ? ' is-sample' : ''}`}>
        {rows.map((r) => {
          const tip = `${r.label}: ${words(r)} ${unit}${r.aside ? `, ${r.aside}` : ''}`;
          const inner = (
            <>
              <span className="in-bar-label">{r.label}</span>
              <span className="in-bar-value">
                {words(r)}
                {r.aside && <small>{r.aside}</small>}
              </span>
              <span className="in-track-bg">{Boolean(r.value) && <i className="in-grow" style={{ width: `${(100 * r.value!) / top}%` }} />}</span>
              <Tip>{tip}</Tip>
            </>
          );
          return (
            <li key={r.label}>
              {r.href ? (
                <a className="in-bar" href={r.href} aria-label={`${tip}. Open the leads`}>
                  {inner}
                </a>
              ) : (
                <div className="in-bar" tabIndex={0} role="img" aria-label={tip}>
                  {inner}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {table && <DataTable columns={table} rows={rows.map((r) => [r.label, r.aside ? `${words(r)} (${r.aside})` : words(r)])} />}
    </>
  );
}

export type Segment = { label: string; value: number; tone: 'good' | 'bad' | 'soft' | 'wait' };
const TONE_ICON = { good: '✓', bad: '✕', soft: '!', wait: '◷' };

/** One full-width split bar per group. Colour is always paired with the key above and the table. */
export function StackedBars({ rows, head }: { head: string; rows: { label: string; segments: Segment[]; text: string; sub: string; href?: string }[] }) {
  const keys = rows[0]?.segments ?? [];
  return (
    <>
      <ul className="in-key">
        {keys.map((s) => (
          <li key={s.label}>
            <i className={`in-seg-${s.tone}`} aria-hidden="true">
              {TONE_ICON[s.tone]}
            </i>
            {s.label}
          </li>
        ))}
      </ul>
      <ul className="in-bars">
        {rows.map((r) => {
          const tip = `${r.label}: ${r.segments.map((s) => `${s.value} ${s.label.toLowerCase()}`).join(', ')}`;
          return (
            <li key={r.label}>
              <div className="in-bar" tabIndex={0} role="img" aria-label={`${tip}. Compliance ${r.text}, ${r.sub}`}>
                <span className="in-bar-label">{r.label}</span>
                <span className="in-bar-value">
                  {r.text}
                  <small>{r.sub}</small>
                </span>
                <span className="in-stack">
                  {r.segments
                    .filter((s) => s.value)
                    .map((s) => (
                      <i key={s.label} className={`in-grow in-seg-${s.tone}`} style={{ flexGrow: s.value }} />
                    ))}
                </span>
                <Tip>{tip}</Tip>
              </div>
            </li>
          );
        })}
      </ul>
      <DataTable columns={[head, ...keys.map((s) => s.label), 'Compliance rate']} rows={rows.map((r) => [r.label, ...r.segments.map((s) => s.value), r.text])} />
    </>
  );
}

export type Column = {
  key: string;
  /** under the axis */
  label: string;
  /** null = no reading: an outlined gap, never a zero */
  value: number | null;
  tip: string;
  strong?: boolean;
  href?: string;
};

/** Vertical bars from zero, for weeks or days. */
export function Columns({ items, sample, height = 180, table }: { items: Column[]; sample?: boolean; height?: number; table: [string, string] }) {
  const top = Math.max(1, ...items.map((c) => c.value ?? 0));
  // at most about six axis labels, so they never collide on a phone
  const every = Math.ceil(items.length / 6);
  return (
    <>
      <div className={`in-cols${sample ? ' is-sample' : ''}`} style={{ height }}>
        <span className="in-cols-max" aria-hidden="true">
          {top}
        </span>
        {items.map((c, i) => {
          const inner = (
            <>
              {c.value === null ? (
                <i className="in-col-gap" />
              ) : (
                <i className={`in-grow-up${c.strong === false ? ' is-faint' : ''}`} style={{ height: `${(100 * c.value) / top}%` }} />
              )}
              <Tip>{c.tip}</Tip>
              {(items.length - 1 - i) % every === 0 && (
                <span className="in-col-label" aria-hidden="true">
                  {c.label}
                </span>
              )}
            </>
          );
          return c.href ? (
            <a key={c.key} className="in-col" href={c.href} aria-label={c.tip}>
              {inner}
            </a>
          ) : (
            <div key={c.key} className="in-col" tabIndex={0} role="img" aria-label={c.tip}>
              {inner}
            </div>
          );
        })}
      </div>
      <DataTable columns={table} rows={items.map((c) => [c.label, c.value ?? 'No reading'])} />
    </>
  );
}

/** A page outline filled down to `percent` (0–100), for scroll depth. null = not read. */
export function Gauge({ percent, label, sample }: { percent: number | null; label: string; sample?: boolean }) {
  const text = percent === null ? 'Not read' : `${Math.round(percent)}%`;
  return (
    <div className={`in-gauge${sample ? ' is-sample' : ''}`} role="img" aria-label={`${label}: ${text}`}>
      <span className="in-gauge-page" aria-hidden="true">
        <span className="in-gauge-fill" style={{ height: `${Math.max(0, Math.min(100, percent ?? 0))}%` }} />
      </span>
      <span className="in-gauge-text">
        <b>{text}</b>
        {label}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------- the journey track

/** The plan itself, drawn as a track: the promises a lead is judged against. */
export function PlanTrack({ plan }: { plan: CampaignPlan }) {
  const contactHours = plan.contactWithinHours ?? 24;
  const contactDays = contactHours / 24;
  const qualify = plan.qualifyWithinDays ?? null;
  const quiet = plan.maxQuietDays ?? null;
  const span = Math.max(qualify ?? 0, contactDays + (quiet ?? 0), contactDays * 2);
  // keep the first tick clear of the start so both labels can be read
  const at = (days: number) => Math.max(0, Math.min(100, (100 * days) / span));
  const contactAt = Math.max(14, at(contactDays));
  const quietEnd = quiet === null ? null : Math.min(qualify === null ? 100 : at(qualify), Math.max(contactAt + 16, at(contactDays + quiet)));
  const stops = [
    { pos: 0, title: 'Enquiry', text: 'The clock starts', kind: 'start' },
    { pos: contactAt, title: 'First contact', text: `Within ${contactHours} working-day hours`, kind: 'due' },
    ...(qualify === null ? [] : [{ pos: at(qualify), title: 'Qualified or closed', text: `Within ${qualify} working days`, kind: 'due' }]),
  ];
  return (
    <div className="in-plan">
      <div className="in-plan-line" aria-hidden="true">
        <i className="in-plan-base in-grow" />
        {quietEnd !== null && <i className="in-plan-quiet" style={{ left: `${contactAt}%`, width: `${quietEnd - contactAt}%` }} />}
        {stops.map((s) => (
          <i key={s.title} className={`in-mark ${s.kind === 'start' ? 'is-start' : 'is-due'}`} style={{ left: `${s.pos}%` }} />
        ))}
      </div>
      <ol className="in-plan-stops">
        {stops.map((s, i) => (
          <li key={s.title} style={{ left: `${s.pos}%` }} className={i === stops.length - 1 && s.pos > 70 ? 'is-end' : i ? 'is-mid' : ''}>
            <b>{s.title}</b>
            <span>{s.text}</span>
          </li>
        ))}
      </ol>
      <p className="in-plan-note">
        <i className="in-dash" aria-hidden="true" />
        {quiet === null ? 'No limit on quiet gaps.' : `After first contact, never more than ${quiet} working days without a follow-up.`}
        {plan.daysOff?.length ? ` Days off: ${plan.daysOff.map((d) => d[0] + d.slice(1).toLowerCase()).join(', ')}.` : ''}
      </p>
    </div>
  );
}

const when = (ms: number) => istDateTime(ms).slice(5);

/** One lead: hollow ticks are the promised deadlines, solid marks what happened, red the overshoot, dashes silence. */
export function JourneyTrack({ journey: j, plan, now }: { journey: Journey; plan?: CampaignPlan; now: number }) {
  const start = toMs(j.start)!;
  const due = toMs(j.contactDueAt);
  const qualifyDue = toMs(j.qualifyDueAt);
  const contact = toMs(j.firstContactAt);
  const qualified = toMs(j.qualifiedAt);
  const followUp = toMs(j.lastFollowUpAt);
  // the axis ends at today, or at the next promise when that is close enough to show without squashing the rest
  const near = (ms: number | null) => (ms !== null && ms - start <= 3 * Math.max(now - start, DAY) ? ms : 0);
  const end = Math.max(now, contact ?? 0, near(due), near(qualifyDue), start + HOUR);
  const at = (ms: number) => Math.max(0, Math.min(100, (100 * (ms - start)) / (end - start)));
  const seg = (kind: string, a: number, b: number) => <i key={kind} className={kind} style={{ left: `${at(a)}%`, width: `${at(b) - at(a)}%` }} />;

  const late = due !== null && (contact === null ? now > due : contact > due);
  const quietFrom = j.issues.includes('STALLED') && contact !== null ? Math.max(contact, followUp ?? contact) : null;
  const qualifyLate = qualifyDue !== null && contact !== null && (qualified === null ? now > qualifyDue : qualified > qualifyDue);
  const quietDays = quietFrom === null ? null : Math.floor(workingMs(quietFrom, now, plan?.daysOff) / DAY);

  const words = [
    `Enquiry ${when(start)}`,
    due === null ? '' : `contact due ${when(due)}`,
    contact === null ? 'not contacted' : `contacted ${when(contact)}${late ? ', late' : ''}${j.contactSource === 'ESTIMATED' ? ' (estimated)' : ''}`,
    qualifyDue === null ? '' : `qualify or close by ${when(qualifyDue)}`,
    qualified === null ? '' : `qualified or closed ${when(qualified)}`,
    quietDays === null ? '' : `quiet for ${quietDays} working days`,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="in-journey" tabIndex={0} role="img" aria-label={words}>
      <span className="in-journey-line in-grow">
        <i className="in-j-base" />
        {late && seg('in-j-over', due!, contact ?? now)}
        {qualifyLate && seg('in-j-over is-late-q', qualifyDue!, qualified ?? now)}
        {quietFrom !== null && seg('in-j-quiet', quietFrom, now)}
      </span>
      <i className="in-mark is-start" style={{ left: 0 }} />
      {due !== null && <i className="in-mark is-due" style={{ left: `${at(due)}%` }} />}
      {qualifyDue !== null && qualifyDue <= end && <i className="in-mark is-due" style={{ left: `${at(qualifyDue)}%` }} />}
      {followUp !== null && contact !== null && followUp > contact && <i className="in-mark is-touch" style={{ left: `${at(followUp)}%` }} />}
      {contact !== null && <i className={`in-mark is-done${late ? ' is-late' : ''}`} style={{ left: `${at(contact)}%` }} />}
      {qualified !== null && <i className="in-mark is-done is-square" style={{ left: `${at(qualified)}%` }} />}
      <i className="in-mark is-now" style={{ left: `${at(now)}%` }} />
      <Tip>{words}</Tip>
    </div>
  );
}

/** What the marks mean. Shown once above a list of tracks. */
export function TrackKey() {
  const keys: [string, string][] = [
    ['is-start', 'Enquiry'], ['is-due', 'Deadline'], ['is-done', 'Contacted'], ['is-done is-square', 'Qualified or closed'],
    ['is-touch', 'Last follow-up'], ['is-now', 'Now'],
  ];
  return (
    <ul className="in-key">
      {keys.map(([kind, label]) => (
        <li key={label}>
          <span className="in-key-mark" aria-hidden="true">
            <i className={`in-mark ${kind}`} />
          </span>
          {label}
        </li>
      ))}
      <li>
        <span className="in-key-line is-over" aria-hidden="true" />
        Overdue
      </li>
      <li>
        <span className="in-key-line is-quiet" aria-hidden="true" />
        Silence
      </li>
    </ul>
  );
}
