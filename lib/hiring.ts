/**
 * Content for /solutions/hiring-intelligence (E-Recruiter).
 * Wording comes from the client's E-Recruiter spreadsheet, lightly shortened.
 */
import type { Plan } from './pbtaas';

export const hiringPath = '/solutions/hiring-intelligence';

export const hiringBenefits = [
  { id: 'attract', title: 'Attract & engage', body: 'Communicate your employee value proposition and track candidate response.' },
  { id: 'assess', title: 'Assess & compare', body: 'Evaluate candidates against role-specific skills, competencies, values and interview evidence.' },
  { id: 'decide', title: 'Decide with confidence', body: 'View candidate insights and PRO-fit recommendations in one place, while your team retains the final hiring decision.' },
  { id: 'clarity', title: 'Bring role clarity', body: 'Structured interviews and candidate intelligence together in one connected hiring journey.' },
];

export const hiringStages = [
  {
    id: 'attract',
    name: 'Employer brand & candidate attraction',
    benefit: 'Attract the right talent',
    message: 'Build a workplace candidates want to choose, and measure how your hiring message converts into enquiries and applications.',
    deliverables: ['Candidate expectation checklist', 'Employer manifesto page', 'Candidate-profile desire library', 'Recruitment campaign formats', 'Recruiter pitch and follow-up kit'],
    measures: ['Manifesto completion', 'Active campaigns', 'Candidate enquiries', 'Channel-wise responses', 'Application conversion (where tracked)'],
  },
  {
    id: 'define',
    name: 'Role clarity & right-fit definition',
    benefit: 'Define the right fit',
    message: 'Define success for every role before you shortlist a candidate.',
    deliverables: ['Role Success Profile', 'Competency and core-values framework', 'Role and grade-based assessment criteria', 'Configurable weightages'],
    measures: ['Role Success Profile coverage', 'Competency framework coverage', 'Vacancies with approved criteria'],
  },
  {
    id: 'screen',
    name: 'Intelligent screening & assessment',
    benefit: 'Smarter shortlisting',
    message: 'Move beyond CV screening to a more informed, evidence-based shortlist.',
    deliverables: ['Resume-to-role match', 'Candidate assessment summary', 'PRO-fit score inputs', 'Risk flags with reasons and audit trail'],
    measures: ['Applications screened', 'Shortlist rate', 'Resume-to-role match score', 'Assessment completion', 'Screening turnaround time'],
  },
  {
    id: 'interview',
    name: 'Structured AI interview & evaluation',
    benefit: 'Consistent evaluation',
    message: 'Ask better role-specific questions. Compare candidates against consistent evaluation criteria.',
    deliverables: ['Role-specific question set', 'Structured interview scorecard', 'AI interview report', 'Competency, behavioural and communication insights', 'Flags for recruiter validation'],
    measures: ['Interview completion', 'Scorecard completion', 'Competency-wise scores', 'Sessions needing human review'],
  },
  {
    id: 'decide',
    name: 'Candidate intelligence & hiring decisions',
    benefit: 'Confident hiring decisions',
    message: 'Bring every candidate signal into one view. Make better-informed hiring decisions.',
    deliverables: ['Unified candidate profile', 'PRO-fit score with evidence', 'Candidate comparison view', 'Strong Fit, Fit, Needs Further Review or Not Recommended', 'Recruiter decision record'],
    measures: ['PRO-fit score', 'Stage ageing', 'Interview-to-offer ratio', 'Offer acceptance', 'Time-to-fill'],
  },
];

export const hiringDashboard = [
  { area: 'Attraction', sees: 'Candidate response to your employer message and recruitment campaigns.', measures: ['Manifesto completion %', 'Campaign count', 'Candidate enquiries', 'Channel-wise responses', 'Application conversion %'], visibility: 'Which messages and channels are attracting candidate interest.' },
  { area: 'Role readiness', sees: 'Whether each vacancy has clear role requirements and approved success criteria.', measures: ['Open vacancies', 'Vacancy ageing', 'Success profile coverage %', 'Approved framework %', 'Recruitment TAT'], visibility: 'Where hiring is delayed and whether the role is clearly defined.' },
  { area: 'Screening', sees: 'Candidate flow and quality signals at screening and assessment stages.', measures: ['Applications received', 'Applications screened', 'Role-match score', 'Shortlist rate', 'Assessment completion %', 'Risk flags'], visibility: 'How candidates compare against role-specific requirements.' },
  { area: 'Interviews', sees: 'Interview progress and consistency of evaluation.', measures: ['Scheduled and completed', 'Scorecard completion %', 'Competency-wise scores', 'Pending feedback', 'Human review flags'], visibility: 'Whether candidates are being evaluated against structured criteria.' },
  { area: 'Selection', sees: 'Movement from shortlist to interview, offer and joining.', measures: ['Shortlist-to-interview %', 'Interview-to-offer %', 'Offer acceptance %', 'Offer-to-joining %', 'Time-to-fill'], visibility: 'Where candidates drop out and how efficiently vacancies close.' },
  { area: 'Governance', sees: 'Evidence and accountability behind final hiring recommendations.', measures: ['PRO-fit score', 'Recommendation category', 'Risk-flag review status', 'Human overrides', 'Record completeness'], visibility: 'Why a candidate was recommended or sent for further review.' },
];

export const hiringShifts = [
  { id: 'brand', topic: 'Employer brand', before: 'Employer branding is limited to vacancy announcements.', after: 'Candidate-focused employer messaging, manifesto and trackable recruitment campaigns.' },
  { id: 'role', topic: 'Role clarity', before: 'Job descriptions do not always define success in the role.', after: 'Role Success Profile and role-specific competencies define what to evaluate.' },
  { id: 'screening', topic: 'CV screening', before: 'Recruiters manually scan large volumes of CVs.', after: 'AI-supported resume-to-role matching helps prioritise relevant profiles.' },
  { id: 'interviews', topic: 'Interviews', before: 'Different interviewers use different questions and judgement.', after: 'Role-specific questions, structured scorecards and comparable evaluation criteria.' },
  { id: 'profile', topic: 'Candidate view', before: 'Candidate information is spread across CVs, assessments and interview notes.', after: 'One Candidate Intelligence View brings multiple assessment signals together.' },
  { id: 'record', topic: 'Decision record', before: 'Final selection reasons are difficult to compare or trace.', after: 'Evidence-backed PRO-fit recommendation, reviewable risk indicators and recorded human decision.' },
];

/** The spreadsheet has no plans or prices; the tiers mirror the other products. */
export const hiringPlans: Plan[] = [
  { id: 'trial', name: 'Free trial', price: 'Free', note: 'Try E-Recruiter on your own openings before choosing a plan.', features: [] },
  { id: 'basic', name: 'Basic', price: 'On request', note: 'Ask us what Basic covers for your team.', features: [] },
  { id: 'pro', name: 'Pro', price: 'On request', note: 'Ask us what Pro covers for your team.', features: [] },
  { id: 'advanced', name: 'Advanced', price: 'On request', note: 'Ask us what Advanced covers for your team.', features: [] },
];
