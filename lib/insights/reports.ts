/**
 * The eight reports. One result feeds the page, CSV, Excel and print, so they cannot disagree.
 * Leads are chosen by submission date (IST); stage is as of the last sync.
 */
import { DAY, istDate, istDateTime, istDayStart, toMs } from './clock';
import { complianceRate, contactedInTime, ISSUE_LABELS, NOT_SALES_FORMS, REASON_LABELS } from './journey';
import { sumScheduled } from './clarity-parse';
import { SAMPLE_BANNER } from './clarity-sample';
import type { Cell, Column, ColumnType, Filters, Journey, MirrorLead, ReportData, ReportId, ReportResult, Row, Table, Time } from './types';

export const REPORTS: Record<ReportId, string> = {
  register: 'Lead register (all forms)',
  industry: 'Industry',
  product: 'Product and form',
  source: 'Source and campaign',
  pipeline: 'Pipeline and conversion',
  response: 'Response time',
  journey: 'Journey compliance (assumed definition)',
  clarity: 'Website behaviour',
};
export const isReportId = (id: string): id is ReportId => Object.prototype.hasOwnProperty.call(REPORTS, id);

/** These labels match the options in scripts/crm-setup.mjs. */
export const STAGE_LABELS: Record<string, string> = { NEW: 'New', CONTACTED: 'Contacted', QUALIFIED: 'Qualified', WON: 'Won', LOST: 'Lost' };
export const FORM_LABELS: Record<string, string> = {
  DIAGNOSTIC: 'Profit diagnostic', TRIAL: 'Trial or plan request', CONTACT: 'Contact form', AURA: 'AURA Scan',
  CHECKOUT: 'Payment checkout', FEEDBACK: 'Trial feedback', CAREER: 'Career application', OTHER: 'Other',
};
export const PRODUCT_LABELS: Record<string, string> = { PBTAAS: 'TeamXpert', VIRTUAL_CHRO: 'vCHROXpert', E_RECRUITER: 'TalentXpert', AHRMS: 'HROrbit', GENERAL: 'General website' };
const PAYMENT_LABELS: Record<string, string> = { CREATED: 'Not completed', AUTHORIZED: 'Authorized', PAID: 'Paid', FAILED: 'Failed', REFUNDED: 'Refunded' };
const STATUS_LABELS: Record<string, string> = { IN_PROGRESS: 'In progress', FOLLOWED: 'Followed', BREACHED: 'Not followed', NOT_MEASURED: 'Not measured' };
const CONTACT_SOURCE_LABELS: Record<string, string> = { STAGE_MOVE: 'Card moved', BY_HAND: 'Entered by hand', ESTIMATED: 'Estimated' };

/** Filter value for a lead with no source, medium or campaign tag. ('none' is a real medium: direct visits.) */
export const NOT_RECORDED = '(not recorded)';
const SMALL = 10;

/** One lead with everything the reports group and filter by already worked out. */
type Rec = {
  lead: MirrorLead;
  journey: Journey | null;
  at: number;
  industry: string;
  product: string;
  form: string;
  stage: string;
  campaign: string;
  owner: string;
  source: string;
  medium: string;
  utm: string;
};

function records(data: ReportData): Rec[] {
  return data.leads
    .filter(({ lead }) => !lead.deletedAt)
    .map(({ lead, journey }) => ({
      lead,
      journey: journey && journey.status ? journey : null,
      at: toMs(lead.submittedAt) ?? toMs(lead.createdAt) ?? 0,
      industry: lead.industry || 'NOT_SPECIFIED',
      product: lead.product || 'none',
      form: lead.formType || 'OTHER',
      stage: lead.stage || 'NEW',
      // the default plan is never written to the lead, so those count as "No campaign"
      campaign: lead.campaignPlanId || (journey?.planSource === 'utm' ? (journey.planId ?? 'none') : 'none'),
      owner: lead.ownerId || 'none',
      source: lead.trafficSource?.trim() || NOT_RECORDED,
      medium: lead.trafficMedium?.trim() || NOT_RECORDED,
      utm: lead.utmCampaign?.trim() || NOT_RECORDED,
    }))
    .sort((a, b) => b.at - a.at || a.lead.id.localeCompare(b.lead.id));
}

