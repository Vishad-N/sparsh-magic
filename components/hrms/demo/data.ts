import type { IconName } from './icons';

/* Every figure and name on the dashboard is made up. */
export type Tab = 'overview' | 'people' | 'attendance' | 'hiring' | 'payroll' | 'approvals';
export const TABS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'overview', label: 'Overview', icon: 'home' },
  { id: 'people', label: 'People', icon: 'users' },
  { id: 'attendance', label: 'Attendance', icon: 'calendar' },
  { id: 'hiring', label: 'Hiring', icon: 'briefcase' },
  { id: 'payroll', label: 'Payroll', icon: 'wallet' },
  { id: 'approvals', label: 'Approvals', icon: 'check' },
];

export type Dept = 'Sales' | 'Plant' | 'Accounts';
export const DEPTS: Dept[] = ['Sales', 'Plant', 'Accounts'];
export const DEPT_COLOR: Record<Dept, string> = { Sales: 'var(--p-brand)', Plant: 'var(--p-glow-2)', Accounts: 'var(--p-action)' };

export type Person = { id: string; name: string; dept: Dept; role: string; status: 'Active' | 'On leave' | 'Probation'; since: string; manager: string; leave: [number, number] };
export const PEOPLE: Person[] = [
  { id: 'p1', name: 'Asha Menon', dept: 'Sales', role: 'Sales executive', status: 'Active', since: 'Mar 2022', manager: 'Meera Patil', leave: [6, 18] },
  { id: 'p2', name: 'Rohit Kulkarni', dept: 'Plant', role: 'Line supervisor', status: 'Active', since: 'Oct 2026', manager: 'Imran Shaikh', leave: [0, 12] },
  { id: 'p3', name: 'Neha Sharma', dept: 'Accounts', role: 'Accounts assistant', status: 'Probation', since: 'Jun 2026', manager: 'Arjun Rao', leave: [2, 12] },
  { id: 'p4', name: 'Vikram Singh', dept: 'Plant', role: 'Maintenance engineer', status: 'Active', since: 'Jan 2021', manager: 'Imran Shaikh', leave: [9, 18] },
  { id: 'p5', name: 'Meera Patil', dept: 'Sales', role: 'Regional manager', status: 'Active', since: 'Aug 2019', manager: 'Founder office', leave: [11, 24] },
  { id: 'p6', name: 'Arjun Rao', dept: 'Accounts', role: 'Finance lead', status: 'Active', since: 'Feb 2020', manager: 'Founder office', leave: [8, 24] },
  { id: 'p7', name: 'Kavya Iyer', dept: 'Sales', role: 'Business development', status: 'Active', since: 'Nov 2023', manager: 'Meera Patil', leave: [4, 18] },
  { id: 'p8', name: 'Sanjay Joshi', dept: 'Plant', role: 'Quality inspector', status: 'On leave', since: 'Jul 2022', manager: 'Imran Shaikh', leave: [14, 18] },
  { id: 'p9', name: 'Pooja Verma', dept: 'Accounts', role: 'Payroll officer', status: 'Active', since: 'Apr 2023', manager: 'Arjun Rao', leave: [5, 18] },
  { id: 'p10', name: 'Imran Shaikh', dept: 'Plant', role: 'Shift supervisor', status: 'Active', since: 'May 2018', manager: 'Founder office', leave: [10, 24] },
];

export type Approval = { id: string; what: string; who: string; dept: Dept; age: string; kind: 'leave' | 'salary' | 'review' | 'expense' | 'overtime' };
export const APPROVALS: Approval[] = [
  { id: 'a1', what: 'Leave request', who: 'Asha M.', dept: 'Sales', age: '2h', kind: 'leave' },
  { id: 'a2', what: 'Salary revision', who: 'Rohit K.', dept: 'Plant', age: '1d', kind: 'salary' },
  { id: 'a3', what: 'Probation review', who: 'Neha S.', dept: 'Accounts', age: '3d', kind: 'review' },
  { id: 'a4', what: 'Expense claim', who: 'Meera P.', dept: 'Sales', age: '5h', kind: 'expense' },
  { id: 'a5', what: 'Overtime', who: 'Vikram S.', dept: 'Plant', age: '2d', kind: 'overtime' },
];

export type Feed = { id: string; icon: IconName; text: string; when: string };
export const FEED: Feed[] = [
  { id: 'f1', icon: 'join', text: 'Rohit K. joined Plant', when: 'Today, 9:40' },
  { id: 'f2', icon: 'bell', text: 'Reminder sent to 6 managers', when: 'Automatic, 9:00' },
  { id: 'f3', icon: 'check', text: 'Leave approved for Asha M.', when: 'Yesterday' },
  { id: 'f4', icon: 'clip', text: 'Probation review closed for Neha S.', when: 'Yesterday' },
];

export const STAGES = ['Screened', 'Interview', 'Offer', 'Joined'] as const;
export type Candidate = { id: string; name: string; role: string; dept: Dept; stage: number; source: string };
export const CANDIDATES: Candidate[] = [
  { id: 'c1', name: 'Divya Nair', role: 'Sales executive', dept: 'Sales', stage: 0, source: 'Referral' },
  { id: 'c2', name: 'Manish Gupta', role: 'Line supervisor', dept: 'Plant', stage: 0, source: 'Job portal' },
  { id: 'c3', name: 'Tanvi Kapoor', role: 'Payroll executive', dept: 'Accounts', stage: 0, source: 'Job portal' },
  { id: 'c4', name: 'Karan Thakur', role: 'Sales executive', dept: 'Sales', stage: 1, source: 'Referral' },
  { id: 'c5', name: 'Faizal Ansari', role: 'Maintenance engineer', dept: 'Plant', stage: 1, source: 'Campus' },
  { id: 'c6', name: 'Yash Pandey', role: 'Business development', dept: 'Sales', stage: 1, source: 'Job portal' },
  { id: 'c7', name: 'Lata Bhat', role: 'Accounts assistant', dept: 'Accounts', stage: 2, source: 'Referral' },
  { id: 'c8', name: 'Ritu Saxena', role: 'Quality inspector', dept: 'Plant', stage: 2, source: 'Job portal' },
  { id: 'c9', name: 'Ayaan Rizvi', role: 'Sales executive', dept: 'Sales', stage: 3, source: 'Campus' },
];

export const PAYROLL = {
  Aug: { total: '1.76', delta: '-0.4%', split: [63, 23, 14] },
  Sep: { total: '1.79', delta: '+0.9%', split: [62, 24, 14] },
  Oct: { total: '1.82', delta: '+1.8%', split: [62, 24, 14] },
} as const;
export type Month = keyof typeof PAYROLL;
export const PAY_SPLIT = [
  ['Salaries', 'var(--p-brand)'],
  ['Variable pay', 'var(--p-glow-2)'],
  ['Statutory dues', 'var(--p-action)'],
] as const;
export const RUN_STEPS = ['Attendance locked', 'Salaries calculated', 'Variances checked', 'Payslips ready'];

export const TREND = [196, 199, 203, 204, 210, 214, 219, 224, 231, 236, 242, 248];
export const TREND_MONTHS = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
export const WEEK = [
  ['Mon', 231, 11, 6],
  ['Tue', 236, 8, 4],
  ['Wed', 228, 14, 6],
  ['Thu', 234, 9, 5],
  ['Fri', 226, 15, 7],
  ['Sat', 198, 28, 22],
] as const;
