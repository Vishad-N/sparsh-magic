/**
 * Content for /solutions/pbtaas.
 * Pillars and before/after rows come from the client's PBTAAS spreadsheet.
 */

/** Colour theme of the PBTaaS pages: 'candy' | 'pine' | 'harbor' (see styles/pbtaas.css). */
export const pbtaasTheme: 'mark' | 'candy' | 'pine' | 'harbor' = 'mark';

export const pbtaasPath = '/solutions/pbtaas';

export const pbtaasPillars = [
  {
    name: 'Organisation & Ownership',
    benefit: 'Freedom',
    id: 'freedom',
    tint: 'sun',
    challenge: 'Everything depends on me. My managers cannot independently run their departments.',
    measures: ['Role clarity', 'HOD ownership', 'Decision turnaround', 'Owner-level escalations'],
    outcome: 'The owner is no longer the centre of every decision.',
  },
  {
    name: 'Accountability & Execution',
    benefit: 'Accountability',
    id: 'accountability',
    tint: 'coral',
    challenge: 'I keep following up. My team does not take responsibility for results.',
    measures: ['Target achievement', 'Task completion', 'Overdue tasks', 'Action-closure rate'],
    outcome: 'People take ownership and work gets completed.',
  },
  {
    name: 'Business Performance & Visibility',
    benefit: 'Control',
    id: 'control',
    tint: 'sky',
    challenge: 'I don’t have a clear picture of what is happening in my business.',
    measures: ['Revenue', 'Gross profit', 'Customer satisfaction', 'Team satisfaction', 'Process adherence'],
    outcome: 'The owner has visibility and can make informed decisions.',
  },
  {
    name: 'Process & People Productivity',
    benefit: 'Productivity',
    id: 'productivity',
    tint: 'mint',
    challenge: 'Work depends on individuals. I am not getting the expected productivity from my manpower.',
    measures: ['Process audit scores', 'SOP adherence', 'Employee productivity', 'Manpower utilisation'],
    outcome: 'Better output, consistency and utilisation of manpower.',
  },
  {
    name: 'Leadership & Business Scalability',
    benefit: 'Growth',
    id: 'growth',
    tint: 'grape',
    challenge: 'My business is growing, but my team and leadership are not growing at the same pace.',
    measures: ['Leadership effectiveness', 'Employee retention', 'Training completion', 'Workforce capability'],
    outcome: 'A capable organisation that is ready to scale.',
  },
];

export const pbtaasShifts = [
  { today: 'Owner handles routine decisions', after: 'Defined decision-making authority across levels' },
  { today: 'Repeated follow-ups', after: 'Accountable teams and tracked task closure' },
  { today: 'Unclear responsibilities', after: 'Defined roles, ownership and targets' },
  { today: 'Scattered reports', after: 'Consolidated dashboards and structured MIS' },
  { today: 'Individual-dependent work', after: 'Documented SOPs and process ownership' },
  { today: 'Reactive management', after: 'Regular performance reviews and corrective actions' },
];

/**
 * Who uses it. The spreadsheet names owners, managers/HODs and teams but does not
 * split the product by role, so this grouping of its rows is ours: confirm with
 * the client.
 */
export const pbtaasRoles = [
  {
    id: 'owner',
    name: 'Business owner',
    problems: ['Everything depends on me', 'No clear picture of the business'],
    uses: ['Defined decision-making authority across levels', 'Consolidated dashboards and structured MIS'],
    measures: ['Owner-level escalations', 'Revenue', 'Gross profit'],
  },
  {
    id: 'heads',
    name: 'Department heads',
    problems: ['Cannot run the department independently', 'Reactive management'],
    uses: ['Defined roles, ownership and targets', 'Regular performance reviews and corrective actions'],
    measures: ['HOD ownership', 'Decision turnaround', 'Target achievement'],
  },
  {
    id: 'team',
    name: 'Team members',
    problems: ['Unclear responsibilities', 'Work depends on individuals'],
    uses: ['Accountable teams and tracked task closure', 'Documented SOPs and process ownership'],
    measures: ['Task completion', 'Overdue tasks', 'SOP adherence'],
  },
  {
    id: 'hr',
    name: 'HR and people leads',
    problems: ['Leadership is not growing as fast as the business', 'Manpower is under-used'],
    uses: ['Track training, capability and retention', 'Measure productivity and manpower utilisation'],
    measures: ['Training completion', 'Employee retention', 'Manpower utilisation'],
  },
];

export type PlanId = 'trial' | 'basic' | 'pro' | 'advanced' | 'session';

/**
 * The client has not supplied prices, trial length or plan contents yet.
 * Set prices in lib/payments/catalog.ts (that also switches on the Buy button)
 * and add `features` here.
 */
export type Plan = { id: PlanId; name: string; price: string; note: string; features: string[] };

export const pbtaasPlans: Plan[] = [
  { id: 'trial', name: 'Free trial', price: 'Free', note: 'Try TeamXpert in your business before choosing a plan.', features: [] },
  { id: 'basic', name: 'Basic', price: 'On request', note: 'Ask us what Basic covers for your team.', features: [] },
  { id: 'pro', name: 'Pro', price: 'On request', note: 'Ask us what Pro covers for your team.', features: [] },
  { id: 'advanced', name: 'Advanced', price: 'On request', note: 'Ask us what Advanced covers for your team.', features: [] },
];
