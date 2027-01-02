/**
 * Content for /solutions/virtual-chro.
 * vchroPillars feeds the illustrative hero board; page copy comes from the client's CHROxpert document.
 */
import type { Plan } from './pbtaas';

/** Colour theme: 'berry' | 'candy' | 'pine' | 'harbor' (see styles/pbtaas.css). */
export const vchroTheme = 'mark';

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

/** SME to MNC before/after rows, in the order of the icons in Shifts.tsx. */
export const vchroShifts = [
  { today: 'HR decisions wait for the owner', after: 'HR runs on a monthly system' },
  { today: 'Hiring when someone leaves', after: 'Manpower planned ahead' },
  { today: 'Increments based on gut feel', after: 'Reviews based on clear KRAs' },
  { today: 'Compliance by memory', after: 'Compliance by auto-trigger' },
  { today: 'No idea of team productivity', after: 'One dashboard, every month' },
  { today: 'Looks like an SME to talent', after: 'Looks like a corporate to talent' },
];

/**
 * The spreadsheet has no plans, prices or trial terms. The four tiers mirror
 * PBTaaS until the client confirms. Prices go in lib/payments/catalog.ts.
 */
export const vchroPlans: Plan[] = [
  { id: 'trial', name: 'Free trial', price: 'Free', note: 'Try vCHROXpert in your business before choosing a plan.', features: [] },
  { id: 'basic', name: 'Basic', price: 'On request', note: 'Ask us what Basic covers for your team.', features: [] },
  { id: 'pro', name: 'Pro', price: 'On request', note: 'Ask us what Pro covers for your team.', features: [] },
  { id: 'advanced', name: 'Advanced', price: 'On request', note: 'Ask us what Advanced covers for your team.', features: [] },
];

/* ------------------------------------------------------------------------
 * CHROxpert page copy, from the client document "Sparsh Virtual CHRO Landing Page Structure".
 * ------------------------------------------------------------------------ */

export const vchroName = "vCHROXpert";

/** Lead key, matches lib/lead-filter SOLUTIONS. The display name is vchroName. */
export const vchroLeadProduct = "Virtual CHRO";

export const cxProblems = [
  "Hiring happens in a hurry, when someone has already left",
  "No clear JDs, KRAs or appraisal system, so increments feel like guesswork",
  "Good people leave and you find out on the last day",
  "Compliance and manpower regulations depend on someone’s memory",
  "You have no idea which team is productive and which is just present",
];

export const cxChoices = {
  columns: [
    { n: "Choice 1", name: "Hire a senior HR head" },
    { n: "Choice 2", name: "Stay with an HR executive only" },
    { n: "Choice 3", name: "HR executive + vCHROXpert" },
  ],
  rows: [
    { label: "Yearly cost", cells: ["₹30 lakh to ₹73 lakh+", "₹2.5 lakh to ₹4.5 lakh", "HR executive + vCHROXpert fee"] },
    // Choice 3 cell is blank in the client doc; wording from the solution section. Confirm with the client.
    { label: "HR systems", cells: ["Yes, if you find the right person", "No", "Built into the system"] },
    { label: "Compliance", cells: ["Managed", "Depends on memory", "Auto-triggered reminders and checks"] },
    { label: "Productivity tracking", cells: ["Yes", "No", "Yes"] },
    { label: "Risk if the person leaves", cells: ["Systems leave with them", "Nothing to lose, nothing built", "System stays in the company"] },
  ],
};

/** The client's six cards. `view` picks the illustration from PillarViews; the dashboard reuses the chart scene. */
export const vchroCards = [
  { id: "manpower", view: "cost-control", benefit: "Manpower", name: "Manpower planning", handles: "How many people each department needs, and when to hire", gets: "No panic hiring, no extra headcount", chips: ["People per department", "When to hire"] },
  { id: "hiring", view: "readiness", benefit: "Hiring", name: "Hiring and onboarding", handles: "JDs, KRAs, interview process, joining and induction", gets: "The right person, productive from week one", chips: ["JDs", "KRAs", "Interview process", "Joining", "Induction"] },
  { id: "compliance", view: "reliability", benefit: "Compliance", name: "Compliance and manpower regulations", handles: "Statutory deadlines, policies, records", gets: "No missed filings, no surprise notices", chips: ["Statutory deadlines", "Policies", "Records"] },
  { id: "performance", view: "ownership", benefit: "Performance", name: "Performance and productivity", handles: "Goals, reviews and productivity tracking per role", gets: "You know who delivers and who only attends", chips: ["Goals", "Reviews", "Productivity tracking"] },
  { id: "retention", view: "engagement", benefit: "Retention", name: "Engagement and retention", handles: "Early warning on unhappy or at-risk employees", gets: "Good people stay longer", chips: ["Unhappy employees", "At-risk employees"] },
  { id: "dashboard", view: "cost-control", benefit: "Dashboard", name: "HR dashboard", handles: "One view of headcount, cost, attrition and productivity", gets: "MNC-style HR reporting every month", chips: ["Headcount", "Cost", "Attrition", "Productivity"] },
];

export const cxSteps = [
  { name: "Set up", text: "We load your company’s structure, roles, policies and compliance needs into vCHROXpert." },
  { name: "Train", text: "Your HR executive is trained to run the system: what to do, when, and how to report it." },
  { name: "Auto-trigger", text: "The system raises every HR task on time: hiring needs, reviews, compliance dates, retention alerts. Your executive acts; nothing waits on memory." },
  { name: "Review", text: "Every month you see one HR dashboard: headcount, cost, attrition and productivity. Decisions take minutes, not meetings." },
];

export const cxWhyJunior = [
  { lead: "The thinking is in the system", text: "your executive follows clear triggers, not guesswork" },
  { lead: "Nothing depends on memory", text: "every task arrives on time, every time" },
  { lead: "Your HR stays if your executive leaves", text: "the system, data and process belong to the company" },
];

export const cxProfit = [
  { number: "₹30 lakh", line: "Saved every year on a senior HR salary" },
  { number: "₹1.5 crore", line: "Saved over 5 years" },
  { number: "₹3 crore", line: "Extra sales you would need at a 10% margin to earn the same ₹30 lakh profit" },
];

export const cxIndustries = ["Manufacturing", "Retail", "Distribution", "Services", "Education", "Healthcare", "Hospitality"];

export const cxFaqs = [
  { q: "Can a junior HR executive really do a CHRO’s job?", a: "The judgement is built into the system. Your executive follows clear triggers and steps, so the outcome matches what a senior HR head would set up." },
  { q: "Is this just HR software?", a: "No. Software stores data. vCHROXpert tells your team what to do, when, and checks that it was done, with training and support." },
  { q: "What if my HR executive leaves?", a: "The system, data and processes stay with the company. A new executive is trained on the same system." },
  { q: "Is my company too small for this?", a: "It is built for SMEs that can’t justify a ₹30 lakh HR salary but need corporate-grade HR to grow." },
  { q: "How soon does it start working?", a: "Setup and training come first. Auto-triggers start once your HR executive is trained." },
  { q: "What does it cost?", a: "A fraction of one senior HR salary. See your exact numbers in the savings plan." },
];