function names(data: ReportData) {
  const members = new Map(data.members.map((m) => [m.id, m.name]));
  const plans = new Map(data.plans.map((p) => [p.id, p.name]));
  const industries = new Map(data.industries.map((i) => [i.value, i.label]));
  return {
    owner: (id: string) => (id === 'none' ? 'Unassigned' : members.get(id) || 'Unknown member'),
    campaign: (id: string) => (id === 'none' ? 'No campaign' : plans.get(id) || 'Deleted plan'),
    industry: (code: string) => industries.get(code) ?? (code === 'NOT_SPECIFIED' ? 'Not specified' : code),
    product: (code: string) => (code === 'none' ? 'Not recorded' : (PRODUCT_LABELS[code] ?? code)),
    form: (code: string) => FORM_LABELS[code] ?? code,
    stage: (code: string) => STAGE_LABELS[code] ?? code,
  };
}
type Names = ReturnType<typeof names>;

type Chosen = Filters & { from: string; to: string };

const FILTER_LABELS: [keyof Filters, string][] = [
  ['from', 'From'], ['to', 'To'], ['industry', 'Industry'], ['product', 'Product'], ['form', 'Form'], ['campaign', 'Campaign'],
  ['owner', 'Owner'], ['stage', 'Stage'], ['source', 'Source'], ['medium', 'Medium'], ['utm', 'Campaign tag'], ['sales', 'Sales leads only'],
];

/** Default: the last 30 IST days, today included. Anything invalid is left out and listed in `ignored`. */
export function parseFilters(raw: Record<string, string | undefined>, data: ReportData, now: Time): { filters: Chosen; ignored: string[] } {
  const ignored: string[] = [];
  const nowMs = toMs(now)!;
  const defaults = { from: istDate(nowMs - 29 * DAY), to: istDate(nowMs) };
  const read = (key: keyof Filters, valid: (value: string) => boolean) => {
    const value = raw[key]?.trim();
    if (!value) return undefined;
    if (valid(value)) return value;
    ignored.push(`${FILTER_LABELS.find(([k]) => k === key)![1]} "${value.slice(0, 100)}"`);
    return undefined;
  };
  const date = (v: string) => istDayStart(v) !== null;
  const givenFrom = read('from', date);
  const givenTo = read('to', date);
  const to = givenTo ?? defaults.to;
  // an open start counts back from the chosen end
  let from = givenFrom ?? istDate(istDayStart(to)! - 29 * DAY);
  let end = to;
  if (from > end) {
    ignored.push(`Dates "${from}" to "${end}" (the start is after the end)`);
    [from, end] = [defaults.from, defaults.to];
  }

  const known = (list: string[]) => (v: string) => list.includes(v);
  const present = (key: 'ownerId' | 'campaignPlanId') => data.leads.map((l) => l.lead[key]).filter((v): v is string => Boolean(v));
  const filters: Chosen = { from, to: end };
  const rest: [keyof Filters, (v: string) => boolean][] = [
    ['industry', known(['NOT_SPECIFIED', ...data.industries.map((i) => i.value)])],
    ['product', known(['none', ...Object.keys(PRODUCT_LABELS)])],
    ['form', known(Object.keys(FORM_LABELS))],
    ['campaign', known(['none', ...data.plans.map((p) => p.id), ...present('campaignPlanId')])],
    ['owner', known(['none', ...data.members.map((m) => m.id), ...present('ownerId')])],
    ['stage', known(Object.keys(STAGE_LABELS))],
    ['source', () => true],
    ['medium', () => true],
    ['utm', () => true],
    ['sales', (v) => v === '1'],
  ];
  for (const [key, valid] of rest) {
    const value = read(key, valid);
    if (value !== undefined) filters[key] = value;
  }
  return { filters, ignored };
}

const EXACT = ['industry', 'product', 'form', 'campaign', 'owner', 'stage'] as const;
const LOOSE = ['source', 'medium', 'utm'] as const;

function matches(r: Rec, f: Chosen) {
  const day = istDate(r.at);
  if (day < f.from || day > f.to) return false;
  if (f.sales && NOT_SALES_FORMS.includes(r.form)) return false;
  return EXACT.every((k) => !f[k] || r[k] === f[k]) && LOOSE.every((k) => !f[k] || r[k].toLowerCase() === f[k]!.toLowerCase());
}

