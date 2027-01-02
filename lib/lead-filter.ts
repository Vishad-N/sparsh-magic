/** What a lead looks like on the dashboard, and how it is filtered. Used in the browser and by the download. */

export const SOLUTIONS = ['PBTaaS', 'Virtual CHRO', 'E-Recruiter', 'AHRMS', 'General website'] as const;
export type Solution = (typeof SOLUTIONS)[number];

/** SOLUTIONS are the values stored with each lead. These are the product names people see. */
export const SOLUTION_LABELS: Record<Solution, string> = {
  PBTaaS: 'TeamXpert',
  'Virtual CHRO': 'vCHROXpert',
  'E-Recruiter': 'TalentXpert',
  AHRMS: 'HROrbit',
  'General website': 'General website',
};

export const KINDS = {
  diagnostic: 'Profit diagnostic',
  trial: 'Trial or plan request',
  checkout: 'Payment checkout',
  feedback: 'Trial feedback',
  aura: 'AURA Scan',
  contact: 'Contact form',
  career: 'Career application',
} as const;
export type Kind = keyof typeof KINDS;

export type Lead = {
  id: string;
  kind: Kind;
  solution: Solution;
  name: string;
  phone: string;
  email: string;
  business: string;
  /** epoch milliseconds */
  at: number;
  /** the same moment, already written out in Indian time */
  when: string;
  /** label and value pairs, whatever that particular form collected */
  details: [string, string][];
};

export type Filter = { q: string; solution: string; kind: string; days: string };
export const noFilter: Filter = { q: '', solution: '', kind: '', days: '' };

const DAY = 24 * 60 * 60 * 1000;

export function applyFilter(leads: Lead[], { q, solution, kind, days }: Filter, now = Date.now()): Lead[] {
  // every word must appear somewhere, in any order
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return leads.filter((l) => {
    if (solution && l.solution !== solution) return false;
    if (kind && l.kind !== kind) return false;
    if (Number(days) && now - l.at > Number(days) * DAY) return false;
    if (!words.length) return true;
    const text = [l.name, l.phone, l.phone.replace(/[\s-]/g, ''), l.email, l.business, ...l.details.map((d) => d[1])].join(' ').toLowerCase();
    return words.every((w) => text.includes(w));
  });
}
