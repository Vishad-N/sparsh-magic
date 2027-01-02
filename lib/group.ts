/** Copy and data for the Sparsh Group home page (`/`). */

export type ToolId = 'recruiter' | 'chro' | 'pbtaas' | 'hrms';

export const tools: Record<
  ToolId,
  {
    name: string;
    descriptor?: string;
    href: string;
    icon: 'search' | 'shield' | 'bars' | 'network';
    pain: string;
    hook: string;
    secret: string;
    headline: string;
    does: string;
    keyNumber: string;
    tryLabel: string;
    /** Exact `product` value the lead dashboard files under. Not a display name. */
    leadKey: 'E-Recruiter' | 'Virtual CHRO' | 'PBTaaS' | 'AHRMS';
  }
> = {
  recruiter: {
    name: 'TalentXpert',
    href: '/solutions/hiring-intelligence',
    icon: 'search',
    pain: 'Hiring takes forever',
    hook: 'Right talent, right time, zero effort: your next hire in 5 hours',
    secret: 'Right people first',
    headline: 'Right Talent, Right Time, Zero Effort: Your Next Hire in 5 Hours.',
    does: 'Sources candidates from digital platforms, shortlists, interviews, selects and sends the offer, all in one flow.',
    keyNumber: '35–45 days cut to 4–5 hours',
    tryLabel: 'Try TalentXpert Free',
    leadKey: 'E-Recruiter',
  },
  chro: {
    name: 'vCHROXpert',
    descriptor: 'Virtual CHRO',
    href: '/solutions/virtual-chro',
    icon: 'shield',
    pain: 'I can’t afford a senior HR head',
    hook: 'Save ₹30 lakh yearly. Add it to profit. Run like an MNC.',
    secret: 'People first, run by a system',
    headline: 'Save ₹30 Lakh Yearly. Add It to Profit. Run Like an MNC.',
    does: 'Gives your HR executive auto-triggered systems for manpower planning, compliance and productivity, so you get CHRO-level results without the salary.',
    keyNumber: 'Up to ₹30 lakh saved every year',
    tryLabel: 'Try vCHROXpert Free',
    leadKey: 'Virtual CHRO',
  },
  pbtaas: {
    name: 'TeamXpert',
    href: '/solutions/pbtaas',
    icon: 'bars',
    pain: 'My departments cost money but don’t earn',
    hook: 'Make every department a profit centre',
    secret: 'Values and accountability before profit',
    headline: 'Your Departments Spend Money. TeamXpert Makes Every One of Them Earn It.',
    does: 'Sets each department’s benchmark on revenue contribution, customer satisfaction, team engagement and process adherence, and builds them into daily work.',
    keyNumber: '4 contributions measured for every function',
    tryLabel: 'Try TeamXpert Free',
    leadKey: 'PBTaaS',
  },
  hrms: {
    name: 'HROrbit',
    descriptor: 'Advanced HRMS',
    href: '/solutions/hrms',
    icon: 'network',
    pain: 'We’re growing too fast to manage',
    hook: 'People management built for your 5,000-strong future',
    secret: 'Grow leaders from within, at any scale',
    headline: 'Beyond Attendance and Payroll: People Management Built for Your 5,000-Strong Future.',
    does: 'Manages every employee’s journey: documentation, confirmation, performance, growth and handover.',
    keyNumber: 'Built for up to 5,000 people',
    tryLabel: 'Try HROrbit Free',
    leadKey: 'AHRMS',
  },
};

export const toolLogos: Record<ToolId, string> = {
  recruiter: '/brand/erecruiter/erecruiter-tile.svg',
  chro: '/brand/vchro/vchro-tile.png',
  pbtaas: '/brand/pbtaas/pbtaas-tile.png',
  hrms: '/brand/ahrms/ahrms-tile.png',
};

export const toolIds: ToolId[] = ['pbtaas', 'recruiter', 'chro', 'hrms'];

export const riskStats = [
  { number: '18%', label: 'Of employees in Indian companies left their jobs in 2026, nearly 1 in 5' },
  { number: '23%', label: 'Of Indian employees were engaged at work in 2025, a four-year low' },
  { number: '50–200%', label: 'Of a year’s salary is the cost of replacing one employee' },
];

export const secrets = [
  { title: 'Values before profit', found: 'In the Built to Last study of long-lasting companies, the visionary companies were guided by core values and purpose, and still made more money than their rivals' },
  { title: 'Right people first', found: 'Good to Great found great companies get the right people in the right seats before deciding strategy' },
  { title: 'Hire for fit, not only skill', found: 'Well-known culture-led companies run a separate interview purely for culture fit' },
  { title: 'Grow leaders from within', found: 'Some of the world’s largest consumer companies fill almost all senior roles from within' },
  { title: 'People first, before it’s required', found: 'India’s oldest business houses introduced the 8-hour day, provident fund and paid leave decades before the law asked' },
];

export const steps: { title: string; text: string; time?: string }[] = [
  { title: 'Find your gap', text: 'Take the 3-question quiz and see which people problem costs you most.', time: '2 minutes' },
  { title: 'Try it free', text: 'Use the matching tool free with your own team and data.' },
  { title: 'Set it up right', text: 'The Sparsh team sets up the tool for your company and trains your people.' },
  { title: 'Handholding until it sticks', text: 'Productivity Ambassadors support your team, online and offline, until the system becomes a habit.' },
  { title: 'Add the next tool', text: 'As your team grows, add the next piece of the people secret. One system, four tools, no starting over.' },
];

export const proofStats = [
  { number: '60–80%', label: 'Reduction in owner dependency' },
  { number: '15–32%', label: 'Improvement in output per employee' },
  { number: '100+', label: 'Online and offline handholding sessions' },
  { number: '8+', label: 'Industries served' },
];

export const testimonials = [
  { quote: 'With Rupak by our side, we’ve grown in ways we hadn’t even dreamt of… In two years journey with Sparsh we have grown by 171%.', name: 'Umesh Agarwal' },
  { quote: 'Rupak Ji has a magical depth of understanding People. He can make team relate with company’s vision & mission. Awesome; Every Business owner should work with Rupak Ji.', name: 'Jagmohan Singh' },
];

export const industries = ['Manufacturing', 'Retail', 'Distribution', 'Services', 'Education', 'Finance', 'Healthcare', 'Hospitality'];

export const faqs = [
  { q: 'Do I need all four tools?', a: 'No. Start with the one that solves your biggest problem. Add others as your team grows.' },
  { q: 'Is the free trial really free?', a: 'Yes. No payment details needed.' },
  { q: 'My team is already busy. Will this add work?', a: 'Each tool is built into the work your team already does, with setup and handholding from the Sparsh team.' },
  { q: 'Is my company too small for this?', a: 'Great companies built these habits when they were small. Starting at 50 people is easier than fixing it at 500.' },
];

export const quiz: {
  sizes: string[];
  pains: { label: string; tool: ToolId }[];
  goals: string[];
} = {
  sizes: ['Under 50', '50 to 200', '200 to 1,000', 'Over 1,000'],
  pains: [
    { label: 'Hiring takes too long, or we hire the wrong people', tool: 'recruiter' },
    { label: 'We have no senior HR, and I handle people issues myself', tool: 'chro' },
    { label: 'My team is busy, but departments don’t deliver results', tool: 'pbtaas' },
    { label: 'We’re growing fast, and people management is slipping', tool: 'hrms' },
  ],
  goals: ['Grow revenue without adding stress', 'Cut people costs', 'Build leaders who run the business without me', 'Scale to a much bigger team'],
};