// ---------------------------------------------------------------- helpers

const col = (key: string, label: string, type: ColumnType = 'text', decimals?: number): Column => ({ key, label, type, ...(decimals !== undefined && { decimals }) });
const num = (key: string, label: string, decimals?: number) => col(key, label, 'number', decimals);
const pct = (key: string, label: string) => col(key, label, 'percent');
const ratio = (a: number, b: number) => (b ? a / b : null);

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

const hours = (list: Rec[]) => list.map((r) => r.journey?.responseHours).filter((h): h is number => typeof h === 'number');

function group<K extends string>(list: Rec[], key: (r: Rec) => K): [K, Rec[]][] {
  const groups = new Map<K, Rec[]>();
  for (const r of list) {
    const k = key(r);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(r);
  }
  return [...groups];
}

const note = (size: number) => (size < SMALL ? 'small sample' : '');
/** Biggest group first, then by name. */
const bySize = (a: { size: number; label: string }, b: { size: number; label: string }) => b.size - a.size || a.label.localeCompare(b.label);

const MEASURES: Column[] = [
  num('leads', 'Leads'), pct('share', 'Share'), num('new', 'New'), num('contacted', 'Contacted'), num('qualified', 'Qualified'),
  num('won', 'Won'), num('lost', 'Lost'), pct('wonPct', 'Won %'), pct('winRate', 'Win rate'), num('median', 'Median response (h)', 1),
  col('timed', 'Median from'), col('note', 'Note'),
];

function measures(list: Rec[], total: number): Record<string, Cell> {
  const count = (stage: string) => list.filter((r) => r.stage === stage).length;
  const won = count('WON');
  const lost = count('LOST');
  const timed = hours(list);
  return {
    leads: list.length, share: ratio(list.length, total), new: count('NEW'), contacted: count('CONTACTED'), qualified: count('QUALIFIED'),
    won, lost, wonPct: ratio(won, list.length), winRate: ratio(won, won + lost), median: median(timed), timed: `${timed.length} of ${list.length}`,
  };
}

/** A table of the shared measures, one row per group. `link` gives the register filters for a group. */
function measured(title: string, heads: Column[], list: Rec[], key: (r: Rec) => string, head: (r: Rec) => Record<string, string>, link: (r: Rec) => Filters): Table {
  const rows = group(list, key)
    .map(([, members]) => {
      const labels = head(members[0]);
      return {
        size: members.length,
        label: Object.values(labels).join(' '),
        row: { values: { ...labels, ...measures(members, list.length), note: note(members.length) }, drill: link(members[0]) } as Row,
      };
    })
    .sort(bySize)
    .map((g) => g.row);
  return { title, columns: [...heads, ...MEASURES], rows, totals: { values: { [heads[0].key]: 'Total', ...measures(list, list.length), note: '' } } };
}

type Ctx = { list: Rec[]; names: Names; filters: Chosen; now: number; crmUrl?: string; drill: (extra: Filters) => Filters };
type Built = Table & { more?: Table[]; definitions: string[]; notes?: string[] };

const leadName = (r: Rec) => r.lead.name?.trim() || '(no name)';
const href = (crmUrl: string | undefined, r: Rec) => (crmUrl ? `${crmUrl.replace(/\/+$/, '')}/object/websiteLead/${r.lead.id}` : undefined);
const time = (value: Time | null | undefined): string | null => {
  const ms = toMs(value);
  return ms === null ? null : new Date(ms).toISOString();
};

const SHARED = [
  'Leads are chosen by submission date, in Indian time. Career applications and trial feedback are left out.',
  'Stage is where the lead stood at the last sync.',
  'Won % = won ÷ all leads in the group. Win rate = won ÷ (won + lost).',
  'Median response = median hours from enquiry to first contact, without estimated or unmeasured times. "n of m" says how many leads it uses.',
];

// ---------------------------------------------------------------- the reports

