/**
 * Content for /solutions/virtual-chro.
 * Pillars and before/after rows come from the client's Virtual CHRO spreadsheet.
 */
import type { Plan } from './pbtaas';

/** Colour theme: 'berry' | 'candy' | 'pine' | 'harbor' (see styles/pbtaas.css). */
export const vchroTheme = 'berry';

export const vchroPath = '/solutions/virtual-chro';

export const vchroPillars = [
  {
    id: 'ownership',
    tint: 'sun',
    benefit: 'Ownership',
    name: 'Strategic HR & HOD Accountability',
    challenge: 'HODs are not consistently owning targets, reviews and people-related actions.',
    measures: ['HOD KPI achievement', 'Review completion', 'Action-closure rate'],
    outcome: 'Clear responsibility and follow-through across departments.',
  },
  {
    id: 'engagement',
    tint: 'coral',
    benefit: 'Engagement',
    name: 'Employee Culture & Engagement',
    challenge: 'Employee concerns go unheard, engagement feedback is collected but not acted upon, and attrition risks remain hidden.',
    measures: ['TEI / eNPS', 'Employee concern closure rate', 'Employee attrition'],
    outcome: 'Employees are heard, and people issues are tracked to resolution.',
  },
  {
    id: 'reliability',
    tint: 'sky',
    benefit: 'Reliability',
    name: 'HR Operations & Compliance Control',
    challenge: 'Payroll, statutory requirements, employee claims and HR processes need constant monitoring.',
    measures: ['Payroll accuracy', 'Statutory compliance status', 'HR process adherence'],
    outcome: 'HR operations become more consistent, accurate and trackable.',
  },
  {
    id: 'cost-control',
    tint: 'mint',
    benefit: 'Cost control',
    name: 'People Cost & Workforce Productivity',
    challenge: 'The business may be carrying the wrong manpower cost or not using its workforce effectively.',
    measures: ['Employee cost % of revenue', 'Workforce utilisation', 'Revenue per employee'],
    outcome: 'Better visibility of people costs and workforce utilisation.',
  },
  {
    id: 'readiness',
    tint: 'grape',
    benefit: 'Readiness',
    name: 'Talent, Leadership & Capability',
    challenge: 'The organisation is unsure who its future leaders are and where critical skill gaps exist.',
    measures: ['Critical-role succession coverage', 'Competency gap closure', 'Training effectiveness'],
    outcome: 'Stronger talent pipeline and clearer capability development priorities.',
  },
];

export const vchroShifts = [
  { today: 'HODs are followed up individually by the owner.', after: 'HOD KPI performance, review completion and action closure are tracked.' },
  { today: 'Employee feedback is collected but actions are not consistently closed.', after: 'Engagement scores, employee concerns and closure status are monitored.' },
  { today: 'Payroll, statutory and HR process issues surface late.', after: 'Payroll accuracy, compliance status and process adherence are reviewed.' },
  { today: 'People cost and workforce utilisation are difficult to evaluate.', after: 'Employee cost, workforce utilisation and revenue per employee are visible.' },
  { today: 'Talent gaps and succession risks are identified reactively.', after: 'Critical-role coverage, competency gaps and training impact are assessed.' },
];

/**
 * The spreadsheet has no plans, prices or trial terms. The four tiers mirror
 * PBTaaS until the client confirms. Prices go in lib/payments/catalog.ts.
 */
export const vchroPlans: Plan[] = [
  { id: 'trial', name: 'Free trial', price: 'Free', note: 'Try Virtual CHRO in your business before choosing a plan.', features: [] },
  { id: 'basic', name: 'Basic', price: 'On request', note: 'Ask us what Basic covers for your team.', features: [] },
  { id: 'pro', name: 'Pro', price: 'On request', note: 'Ask us what Pro covers for your team.', features: [] },
  { id: 'advanced', name: 'Advanced', price: 'On request', note: 'Ask us what Advanced covers for your team.', features: [] },
];
