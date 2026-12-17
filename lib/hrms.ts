/**
 * Content for /solutions/hrms (HROrbit).
 * Copy comes from the client's HROrbit landing page document; how it is grouped
 * into the page's tabs and tiles is ours.
 */
import type { Plan } from './pbtaas';

export const hrmsPath = '/solutions/hrms';
export const hrmsName = 'HROrbit';
export const hrmsFullName = 'Advanced HRMS';
/** Lead key, matches lib/lead-filter SOLUTIONS. Not a display name. */
export const hrmsLeadProduct = 'AHRMS';

/** `id` picks the sample screen in GainViews. */
export const hrmsGains = [
  {
    id: 'visibility',
    name: 'Records and Joining',
    short: 'Records',
    points: [
      'Every document collected, verified and stored in one place from day one.',
      '100% of employee files complete.',
      'Audits, disputes and due diligence stop being stressful.',
    ],
  },
  {
    id: 'control',
    name: 'Confirmations and Performance',
    short: 'Performance',
    points: [
      'Every probation decided on schedule.',
      'Every role reviewed against its goals.',
      'Increments and promotions are based on facts.',
    ],
  },
  {
    id: 'operations',
    name: 'Growth and Handover',
    short: 'Growth',
    points: [
      'Promotions, transfers and role changes are documented with a clear trail.',
      'Knowledge stays when people leave.',
      'Customers and projects don’t suffer when someone exits.',
    ],
  },
];

/** The sheet has no plans or prices; the tiers mirror the other products until the client confirms. */
export const hrmsPlans: Plan[] = [
  { id: 'trial', name: 'Free trial', price: 'Free', note: 'Try HROrbit with your own team before choosing a plan.', features: [] },
  { id: 'basic', name: 'Basic', price: 'On request', note: 'Ask us what Basic covers for your team.', features: [] },
  { id: 'pro', name: 'Pro', price: 'On request', note: 'Ask us what Pro covers for your team.', features: [] },
  { id: 'advanced', name: 'Advanced', price: 'On request', note: 'Ask us what Advanced covers for your team.', features: [] },
];

/** The nine tiles on the measures board, three per group, in the order of the drawings in Measures.tsx. */
export const hrmsMeasures = [
  {
    label: 'Records',
    items: [
      { title: 'Joining and documentation', text: 'Every document collected, verified and stored in one place from day one. No missing files when an audit or a dispute comes.' },
      { title: 'One screen for the owner', text: 'Headcount, pending confirmations, review status and open handovers, across every department and location.' },
      { title: 'Employee records', text: 'Complete, verified documentation for every employee.' },
    ],
  },
  {
    label: 'Performance',
    items: [
      { title: 'Probation and confirmation', text: 'The system flags each probation end date, asks the manager for a review, and records the confirmation decision on time.' },
      { title: 'Performance', text: 'Each role has clear goals. Reviews happen on schedule, and results are recorded, not remembered.' },
      { title: 'Nothing depends on memory', text: 'The system reminds each manager when a confirmation, review or handover is due.' },
    ],
  },
  {
    label: 'Growth',
    items: [
      { title: 'Handover and exit', text: 'When someone moves or leaves, a structured handover makes sure their work, files and knowledge stay with the company.' },
      { title: 'Growth and movement', text: 'Promotions, transfers and role changes are documented with a clear trail.' },
      { title: 'Built for 5,000 people', text: 'The same system from your 50th employee to your 5,000th. No migrations. No starting over.' },
    ],
  },
];

/** The three columns of the client's "Built for scale" table. `id` picks the sample figures in Roles.tsx. */
export const hrmsRoles = [
  {
    id: 'owner',
    name: '50 people',
    lead: 'Clean records and timely confirmations',
    does: 'Sets the right habits from the start',
    feels: 'Organised',
  },
  {
    id: 'hr',
    name: '500 people',
    lead: 'Consistent processes across departments and managers',
    does: 'Applies the same process to every manager',
    feels: 'In control',
  },
  {
    id: 'heads',
    name: '5,000 people',
    lead: 'Full visibility across locations, levels and teams',
    does: 'Gives one view of every employee’s journey',
    feels: 'Like a corporate',
  },
];

/* ---- /solutions/hrms page copy, from the client's landing page document ---- */

export const hrmsHero = {
  eyebrow: 'For businesses growing from 50 to 500 to 5,000 people',
  proof: ['Built to manage up to 5,000 people', '5 stages of the employee journey, fully managed'],
  sub: 'Attendance and payroll keep your company running. HROrbit helps it grow, with the right documentation, confirmations, performance reviews and handovers for every employee at every stage. Whether you have 50 people or 5,000, everyone is managed right.',
};