function register({ list, names: n, crmUrl }: Ctx): Built {
  const text: [string, string, (r: Rec) => string | null | undefined][] = [
    ['name', 'Name', leadName], ['business', 'Business', (r) => r.lead.business], ['phone', 'Phone', (r) => r.lead.phone],
    ['email', 'Email', (r) => r.lead.email], ['city', 'City', (r) => r.lead.city], ['industry', 'Industry', (r) => n.industry(r.industry)],
    ['product', 'Product', (r) => n.product(r.product)], ['form', 'Form', (r) => n.form(r.form)], ['stage', 'Stage', (r) => n.stage(r.stage)],
    ['owner', 'Owner', (r) => n.owner(r.owner)], ['source', 'Source', (r) => r.lead.trafficSource], ['medium', 'Medium', (r) => r.lead.trafficMedium],
    ['utm', 'Campaign', (r) => r.lead.utmCampaign], ['payment', 'Payment', (r) => r.lead.paymentStatus && (PAYMENT_LABELS[r.lead.paymentStatus] ?? r.lead.paymentStatus)],
    ['submissionId', 'Submission ID', (r) => r.lead.submissionId],
  ];
  return {
    title: REPORTS.register,
    columns: [col('submitted', 'Submitted (IST)', 'datetime'), ...text.map(([key, label]) => col(key, label))],
    rows: list.map((r) => ({
      values: { submitted: new Date(r.at).toISOString(), ...Object.fromEntries(text.map(([key, , get]) => [key, get(r) || ''])) },
      href: href(crmUrl, r),
    })),
    totals: null,
    definitions: ['Every form submission and checkout, including career applications and trial feedback, unless filtered.'],
    notes: [`${list.length} leads.`],
  };
}

function industry({ list, names: n, drill }: Ctx): Built {
  return {
    ...measured(REPORTS.industry, [col('industry', 'Industry')], list, (r) => r.industry, (r) => ({ industry: n.industry(r.industry) }), (r) => drill({ industry: r.industry })),
    definitions: SHARED,
  };
}

function product({ list, names: n, drill }: Ctx): Built {
  return {
    ...measured(
      REPORTS.product,
      [col('product', 'Product'), col('form', 'Form')],
      list,
      (r) => `${r.product}|${r.form}`,
      (r) => ({ product: n.product(r.product), form: n.form(r.form) }),
      (r) => drill({ product: r.product, form: r.form }),
    ),
    definitions: SHARED,
  };
}

function source({ list, drill }: Ctx): Built {
  const shown = (v: string) => (v === NOT_RECORDED ? 'Not recorded' : v);
  return {
    ...measured(
      REPORTS.source,
      [col('source', 'Source'), col('medium', 'Medium'), col('utm', 'Campaign')],
      list,
      (r) => JSON.stringify([r.source, r.medium, r.utm]).toLowerCase(),
      (r) => ({ source: shown(r.source), medium: shown(r.medium), utm: shown(r.utm) }),
      (r) => drill({ source: r.source, medium: r.medium, utm: r.utm }),
    ),
    definitions: [...SHARED, 'Source, medium and campaign come from the link the visitor arrived by. Upper and lower case are treated as the same.'],
  };
}

function pipeline({ list, names: n, filters, now, drill }: Ctx): Built {
  const stages = Object.keys(STAGE_LABELS);
  const age = (members: Rec[]) => median(members.map((r) => (now - r.at) / DAY));
  const stageRow = (members: Rec[]) => ({ leads: members.length, share: ratio(members.length, list.length), days: age(members) });
  const counts = (members: Rec[]) => ({ ...Object.fromEntries(stages.map((s) => [s, members.filter((r) => r.stage === s).length])), leads: members.length });
  const months = group(list, (r) => istDate(r.at).slice(0, 7)).sort(([a], [b]) => a.localeCompare(b));
  return {
    title: 'Stage now',
    columns: [col('stage', 'Stage'), num('leads', 'Leads'), pct('share', 'Share'), num('days', 'Median days since submission', 1), col('note', 'Note')],
    rows: stages.map((s) => {
      const members = list.filter((r) => r.stage === s);
      return { values: { stage: n.stage(s), ...stageRow(members), note: note(members.length) }, drill: drill({ stage: s }) };
    }),
    totals: { values: { stage: 'Total', ...stageRow(list), note: '' } },
    more: [
      {
        title: 'Month of submission by stage now',
        columns: [col('month', 'Month'), ...stages.map((s) => num(s, n.stage(s))), num('leads', 'Leads'), col('note', 'Note')],
        rows: months.map(([month, members]) => {
          const [y, m] = month.split('-').map(Number);
          const first = `${month}-01`;
          const last = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
          return {
            values: { month, ...counts(members), note: note(members.length) },
            drill: drill({ from: first > filters.from ? first : filters.from, to: last < filters.to ? last : filters.to }),
          };
        }),
        totals: { values: { month: 'Total', ...counts(list), note: '' } },
      },
    ],
    definitions: [...SHARED.slice(0, 2), 'Days since submission counts calendar days up to now.'],
  };
}

