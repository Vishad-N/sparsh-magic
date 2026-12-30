/** A plain GET form, so filtering works without JavaScript. */
import { FORM_LABELS, NOT_RECORDED, PRODUCT_LABELS, STAGE_LABELS } from '@/lib/insights/reports';
import type { Filters as Chosen, ReportData } from '@/lib/insights/types';
import { withQuery } from './ui';

type Option = [value: string, label: string];

export default function Filters({ path, filters, data, datesOnly }: { path: string; filters: Chosen; data: ReportData; datesOnly?: boolean }) {
  const select = (name: keyof Chosen, label: string, options: Option[]) => (
    <label>
      {label}
      <select name={name} defaultValue={filters[name] ?? ''} key={`${name}-${filters[name] ?? ''}`}>
        <option value="">All</option>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
  const date = (name: 'from' | 'to', label: string) => (
    <label>
      {label}
      <input type="date" name={name} defaultValue={filters[name]} key={`${name}-${filters[name]}`} />
    </label>
  );
  const more = (['industry', 'product', 'form', 'campaign', 'owner', 'stage'] as const).filter((k) => filters[k]).length;
  // set by a link from a group row; shown so it can be seen and dropped
  const linked = (
    [
      ['source', 'Source'], ['medium', 'Medium'], ['utm', 'Campaign tag'], ['sales', 'Sales leads only'],
    ] as const
  ).filter(([k]) => filters[k]);

  return (
    <form className="in-filters" method="get" action={path} aria-label="Filters">
      <div className="in-filter-row">
        {date('from', 'From')}
        {date('to', 'To')}
        <button type="submit" className="in-btn in-btn-solid">
          Show
        </button>
        <a className="in-btn" href={path}>
          Last 30 days
        </a>
      </div>
      {!datesOnly && (
        <details open={more > 0}>
          <summary>More filters{more > 0 && ` (${more} on)`}</summary>
          <div className="in-filter-row">
            {select('industry', 'Industry', [...data.industries.map((i): Option => [i.value, i.label]), ['NOT_SPECIFIED', 'Not specified']])}
            {select('product', 'Product', [...Object.entries(PRODUCT_LABELS), ['none', 'Not recorded']])}
            {select('form', 'Form', Object.entries(FORM_LABELS))}
            {select('campaign', 'Campaign', [...data.plans.map((p): Option => [p.id, p.name]), ['none', 'No campaign']])}
            {select('owner', 'Owner', [...data.members.map((m): Option => [m.id, m.name]), ['none', 'Unassigned']])}
            {select('stage', 'Stage', Object.entries(STAGE_LABELS))}
          </div>
        </details>
      )}
      {linked.length > 0 && (
        <p className="in-linked">
          Also filtered by{' '}
          {linked.map(([key, label]) => (
            <span key={key}>
              <input type="hidden" name={key} value={filters[key]} />
              <a className="in-pill" href={withQuery(path, { ...filters, [key]: undefined })} aria-label={`Remove filter ${label}`}>
                {key === 'sales' ? label : `${label}: ${filters[key] === NOT_RECORDED ? 'Not recorded' : filters[key]}`} <b aria-hidden="true">✕</b>
              </a>
            </span>
          ))}
        </p>
      )}
    </form>
  );
}