export const hrmsSlipping = {
  title: 'Your Business Will Grow. Will Your People Management Grow With It?',
  opening: 'At 50 people, you know everyone. At 500, you know the managers. At 5,000, you know the numbers, if you have a system that gives them to you.',
  body: 'Growth is exciting. But every new hire adds a file to maintain, a probation to confirm, a performance to review, and one day a handover to manage. Multiply that by hundreds, and small gaps become big risks.',
  quote: 'Log badh rahe hain. Par system wahi purana hai.',
  listTitle: 'What starts slipping as you grow',
  items: [
    'Employee documents are incomplete or scattered across folders',
    'Probation periods end, but confirmations happen late or never',
    'Performance reviews depend on which manager remembers',
    'When someone leaves, their work and knowledge leave with them',
    'You can’t see, in one place, how your people are doing',
  ],
  turn: 'None of this is anyone’s fault. It’s what happens when a growing company outgrows its foundation.',
  bridge: 'Your foundation is still valuable. It just needs a next level.',
};

/** `tick` renders a check mark; `text` follows it (or stands alone when tick is false). */
type CompareCell = { tick: boolean; text?: string };

export const hrmsCompare = {
  title: 'HRMS Keeps Records. Advanced HRMS Builds Accountability Across 5,000 People.',
  intro: 'Every company needs a strong foundation. Growing companies need what comes after it.',
  head: { row: 'What your people system does', standard: 'Standard HRMS', standardNote: 'the foundation', orbit: hrmsName, orbitNote: 'the next level' },
  rows: [
    { label: 'Attendance and leave', standard: { tick: true }, orbit: { tick: true } },
    { label: 'Payroll', standard: { tick: true }, orbit: { tick: true } },
    { label: 'Employee records', standard: { tick: true }, orbit: { tick: true, text: 'With complete, verified documentation for every employee' } },
    { label: 'Probation and confirmation', standard: { tick: false, text: 'Often tracked manually' }, orbit: { tick: true, text: 'Triggered on time, with manager sign-off' } },
    { label: 'Performance management', standard: { tick: false, text: 'Often a yearly form' }, orbit: { tick: true, text: 'Ongoing reviews linked to each role’s goals' } },
    { label: 'Handovers and exits', standard: { tick: false, text: 'Often informal' }, orbit: { tick: true, text: 'Structured handovers, so knowledge stays' } },
    { label: 'Built to scale to 5,000 people', standard: { tick: false, text: 'Varies' }, orbit: { tick: true, text: 'Designed for it' } },
  ] as { label: string; standard: CompareCell; orbit: CompareCell }[],
  pull: 'Keep what works. Add what growth demands.',
};

export const hrmsJourney = {
  title: 'From Joining to Handover, Every Employee Managed Right, Even at 5,000 People.',
  intro: 'Every employee goes through the same journey. HROrbit makes sure each stage is done right, for every person, every time.',
  stages: ['Joining and documentation', 'Probation and confirmation', 'Performance', 'Growth and movement', 'Culture and Accountability pillar', 'Handover and exit'],
  pull: 'Six stages. Every employee. No gaps.',
  bridge: 'And it works the same at 50 people as it does at 5,000.',
};

export const hrmsScale = {
  title: 'Built for the Company You’re Becoming: 5,000 People, Fully Managed.',
  intro: 'You shouldn’t have to change your people system every time your company grows. Start with the one that’s already built for where you’re going.',
};

export const hrmsOutcomes = {
  title: 'What You See When Every Employee Is Managed Right.',
  cards: [
    { name: 'Complete records', outcome: '100% of employee files complete', change: 'Audits, disputes and due diligence stop being stressful' },
    { name: 'On-time confirmations', outcome: 'Every probation decided on schedule', change: 'Good people feel valued; weak fits are caught early' },
    { name: 'Clear performance', outcome: 'Every role reviewed against its goals', change: 'Increments and promotions are based on facts' },
    { name: 'Safe handovers', outcome: 'Knowledge stays when people leave', change: 'Customers and projects don’t suffer when someone exits' },
  ],
  dashboard: 'One screen for the owner showing headcount, pending confirmations, review status and open handovers, across every department and location.',
  pull: 'You stop asking “what’s happening with our people?” The dashboard already tells you.',
  cta: `See ${hrmsName} in Action`,
};

export const hrmsFaqs = {
  title: 'Questions Growing Companies Ask.',
  items: [
    { q: 'We already have an HRMS. Do we replace it?', a: 'Either way, your existing data moves with you.' },
    { q: 'We’re only 100 people. Is this too early?', a: 'It’s the best time. Good habits set at 100 people carry you to 5,000 without starting over.' },
    { q: 'Will managers actually use it?', a: 'The system reminds each manager when a confirmation, review or handover is due, so nothing depends on memory.' },
    { q: 'How long does setup take?', a: 'Setup is done with you, including moving your current employee data and training your HR team.' },
    { q: 'What does it cost?', a: 'See pricing for your team size in the demo.' },
  ],
  bridge: 'The best way to see it is with your own team structure.',
};