const BANDS: [string, string, number][] = [
  ['h1', '≤1 h', 1], ['h4', '1–4 h', 4], ['h24', '4–24 h', 24], ['h72', '24–72 h', 72], ['more', 'Over 72 h', Infinity],
];

function responseValues(members: Rec[], now: number): Record<string, Cell> {
  const counted = members.filter((r) => r.journey && r.journey.status !== 'NOT_MEASURED');
  const contacted = counted.filter((r) => r.journey!.firstContactAt);
  const timed = hours(counted);
  const inTime = contactedInTime(counted.map((r) => r.journey!), new Date(now));
  return {
    leads: members.length,
    contacted: contacted.length,
    due: inTime.due,
    inTime: inTime.rate,
    median: median(timed),
    timed: `${timed.length} of ${members.length}`,
    slowest: timed.length ? Math.max(...timed) : null,
    ...Object.fromEntries(BANDS.map(([key, , max], i) => [key, timed.filter((h) => h <= max && (!i || h > BANDS[i - 1][2])).length])),
    estimated: contacted.length - timed.length,
    notContacted: counted.length - contacted.length,
    unmeasured: members.length - counted.length,
  };
}

function response({ list, names: n, now, crmUrl, drill }: Ctx): Built {
  const rows = group(list, (r) => r.owner)
    .map(([owner, members]) => ({
      size: members.length,
      label: n.owner(owner),
      row: { values: { owner: n.owner(owner), ...responseValues(members, now), note: note(members.length) }, drill: drill({ owner }) } as Row,
    }))
    .sort(bySize)
    .map((g) => g.row);
  return {
    title: 'By owner',
    columns: [
      col('owner', 'Owner'), num('leads', 'Leads'), num('contacted', 'Contacted'), num('due', 'Contact now due'), pct('inTime', 'Contacted in time'),
      num('median', 'Median (h)', 1), col('timed', 'Median from'), num('slowest', 'Slowest (h)', 1), ...BANDS.map(([key, label]) => num(key, label)),
      num('estimated', 'Time estimated'), num('notContacted', 'Not contacted'), num('unmeasured', 'Not measured'), col('note', 'Note'),
    ],
    rows,
    totals: { values: { owner: 'Total', ...responseValues(list, now), note: '' } },
    more: [
      {
        title: 'Leads',
        columns: [
          col('submitted', 'Submitted (IST)', 'datetime'), col('name', 'Name'), col('owner', 'Owner'), col('stage', 'Stage'), col('dueAt', 'Contact due', 'datetime'),
          col('contactedAt', 'First contacted', 'datetime'), col('how', 'Time taken from'), num('hours', 'Response (h)', 1), col('reason', 'Not measured because'),
        ],
        rows: list.map((r) => ({
          values: {
            submitted: new Date(r.at).toISOString(), name: leadName(r), owner: n.owner(r.owner), stage: n.stage(r.stage),
            dueAt: time(r.journey?.contactDueAt), contactedAt: time(r.journey?.firstContactAt),
            how: r.journey?.contactSource ? CONTACT_SOURCE_LABELS[r.journey.contactSource] : '',
            hours: r.journey?.responseHours ?? null,
            reason: !r.journey ? 'Not judged yet' : r.journey.reason ? REASON_LABELS[r.journey.reason] : '',
          },
          href: href(crmUrl, r),
        })),
        totals: null,
      },
    ],
    definitions: [
      'Response time = calendar hours from the enquiry to first contact.',
      'Contacted in time = contacted by the deadline ÷ leads whose contact deadline has passed. The deadline comes from the Campaign Plan (assumed definition).',
      'Time estimated: the CRM stage shows contact but there is no record of when. Left out of the median, slowest and bands.',
      'Not measured: repeat enquiries, online payments, leads from before the plan started, and leads not judged yet.',
      ...SHARED.slice(0, 2),
    ],
  };
}

