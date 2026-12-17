/**
 * The 12 buying triggers for the HROrbit finder, from the client's sheet
 * (Sparsh_Magic_HRMS_Why). `ask`, `get` and `modules` are the client's words.
 * `title` is our own short label for the list: to be confirmed with the client.
 */
export type HrmsTrigger = {
  n: number;
  title: { en: string; hi: string };
  ask: { en: string; hi: string };
  get: { en: string; hi: string };
  modules: string[];
};

export const hrmsTriggers: HrmsTrigger[] = [
  {
    n: 1,
    title: { en: 'Headcount and employee cost', hi: 'Headcount aur employee cost' },
    ask: {
      en: 'My employee cost is rising, but I don\'t know my actual headcount and cost against what was sanctioned. The numbers sit in different registers and Excel sheets.',
      hi: 'Meri employee cost badh rahi hai, lekin sanctioned ke against actual headcount aur cost kitni hai, yeh mujhe pata nahi. Saare numbers alag-alag registers aur Excel sheets mein pade hain.',
    },
    get: {
      en: 'Live tracking of sanctioned vs actual headcount, open vacancies and total employee cost by department and location.',
      hi: 'Sanctioned vs actual headcount, vacancies aur department/location-wise employee cost ki live tracking ek system mein ho.',
    },
    modules: ['Manpower Requisition', 'Organisation Structure', 'Employee Master', 'Payroll & Compensation', 'MIS & Dashboards'],
  },
  {
    n: 2,
    title: { en: 'Payroll errors', hi: 'Payroll errors' },
    ask: {
      en: 'Salary processing takes days of manual calculation, and we still have repeated payroll errors and salary discrepancies.',
      hi: 'Salary processing mein manual calculation ke kaaran kai din lagte hain, aur phir bhi baar-baar payroll errors aur salary discrepancies aati hain.',
    },
    get: {
      en: 'Accurate, faster salary processing with attendance linked automatically, fewer errors and proper payroll approval.',
      hi: 'Attendance automatically payroll se linked ho, salary jaldi aur accurate bane, errors kam hon aur payroll approval ka proper control rahe.',
    },
    modules: ['Payroll Management', 'Salary Structure', 'Attendance Integration', 'Payroll Approval'],
  },
  {
    n: 3,
    title: { en: 'Requests and complaints', hi: 'Requests aur complaints' },
    ask: {
      en: 'Employee requests and complaints are raised verbally or on WhatsApp, get lost, and nobody tracks whether they were resolved.',
      hi: 'Employees ki requests aur complaints verbally ya WhatsApp par aati hain, beech mein kho jaati hain, aur koi track nahi karta ki resolve hui ya nahi.',
    },
    get: {
      en: 'Every employee request and grievance logged, assigned, escalated and tracked to closure within defined timelines.',
      hi: 'Har employee request aur grievance system mein log ho, sahi vyakti ko assign ho, time par escalate ho aur closure tak track ho.',
    },
    modules: ['Grievance Management', 'Employee Self-Service', 'Notifications & Escalations', 'MIS & Dashboards'],
  },
  {
    n: 4,
    title: { en: 'Why people leave', hi: 'Log kyun ja rahe hain' },
    ask: {
      en: 'Employees are leaving, but I have no proper record of who left, why they left, or which departments are losing people.',
      hi: 'Employees company chhod rahe hain, lekin kaun gaya, kyun gaya aur kis department se zyada log ja rahe hain, iska koi proper record nahi hai.',
    },
    get: {
      en: 'Structured exit process with recorded reasons, and attrition trends visible by department, manager and tenure.',
      hi: 'Exit process system mein ho, exit reasons record hon, aur department, manager aur tenure-wise attrition trends clearly dikhen.',
    },
    modules: ['Exit Management', 'Employee 360°', 'Full & Final Settlement', 'MIS & Dashboards'],
  },
  {
    n: 5,
    title: { en: 'KPIs and appraisals', hi: 'KPIs aur appraisals' },
    ask: {
      en: 'Employee KPIs, monthly reviews and appraisals are done on paper or Excel, so they are delayed, inconsistent or skipped.',
      hi: 'Employees ke KPIs, monthly reviews aur appraisals paper ya Excel par hote hain, isliye woh late hote hain, consistent nahi hote ya skip ho jaate hain.',
    },
    get: {
      en: 'KPIs assigned to every employee, monthly reviews and appraisals recorded in one system, with complete performance history.',
      hi: 'Har employee ke KPIs system mein set hon, monthly reviews aur appraisals record hon, aur poori performance history ek jagah mile.',
    },
    modules: ['KPI/KPP Management', 'Monthly Performance Review', 'Appraisal', 'PIP', 'Training & Development'],
  },
  {
    n: 6,
    title: { en: 'HR that scales to every location', hi: 'Har location par ek jaisa HR' },
    ask: {
      en: 'Our HR work runs on registers, Excel and WhatsApp. This will not work when we add more employees, branches or locations.',
      hi: 'Hamara HR ka kaam registers, Excel aur WhatsApp par chalta hai. Jab employees, branches ya locations badhenge, tab yeh tareeka kaam nahi karega.',
    },
    get: {
      en: 'Standardised, automated HR processes that run the same way across all locations and scale with the business.',
      hi: 'HR processes standardised aur automated hon, har location par ek jaise chalein, aur business badhne ke saath scale ho sakein.',
    },
    modules: ['Organisation Setup', 'Employee Lifecycle', 'Workflow & Approval Automation', 'HR Policy Management'],
  },
  {
    n: 7,
    title: { en: 'Attendance and leave', hi: 'Attendance aur leave' },
    ask: {
      en: 'Attendance, leave and outdoor duty are not recorded accurately, so late coming, absenteeism and leave misuse go unchecked.',
      hi: 'Attendance, leave aur outdoor duty accurately record nahi hote, isliye late coming, absenteeism aur leave ka misuse pakda nahi jaata.',
    },
    get: {
      en: 'Accurate attendance and leave capture, with company rules applied automatically and exceptions flagged.',
      hi: 'Attendance aur leave accurately capture ho, company rules automatically apply hon aur exceptions turant flag hon.',
    },
    modules: ['Attendance', 'Leave Management', 'Outdoor Duty', 'Discipline Management', 'Policy Acknowledgement'],
  },
  {
    n: 8,
    title: { en: 'Manual HR follow-ups', hi: 'Manual HR follow-ups' },
    ask: {
      en: 'My HR team spends too much time on manual follow-ups, records and approvals.',
      hi: 'Meri HR team ka bahut saara time manual follow-ups, records maintain karne aur approvals lene mein nikal jaata hai.',
    },
    get: {
      en: 'Reduce administrative work and improve process turnaround time.',
      hi: 'Manual work aur follow-ups kam hon, approvals faster hon aur HR team ka time productive activities mein lage.',
    },
    modules: ['Employee Self-Service', 'HR Workflow Automation', 'Document Management', 'Notifications & Escalations'],
  },
  {
    n: 9,
    title: { en: 'Scattered employee data', hi: 'Bikhra hua employee data' },
    ask: {
      en: 'Employee data is scattered across files, registers and different people, so I can\'t get a quick, accurate answer about any employee.',
      hi: 'Employee data alag-alag files, registers aur logon ke paas bikhra hua hai, isliye kisi bhi employee ke baare mein jaldi aur sahi jaankari nahi milti.',
    },
    get: {
      en: 'One system of record for every employee: personal details, documents, history and current status, always up to date.',
      hi: 'Har employee ki details, documents, history aur current status ek hi system mein ho aur hamesha updated rahe.',
    },
    modules: ['Employee 360°', 'Employee Master', 'Document Management', 'Audit Trail'],
  },
  {
    n: 10,
    title: { en: 'Compliance due dates', hi: 'Compliance due dates' },
    ask: {
      en: 'Statutory compliance due dates, employee documents and HR deadlines are tracked manually, and some get missed.',
      hi: 'Statutory compliance ki due dates, employee documents aur HR deadlines manually track hoti hain, aur kuch miss ho jaati hain.',
    },
    get: {
      en: 'Track applicable compliance due dates, employee documentation and audit records, with timely reminders.',
      hi: 'Applicable compliances, employee documents aur due dates ka system mein proper tracking ho aur timely reminders milen.',
    },
    modules: ['Compliance Management', 'Document Management', 'HR Policy', 'Notifications & Escalations', 'Audit Trail'],
  },
  {
    n: 11,
    title: { en: 'Hiring and onboarding', hi: 'Hiring aur onboarding' },
    ask: {
      en: 'Hiring, joining and employee onboarding are taking too much time and are not consistently tracked.',
      hi: 'Hiring, joining aur employee onboarding mein bahut time lag raha hai aur process ka proper tracking nahi ho pa raha.',
    },
    get: {
      en: 'Clear visibility and follow-through from manpower approval to employee joining and onboarding completion.',
      hi: 'Manpower approval se lekar candidate joining aur onboarding completion tak har step ka clear tracking ho.',
    },
    modules: ['Manpower Requisition', 'Recruitment', 'Offer Management', 'Pre-boarding', 'Onboarding Checklist'],
  },
  {
    n: 12,
    title: { en: 'Probation and confirmation', hi: 'Probation aur confirmation' },
    ask: {
      en: 'Probation end dates pass without review, and confirmation decisions and letters are delayed or missed.',
      hi: 'Probation ki end date bina review ke nikal jaati hai, aur confirmation decisions aur letters late hote hain ya miss ho jaate hain.',
    },
    get: {
      en: 'Automatic reminders before probation ends, documented review feedback and on-time confirmation decisions.',
      hi: 'Probation khatam hone se pehle automatic reminders milen, review feedback documented ho aur confirmation time par ho.',
    },
    modules: ['Probation Management', 'Confirmation', 'Notifications & Escalations', 'Document Management'],
  },
];
