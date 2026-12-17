/**
 * Self-check rows for /solutions/virtual-chro, from the client's "VCHRO Buying Triggers" sheet (verbatim, English and Hindi).
 */
export type VchroTrigger = {
  n: number;
  ask: { en: string; hi: string };
  get: { en: string; hi: string };
  covers: string[];
};

export const vchroTriggers: VchroTrigger[] = [
  {
    n: 1,
    ask: {
      en: 'My business is growing, but I do not have a clear organisation structure, defined roles or decision-making authority.',
      hi: 'मेरा business बढ़ रहा है, लेकिन company में roles, reporting structure और decision-making authority clear नहीं है।',
    },
    get: {
      en: 'Build an organisation structure with clear roles, reporting relationships, decision rights and accountability at every level.',
      hi: 'Organisation structure clear हो, हर position की responsibility और authority defined हो और decisions सही level पर लिए जाएँ।',
    },
    covers: ['Organisation Structure & OHL', 'Role Clarity', 'Decision Rights', 'Escalation Matrix', 'Leadership'],
  },
  {
    n: 2,
    ask: {
      en: 'I am spending more on manpower, but I do not know whether my workforce size, cost and deployment are right for the business.',
      hi: 'मेरी company में manpower पर खर्च लगातार बढ़ रहा है, लेकिन मुझे clear नहीं है कि workforce की संख्या, cost और deployment business की जरूरत के हिसाब से सही है या नहीं।',
    },
    get: {
      en: 'Align manpower planning, employee cost and workforce deployment with business requirements and productivity.',
      hi: 'Manpower planning और workforce deployment सही हो, employee cost optimise हो और हर employee की productivity की clear visibility मिले।',
    },
    covers: ['Workforce Investment & Resource Allocation Strategy', 'Manpower Planning', 'Manpower Compensation Benchmarking', 'Manpower Cost Optimisation', 'Workforce Utilisation'],
  },
  {
    n: 3,
    ask: {
      en: 'My HODs and managers are not independently managing their departments, and most decisions still depend on me.',
      hi: 'मेरी company में HODs और managers departments को independently manage नहीं कर पा रहे हैं और ज्यादातर decisions के लिए मुझे involve होना पड़ता है।',
    },
    get: {
      en: 'Strengthen HOD capability, leadership effectiveness, delegation and departmental ownership so that functions operate with less owner dependency.',
      hi: 'HODs की leadership और decision-making capability develop हो, departments independently चलें और owner dependency कम हो।',
    },
    covers: ['Culture, Leadership & Workforce Effectiveness', 'Enterprise Performance & Leadership Effectiveness Governance', 'HOD Accountability', 'Decision Rights', 'Leadership'],
  },
  {
    n: 4,
    ask: {
      en: 'Departments have targets, but I cannot see whether they are achieving the required business results.',
      hi: 'Company में departments के targets तो हैं, लेकिन मुझे clear visibility नहीं है कि वे business results achieve कर रहे हैं या नहीं।',
    },
    get: {
      en: 'Translate business goals into departmental and leadership KPIs, review performance and drive corrective actions against measurable outcomes.',
      hi: 'Business goals department-wise और HOD-wise measurable targets में convert हों, performance regularly review हो और gaps पर action लिया जाए।',
    },
    covers: ['Organisational Performance & Accountability Governance', 'ORM', 'DRM', 'Employee KPIs', 'WRM & MMR', 'Review Mechanism'],
  },
  {
    n: 5,
    ask: {
      en: 'Managers and employees do not take ownership, and I have to repeatedly follow up to get results.',
      hi: 'मेरी company में managers और employees काम की ownership नहीं लेते और results के लिए मुझे बार-बार follow-up करना पड़ता है।',
    },
    get: {
      en: 'Establish accountability at each level, clarify ownership and ensure commitments and review actions are completed on time.',
      hi: 'हर level पर accountability और ownership fix हो, commitments track हों और pending action points time पर close हों।',
    },
    covers: ['Organisational Performance & Accountability Governance', 'Ownership', 'Decision Rights', 'Escalation Matrix', 'WRM & MMR', 'Action Closure'],
  },
  {
    n: 6,
    ask: {
      en: 'I am losing good employees and do not have a plan to retain critical talent or prepare future leaders.',
      hi: 'मेरी company से अच्छे और key employees जा रहे हैं, लेकिन critical talent को retain करने और future leaders तैयार करने का proper plan नहीं है।',
    },
    get: {
      en: 'Identify critical talent, assess leadership and competency gaps, build succession plans and address retention risks.',
      hi: 'Critical talent identify हो, key positions के लिए succession planning हो और talented employees को retain करने के लिए timely action लिया जाए।',
    },
    covers: ['Talent Intelligence & Organisational Effectiveness', 'Talent Mapping', 'Succession Planning', 'Competency Review', 'Retention-Risk Review'],
  },
  {
    n: 7,
    ask: {
      en: 'Employee dissatisfaction, weak culture and unresolved people issues are affecting productivity and team stability.',
      hi: 'मेरी company में employee dissatisfaction, weak culture और unresolved issues का असर productivity और team stability पर पड़ रहा है।',
    },
    get: {
      en: 'Build a healthy work culture, understand employee feedback, strengthen employee connect and ensure people-related issues are addressed.',
      hi: 'Employee feedback और engagement measure हो, workplace culture बेहतर बने और employee concerns time पर resolve हों।',
    },
    covers: ['Culture, Leadership & Workforce Effectiveness', 'Employee Engagement', 'TEI', 'Employee Surveys (EESI / ESI)', 'Grievance Management'],
  },
  {
    n: 8,
    ask: {
      en: 'Salary, incentives and employee costs are increasing, but I am not sure whether compensation is fair, competitive or linked to performance.',
      hi: 'मेरी company में salary, incentives और employee cost बढ़ रहे हैं, लेकिन मुझे clear नहीं है कि compensation market के according और performance के हिसाब से सही है या नहीं।',
    },
    get: {
      en: 'Review compensation benchmarks, pay equity, incentives and people costs so compensation decisions support retention and business affordability.',
      hi: 'Salary और incentive structure market और performance के according हो, pay equity maintain रहे और employee cost optimise हो।',
    },
    covers: ['Compensation Benchmarking & Cost Optimisation', 'Manpower Compensation Benchmarking', 'Pay Equity', 'Manpower Cost Optimisation'],
  },
  {
    n: 9,
    ask: {
      en: 'Employees lack the skills and leadership capabilities required to deliver current and future business goals.',
      hi: 'मेरी company में employees और managers के पास business goals achieve करने के लिए जरूरी skills और leadership capabilities की कमी है।',
    },
    get: {
      en: 'Identify training needs, prioritise critical skill and leadership gaps, and review whether development initiatives improve performance.',
      hi: 'Skill और leadership gaps identify हों, business needs के according training plan बने और training effectiveness measure हो।',
    },
    covers: ['TNI (Training Need Identification) & Training', 'Training Needs Assessment', 'Leadership Development', 'Competency Review', 'Training Effectiveness Review'],
  },
  {
    n: 10,
    ask: {
      en: 'HR policies and processes exist, but I do not have confidence that they are consistently followed or reviewed.',
      hi: 'मेरी company में HR policies और processes तो हैं, लेकिन मुझे clear visibility नहीं है कि उनका consistently पालन हो रहा है या नहीं।',
    },
    get: {
      en: 'Provide strategic oversight of HR governance, policy effectiveness, compliance status, audits and corrective-action closure.',
      hi: 'HR policies और processes का regular audit हो, compliance status clear रहे और gaps पर corrective actions time पर close हों।',
    },
    covers: ['HR Systems Effectiveness', 'HR Policy Audit', 'HR Audit', 'Compliance Review', 'Audit Calendar & PCBA', 'SOP + Process Score'],
  },
  {
    n: 11,
    ask: {
      en: 'I do not get reliable people and organisation information to make timely management decisions.',
      hi: 'मुझे employees, manpower cost, performance और HR matters की reliable information एक जगह और time पर नहीं मिलती।',
    },
    get: {
      en: 'Establish reliable HR and organisation dashboards, review people metrics and use accurate information for management decisions.',
      hi: 'HR और organisation से जुड़ा accurate MIS और dashboard मिले, ताकि मैं सही समय पर informed management decisions ले सकूँ।',
    },
    covers: ['HR Systems Effectiveness', 'HR Dashboard & Reports', 'Department Records', 'HR MIS', 'Data Sanctity', 'Audit & Monitoring Mechanism'],
  },
  {
    n: 12,
    ask: {
      en: 'My business is changing or expanding, but my people, leadership and HR systems are not ready to support the next stage.',
      hi: 'मेरा business expand या change हो रहा है, लेकिन मेरी team, leadership और HR systems अगले stage की growth को support करने के लिए ready नहीं हैं।',
    },
    get: {
      en: 'Prepare the organisation for growth and change by aligning structure, leadership, workforce capability, systems and implementation reviews.',
      hi: 'Organisation structure, leadership, workforce capability और HR systems business growth के according तैयार हों और implementation regularly review हो।',
    },
    covers: ['Enterprise Performance & Leadership Effectiveness Governance', 'Organisation Structure', 'Leadership', 'Workforce Investment & Resource Allocation', 'HR Systems Effectiveness', 'Review Mechanism'],
  },
];