const COMPLIANCE: Column[] = [
  num('leads', 'Leads'), num('judged', 'Judged'), num('followed', 'Followed'), num('breached', 'Not followed'), pct('rate', 'Compliance rate'),
  num('inProgress', 'In progress'), num('failedEarly', 'Failed, not yet due'), num('notMeasured', 'Not measured'), col('note', 'Note'),
];

function compliance(members: Rec[], now: number): Record<string, Cell> {
  const rate = complianceRate(members.map((r) => r.journey ?? { status: 'NOT_MEASURED' as const, windowEnd: null }), new Date(now));
  return { leads: members.length, ...rate };
}

function journey({ list, names: n, now, crmUrl, drill }: Ctx): Built {
  const by = (title: string, key: 'campaign' | 'owner' | 'industry'): Table => ({
    title: `By ${title.toLowerCase()}`,
    columns: [col('group', title), ...COMPLIANCE],
    rows: group(list, (r) => r[key])
      .map(([code, members]) => ({
        size: members.length,
        label: n[key](code),
        row: { values: { group: n[key](code), ...compliance(members, now), note: note(members.length) }, drill: drill({ [key]: code }) } as Row,
      }))
      .sort(bySize)
      .map((g) => g.row),
    totals: { values: { group: 'Total', ...compliance(list, now), note: '' } },
  });
  const labels = (codes: Journey['issues'] | undefined) => (codes ?? []).map((c) => ISSUE_LABELS[c]).join('; ');
  return {
    ...by('Campaign', 'campaign'),
    more: [
      by('Owner', 'owner'),
      by('Industry', 'industry'),
      {
        title: 'Leads',
        columns: [
          col('submitted', 'Submitted (IST)', 'datetime'), col('name', 'Name'), col('owner', 'Owner'), col('campaign', 'Campaign'),
          col('dueAt', 'Contact due', 'datetime'), col('contactedAt', 'First contacted', 'datetime'), col('qualifyDue', 'Qualify or close by', 'datetime'),
          col('qualifiedAt', 'Qualified or closed', 'datetime'), col('status', 'Status'), col('issues', 'What went wrong'), col('notices', 'Notices'),
          col('reason', 'Not measured because'), col('plan', 'Plan'),
        ],
        rows: list.map((r) => ({
          values: {
            submitted: new Date(r.at).toISOString(), name: leadName(r), owner: n.owner(r.owner), campaign: n.campaign(r.campaign),
            dueAt: time(r.journey?.contactDueAt), contactedAt: time(r.journey?.firstContactAt), qualifyDue: time(r.journey?.qualifyDueAt),
            qualifiedAt: time(r.journey?.qualifiedAt), status: r.journey ? STATUS_LABELS[r.journey.status] : 'Not judged yet',
            issues: labels(r.journey?.issues), notices: labels(r.journey?.notices),
            reason: r.journey?.reason ? REASON_LABELS[r.journey.reason] : '', plan: r.journey?.planName ?? '',
          },
          href: href(crmUrl, r),
        })),
        totals: null,
      },
    ],
    definitions: [
      'Assumed definition, not yet confirmed: a lead is "Not followed" when a deadline in its Campaign Plan was missed.',
      'Compliance rate = Followed ÷ (Followed + Not followed), counting only leads whose whole time window has passed.',
      'A lead that is still open can later change from Followed to Not followed if it goes quiet.',
      SHARED[0],
    ],
  };
}

