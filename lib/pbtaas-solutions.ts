/**
 * SERVER ONLY. Import this from API routes, never from a component: anything imported by the
 * browser can be read without submitting contact details.
 *
 * Impact and modules are from the Solution tab of the client's sheet.
 */

export type Solution = { n: number; impact: string; modules: string[]; video: string | null };

/**
 * Walkthrough recordings of the PBTaaS panel, keyed by problem number (1 to 34).
 * Add each one as the client delivers it: a file in /public (for example
 * '/videos/pbtaas/01.mp4') or a YouTube link. Problems without an entry show "coming soon".
 */
const videos: Record<number, string> = {};

const rows: [number, string, string[]][] = [
  [1, "Work is missed or duplicated; decisions and delivery are delayed.", ["Organisation hierarchy and levels", "ORM (5 Pillars)", "Core DRM–ORM Linkage", "DRM across 8 functions + analysis"]],
  [2, "The owner remains involved in routine matters; departments lack direction.", ["Organisation hierarchy and levels", "Decision Rights", "Escalation Matrix", "Leadership"]],
  [3, "Deadlines slip, issues remain unresolved and results suffer.", ["ORM (5 Pillars)", "DRM across 8 functions + analysis", "WRM & MMR", "Ownership", "Performance Management"]],
  [4, "Repeated follow-up is needed; execution slows.", ["Decision Rights", "Escalation Matrix", "WRM & MMR", "Ownership"]],
  [5, "The business cannot operate independently and growth is limited by owner bandwidth.", ["Organisation hierarchy and levels", "Decision Rights", "Escalation Matrix", "Leadership"]],
  [6, "Employees do not know their contribution; targets are missed.", ["ORM (5 Pillars)", "Core DRM–ORM Linkage", "DRM across 8 functions + analysis"]],
  [7, "Performance gaps are found late and reviews do not improve results.", ["ORM (5 Pillars)", "WRM & MMR", "Review Calendar", "Leadership"]],
  [8, "Issues repeat and management has limited control.", ["Audit Calendar & PCBA", "WRM & MMR", "Review Calendar", "Ownership"]],
  [9, "Delays, blame-shifting, rework and customer dissatisfaction increase.", ["Escalation Matrix", "Core DRM–ORM Linkage", "DRM across 8 functions + analysis"]],
  [10, "Misunderstandings, errors and slow decisions occur.", ["Decision Rights", "Escalation Matrix", "HR Workspace & Administration", "Grievance Management"]],
  [11, "Collaboration reduces and work gets delayed.", ["Culture", "Grievance Management", "Employee Engagement", "TEI"]],
  [12, "Trust, morale, engagement and retention decline.", ["Culture", "Grievance Management", "Employee Engagement", "TEI"]],
  [13, "Productivity and retention reduce.", ["Culture", "Employee Engagement", "TEI", "Leadership"]],
  [14, "Dissatisfaction, grievances and attrition increase.", ["Payroll", "Manpower Compensation Benchmarking", "Manpower Cost Optimisation"]],
  [15, "Absenteeism, disputes and productivity loss may increase.", ["HR Policy Audit", "HR Workspace & Administration", "Time & Leave Management"]],
  [16, "Disputes, compliance exposure and loss of trust.", ["SOP + Process Score", "Audit Calendar & PCBA", "HR Policy Audit"]],
  [17, "Concerns escalate and workplace trust declines.", ["HR Workspace & Administration", "Grievance Management", "Employee Engagement"]],
  [18, "Vacancies remain open and existing teams become overloaded.", ["DRM across 8 functions + analysis", "HR Workspace & Administration", "Talent Intelligence & Organisational Effectiveness"]],
  [19, "Early exits, low performance and repeat hiring costs increase.", ["DRM across 8 functions + analysis", "Talent Intelligence & Organisational Effectiveness"]],
  [20, "New employees take longer to contribute; colleagues carry extra work.", ["Employee", "Manager Self-Service", "Employee Lifecycle", "Onboarding & Exit"]],
  [21, "Errors, poor quality and dependency on a few experts increase.", ["Talent Intelligence & Organisational Effectiveness", "TNI & Training", "Leadership"]],
  [22, "Teams remain dependent and performance issues persist.", ["Decision Rights", "Escalation Matrix", "Culture", "Leadership"]],
  [23, "High performers are not recognised and underperformance is not addressed.", ["ORM (5 Pillars)", "WRM & MMR", "Individual Growth Review Matrix", "Performance Management"]],
  [24, "Good employees leave and capability is lost.", ["Individual Growth Review Matrix", "Talent Intelligence & Organisational Effectiveness", "TNI & Training"]],
  [25, "Knowledge, customer relationships and continuity are affected.", ["Employee Lifecycle", "Onboarding & Exit", "Employee Engagement", "TEI", "Talent Intelligence & Organisational Effectiveness"]],
  [26, "Rework, delays, quality variation and cost overruns reduce margins.", ["DRM across 8 functions + analysis", "SOP + Process Score", "Audit Calendar & PCBA"]],
  [27, "Commitments are missed and execution visibility is poor.", ["WRM & MMR", "Review Calendar", "Ownership", "HR Dashboard & Reports"]],
  [28, "Decisions rely on incomplete information and systems lose credibility.", ["DRM across 8 functions + analysis", "Department Records", "HR Dashboard & Reports"]],
  [29, "Tools are underused and manual work continues.", ["HR Workspace & Administration", "Time & Leave Management", "Employee", "Manager Self-Service", "Payroll"]],
  [30, "Service levels and routine productivity fall.", ["WRM & MMR", "Review Calendar", "Employee", "Manager Self-Service", "Leadership"]],
  [31, "Revenue is unpredictable and difficult to scale.", ["Core DRM–ORM Linkage", "DRM across 8 functions + analysis", "Profit Building Activities"]],
  [32, "Complaints, delays and loss of repeat business increase.", ["DRM across 8 functions + analysis", "CSI Baseline", "Grievance Management", "Employee Engagement"]],
  [33, "Burnout, delays and unnecessary manpower costs occur.", ["DRM across 8 functions + analysis", "Manpower Cost Optimisation", "Workforce Investment & Resource Allocation"]],
  [34, "Expansion becomes difficult and operational risk increases.", ["Organisation hierarchy and levels", "Profit Building Activities", "Talent Intelligence & Organisational Effectiveness", "TNI & Training"]],
];

export const solutions: Solution[] = rows.map(([n, impact, modules]) => ({ n, impact, modules, video: videos[n] ?? null }));
