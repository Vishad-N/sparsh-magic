/**
 * Shapes shared by the sync job, the journey engine, reports and exports. Types only: no I/O.
 * Times read from the CRM or the database may be ISO strings or Date objects (`Time`).
 * Times produced by these libraries are always ISO strings in UTC, so they survive jsonb.
 */

export type Time = string | Date;

export type Stage = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'WON' | 'LOST';
export type ContactSource = 'STAGE_MOVE' | 'BY_HAND' | 'ESTIMATED';
export type JourneyStatus = 'IN_PROGRESS' | 'FOLLOWED' | 'BREACHED' | 'NOT_MEASURED';
export type IssueCode =
  | 'NO_CONTACT'
  | 'LATE_CONTACT'
  | 'LOST_UNCONTACTED'
  | 'NOT_QUALIFIED'
  | 'LATE_QUALIFY'
  | 'STALLED'
  | 'SKIPPED_STEP'
  | 'MOVED_BACK';
export type UnmeasuredReason = 'NOT_SALES' | 'PAID_ONLINE' | 'BEFORE_PLAN' | 'REPEAT';

/** One `websiteLead` record as the CRM REST API returns it (stored in `crm_leads.data`). */
export type MirrorLead = {
  id: string;
  name?: string | null;
  createdAt: Time;
  updatedAt: Time;
  deletedAt?: Time | null;
  submissionId?: string | null;
  submittedAt?: Time | null;
  phone?: string | null;
  email?: string | null;
  business?: string | null;
  city?: string | null;
  details?: string | null;
  leadPlan?: string | null;
  stage?: string | null;
  formType?: string | null;
  product?: string | null;
  paymentStatus?: string | null;
  industry?: string | null;
  trafficSource?: string | null;
  trafficMedium?: string | null;
  utmCampaign?: string | null;
  /** relation foreign keys */
  personId?: string | null;
  campaignPlanId?: string | null;
  ownerId?: string | null;
  /** written by the journey job (staff may correct `firstContactedAt`) */
  contactDueAt?: Time | null;
  firstContactedAt?: Time | null;
  firstContactSource?: ContactSource | null;
  lastFollowUpAt?: Time | null;
  responseHours?: number | null;
  journeyStatus?: JourneyStatus | null;
  journeyIssues?: IssueCode[] | null;
};

/** One `campaignPlan` record. A null number switches its check off, except `contactWithinHours` (null = 24). */
export type CampaignPlan = {
  id: string;
  name: string;
  createdAt?: Time | null;
  isDefaultPlan?: boolean | null;
  utmKey?: string | null;
  campaignStatus?: 'ACTIVE' | 'PAUSED' | 'ENDED' | null;
  /** YYYY-MM-DD, an IST date */
  startsOn?: string | null;
  endsOn?: string | null;
  contactWithinHours?: number | null;
  qualifyWithinDays?: number | null;
  maxQuietDays?: number | null;
  repeatWithinDays?: number | null;
  /** 'MON' … 'SUN' */
  daysOff?: string[] | null;
  strictOrder?: boolean | null;
  planNotes?: string | null;
};

/**
 * One timeline row, with the column names of `crm_touches`.
 * `kind` is 'linked' for a note or task on the lead (the row had a `linkedRecordId`), anything else otherwise.
 * A stage move is any row whose `stage_from` and `stage_to` are both set and differ.
 * `member_id` is the workspace member who did it; null for API or system changes.
 */
export type Touch = {
  id: string;
  lead_id: string;
  at: Time;
  member_id?: string | null;
  kind: string;
  stage_from?: string | null;
  stage_to?: string | null;
};

