/**
 * Content for /solutions/hrms (AHRMS).
 * The three gains and their nine points come word for word from the client's
 * HRMS sheet ("What Your Business Gains with Sparsh Magic HRMS").
 */
import type { Plan } from './pbtaas';

export const hrmsPath = '/solutions/hrms';
export const hrmsName = 'AHRMS';
export const hrmsFullName = 'Advance Human Resource Management System';

export const hrmsHeadline = 'Move from manual HR management to measurable workforce control.';

export const hrmsGains = [
  {
    id: 'visibility',
    name: 'Complete Workforce Visibility & Control',
    short: 'Visibility',
    points: [
      '100% employee data visibility through a centralised system.',
      'Real-time headcount, joiner and exit tracking.',
      'Attendance, absenteeism and leave status monitoring.',
    ],
  },
  {
    id: 'operations',
    name: 'Faster & More Efficient HR Operations',
    short: 'Operations',
    points: [
      'Recruitment TAT and vacancy ageing tracking.',
      'Payroll processing, salary cost and variance monitoring.',
      'Reduction in manual follow-ups through automated reminders and workflows.',
    ],
  },
  {
    id: 'control',
    name: 'Measurable Management Control',
    short: 'Control',
    points: [
      'Probation and performance review completion tracking.',
      'Pending approvals and turnaround time monitoring.',
      'Employee attrition, movement and HR process status reporting.',
    ],
  },
];

/** The sheet has no plans or prices; the tiers mirror the other products until the client confirms. */
export const hrmsPlans: Plan[] = [
  { id: 'trial', name: 'Free trial', price: 'Free', note: 'Try AHRMS with your own team before choosing a plan.', features: [] },
  { id: 'basic', name: 'Basic', price: 'On request', note: 'Ask us what Basic covers for your team.', features: [] },
  { id: 'pro', name: 'Pro', price: 'On request', note: 'Ask us what Pro covers for your team.', features: [] },
  { id: 'advanced', name: 'Advanced', price: 'On request', note: 'Ask us what Advanced covers for your team.', features: [] },
];

/** Short headings for the nine points, written by us to scan faster; the sentences themselves are the client's. */
export const hrmsMeasureTitles = [
  'Centralised people data',
  'Headcount, joiners and exits',
  'Attendance and leave',
  'Hiring turnaround',
  'Payroll and salary cost',
  'Automated follow-ups',
  'Review completion',
  'Approvals and turnaround',
  'Attrition and HR status',
];

/**
 * Who uses it. The sheet does not split the product by role, so this grouping of its
 * points is ours: confirm with the client.
 */
export const hrmsRoles = [
  {
    id: 'owner',
    name: 'Business owner',
    lead: 'See the people side of the business without chasing reports.',
    points: [hrmsGains[0].points[1], hrmsGains[1].points[1], hrmsGains[2].points[2]],
  },
  {
    id: 'hr',
    name: 'HR team',
    lead: 'Run daily HR work from one system instead of several files.',
    points: [hrmsGains[0].points[0], hrmsGains[1].points[0], hrmsGains[1].points[2]],
  },
  {
    id: 'heads',
    name: 'Department heads',
    lead: 'Know who is in, who is waiting on you and which reviews are due.',
    points: [hrmsGains[0].points[2], hrmsGains[2].points[1], hrmsGains[2].points[0]],
  },
];