function clarity(data: ReportData, filters: Chosen, now: number): Built {
  const days = new Map((data.clarity ?? []).map((d) => [d.day, d]));
  const yesterday = new Date(now - DAY).toISOString().slice(0, 10); // Clarity days are UTC days
  const end = filters.to < yesterday ? filters.to : yesterday;
  const rows: Row[] = [];
  // at most a year and a day of rows, however far back the start date is
  const first = Math.max(Date.parse(`${filters.from}T00:00:00Z`), Date.parse(`${end}T00:00:00Z`) - 366 * DAY);
  for (let at = first; ; at += DAY) {
    const day = new Date(at).toISOString().slice(0, 10);
    if (day > end) break;
    const d = days.get(day);
    rows.push({
      values: {
        day, sessions: d?.sessions ?? null, bots: d?.botSessions ?? null, users: d?.users ?? null, pages: d?.pagesPerSession ?? null,
        schedule: !d ? 'Missing' : d.onSchedule ? 'Yes' : 'No (latest 24 hours, not added up)',
      },
    });
  }
  const sum = sumScheduled(rows.map((r) => days.get(r.values.day as string)).filter((d) => d !== undefined));
  return {
    title: REPORTS.clarity,
    notes: first > Date.parse(`${filters.from}T00:00:00Z`) ? ['Only the last 367 days of the range are listed.'] : [],
    columns: [col('day', 'Day (UTC)'), num('sessions', 'Sessions'), num('bots', 'Bot sessions'), num('users', 'Users that day'), num('pages', 'Pages per session', 2), col('schedule', 'On schedule')],
    rows,
    totals: { values: { day: `Total of scheduled days (${sum.days} of ${rows.length} days)`, sessions: sum.sessions, bots: sum.botSessions, users: null, pages: null, schedule: '' } },
    definitions: [
      'Figures come from Microsoft Clarity, one reading a day covering the previous UTC day.',
      'Only sessions and bot sessions of scheduled days are added up. Users and pages per session cannot be added or averaged.',
    ],
  };
}

const BUILD: Record<Exclude<ReportId, 'clarity'>, (ctx: Ctx) => Built> = { register, industry, product, source, pipeline, response, journey };

/** `query` is the raw query string values; see `parseFilters`. */
export function runReport(id: ReportId, data: ReportData, query: Record<string, string | undefined>, now: Time): ReportResult {
  const nowMs = toMs(now)!;
  const parsed = parseFilters(query, data, now);
  // the Clarity report has days only; the other filters do not apply to it
  const filters: Chosen = id === 'clarity' ? { from: parsed.filters.from, to: parsed.filters.to } : parsed.filters;
  const n = names(data);
  const sample = id === 'clarity' && Boolean(data.claritySample);

  let built: Built;
  if (id === 'clarity') built = clarity(data, filters, nowMs);
  else {
    const list = records(data).filter((r) => matches(r, filters) && (id === 'register' || !NOT_SALES_FORMS.includes(r.form)));
    const drill = (extra: Filters): Filters => ({ ...filters, ...(id !== 'register' && { sales: '1' }), ...extra });
    built = BUILD[id]({ list, names: n, filters, now: nowMs, crmUrl: data.crmUrl, drill });
  }

  const shown: Partial<Record<keyof Filters, (v: string) => string>> = {
    industry: n.industry, product: n.product, form: n.form, campaign: n.campaign, owner: n.owner, stage: n.stage, sales: () => 'Yes',
  };
  const filterSummary = FILTER_LABELS.filter(([key]) => filters[key]).map(([key, label]): [string, string] => [label, shown[key]?.(filters[key]!) ?? filters[key]!]);
  const asOf = toMs(data.dataAsOf);
  const assumed = id === 'journey' ? ['Journey compliance (assumed definition, not yet confirmed)'] : [];

  return {
    ...built,
    id,
    title: REPORTS[id],
    heading: built.title,
    more: built.more ?? [],
    notes: [
      ...parsed.ignored.map((v) => `Ignored filter: ${v}.`),
      ...(id === 'clarity' ? [] : [asOf === null ? 'CRM data time unknown.' : `CRM data as of ${istDateTime(asOf)} IST.`]),
      ...(built.notes ?? []),
    ],
    banner: sample ? [SAMPLE_BANNER, ...assumed] : assumed,
    sample,
    from: filters.from,
    to: filters.to,
    filters,
    filterSummary,
    dataAsOf: asOf === null ? null : new Date(asOf).toISOString(),
  };
}