/** What the engine decided about one lead (stored in `crm_leads.journey`). */
export type Journey = {
  leadId: string;
  /** null when the built-in seed plan was used */
  planId: string | null;
  planName: string;
  planSource: 'lead' | 'utm' | 'default' | 'seed';
  /** set when the job should write this plan into the lead's empty campaignPlan relation */
  assignPlanId: string | null;
  /** clock start S; write it into an empty `submittedAt` */
  start: string;
  contactDueAt: string | null;
  qualifyDueAt: string | null;
  windowEnd: string | null;
  firstContactAt: string | null;
  contactSource: ContactSource | null;
  qualifiedAt: string | null;
  /** true when taken from `updatedAt` because the history has no such move; then kept */
  qualifiedEstimated: boolean;
  closedAt: string | null;
  closedEstimated: boolean;
  /** longest quiet gap after first contact, in working days; null when there was no contact */
  longestGapDays: number | null;
  lastFollowUpAt: string | null;
  /** calendar hours, unrounded; null for estimated contacts and unmeasured leads */
  responseHours: number | null;
  status: JourneyStatus;
  reason: UnmeasuredReason | null;
  issues: IssueCode[];
  /** skipped or backward steps when the plan does not use `strictOrder` */
  notices: IssueCode[];
  /** own id when measured, the root's id for a repeat, otherwise null */
  rootId: string | null;
  /** the repeat card staff work, set only when the first card was thrown away as the duplicate */
  workedId?: string;
  judgedAt: string;
};

export type JudgeInput = {
  /** every lead in the mirror, not only the changed ones: repeats are found across leads */
  leads: MirrorLead[];
  plans: CampaignPlan[];
  touches: Touch[];
  /** by lead id: the stored journey and `crm_leads.pushed_contact` */
  previous?: Record<string, { journey?: Journey | null; pushedContact?: Time | null } | undefined>;
  now: Time;
};

export type JudgeResult = { journeys: Record<string, Journey>; warnings: string[] };

// ---------------------------------------------------------------- reports

/**
 * Report filters as they arrive from a query string. Invalid values are ignored and listed.
 * campaign: plan id or 'none'. owner: member id or 'none'.
 * source / medium / utm and sales ('1' = leave out career and feedback) exist so group rows can link to the register.
 */
export type Filters = {
  from?: string;
  to?: string;
  industry?: string;
  product?: string;
  form?: string;
  campaign?: string;
  owner?: string;
  stage?: string;
  source?: string;
  medium?: string;
  utm?: string;
  sales?: string;
};

export type ReportId = 'register' | 'industry' | 'product' | 'source' | 'pipeline' | 'response' | 'journey' | 'clarity';

/**
 * text: string. number: number. percent: a fraction (0.25 = 25%). datetime: ISO string, shown in IST.
 * null in any column means "nothing to show" and renders as "–".
 */
export type ColumnType = 'text' | 'number' | 'percent' | 'datetime';
export type Column = { key: string; label: string; type: ColumnType; decimals?: number };
export type Cell = string | number | null;
export type Row = {
  values: Record<string, Cell>;
  /** the lead in the CRM, for the name column */
  href?: string;
  /** filters that open the register on exactly the leads behind this row */
  drill?: Filters;
};
export type Table = { title: string; columns: Column[]; rows: Row[]; totals: Row | null };

export type ReportResult = Table & {
  id: ReportId;
  /** `title` is the report's name; `heading` is the heading of the main table */
  heading: string;
  /** further tables after the main one */
  more: Table[];
  definitions: string[];
  notes: string[];
  /** rows that open every export: sample warning, "assumed definition" */
  banner: string[];
  sample: boolean;
  from: string;
  to: string;
  filters: Filters;
  /** [label, value] pairs for the About sheet and the printed page */
  filterSummary: [string, string][];
  dataAsOf: string | null;
};

/** One stored Clarity day, read by `clarityDay()`. null means not read, never zero. */
export type ClarityDay = {
  /** YYYY-MM-DD (UTC day) */
  day: string;
  onSchedule: boolean;
  fetchedAt: string | null;
  sessions: number | null;
  botSessions: number | null;
  users: number | null;
  pagesPerSession: number | null;
};

export type ReportData = {
  leads: { lead: MirrorLead; journey?: Journey | null }[];
  members: { id: string; name: string }[];
  plans: CampaignPlan[];
  /** CRM option value and label, e.g. { value: 'RETAIL', label: 'Retail' } */
  industries: { value: string; label: string }[];
  clarity?: ClarityDay[];
  /** true when `clarity` is the built-in sample */
  claritySample?: boolean;
  /** TWENTY_API_URL, for lead links */
  crmUrl?: string;
  dataAsOf?: Time | null;
};
