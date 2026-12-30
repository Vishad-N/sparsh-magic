/** Reads every lead for the dashboard: website forms (`leads`) and checkout attempts (`payment_orders`). Server only. */
import { getDb } from '@/lib/payments/db';
import { formatPrice, productNames, type ProductId } from '@/lib/payments/catalog';
import { KINDS, SOLUTIONS, type Kind, type Lead, type Solution } from '@/lib/lead-filter';

export const asSolution = (name: string): Solution => (SOLUTIONS as readonly string[]).find((s) => s === name) as Solution | undefined ?? 'General website';

/** Checkout stores product ids; the forms send the names shown on the pages. */
export const checkoutSolution: Record<ProductId, Solution> = {
  pbtaas: 'PBTaaS',
  'virtual-chro': 'Virtual CHRO',
  'hiring-intelligence': 'E-Recruiter',
  hrms: 'AHRMS',
};

const when = (d: Date) => d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });

/** Source and campaign, for the rows that have them. */
function arrival(row: any): [string, string][] {
  const { source, medium, campaign } = row.utm ?? {};
  const d: [string, string][] = [];
  if (source || medium) d.push(['Source', [source, medium].filter(Boolean).join(' / ')]);
  if (campaign) d.push(['Campaign', String(campaign)]);
  return d;
}

export function formDetails(row: any): [string, string][] {
  const d: [string, string][] = [];
  const add = (label: string, value: unknown) => {
    if (value !== undefined && value !== null && String(value).trim()) d.push([label, String(value)]);
  };
  add('Plan', row.plan);
  add('Rating', row.rating && `${row.rating} out of 5`);
  add('Role', row.role);
  add('City', row.city);
  add('Message', row.message);
  add('Start with', row.start_area);
  if (Array.isArray(row.problems) && row.problems.length) {
    add(`Problems (${row.problems.length})`, row.problems.map((p: any) => `${p.area}: ${p.problem}`).join('\n'));
  }
  // AURA Scan: these came from the browser, so check their shape before reading them
  const extra = row.details ?? {};
  add('Health score', extra.health);
  add('Industry', row.industry || extra.profile?.industry);
  add('Team size', extra.profile?.teamSize);
  if (Array.isArray(extra.scores)) add('Pillar levels', extra.scores.map((s: any) => `${s?.pillar}: ${s?.level}`).join('\n'));
  if (extra.fields && typeof extra.fields === 'object') Object.entries(extra.fields).forEach(([label, value]) => add(label, value));
  return [...d, ...arrival(row)];
}

/** Newest first. Returns null when no database is configured. */
export async function getLeads(): Promise<Lead[] | null> {
  const db = getDb();
  if (!db) return null;
  // Everything is loaded and filtered in the browser: instant, and fine into the thousands.
  const [forms, orders] = await Promise.all([
    db.query('SELECT * FROM leads ORDER BY created_at DESC LIMIT 5000'),
    db.query('SELECT * FROM payment_orders ORDER BY created_at DESC LIMIT 5000'),
  ]);

  const fromForms: Lead[] = forms.rows.map((r) => ({
    id: `lead-${r.id}`,
    kind: (r.type in KINDS ? r.type : 'contact') as Kind,
    solution: asSolution(r.product),
    name: r.name,
    phone: r.phone,
    email: r.email,
    business: r.business,
    at: new Date(r.created_at).getTime(),
    when: when(new Date(r.created_at)),
    details: formDetails(r),
  }));

  const fromCheckout: Lead[] = orders.rows.map((r) => ({
    id: `order-${r.order_id}`,
    kind: 'checkout',
    solution: checkoutSolution[r.product as ProductId] ?? 'General website',
    name: r.name,
    phone: r.phone,
    email: r.email,
    business: r.business,
    at: new Date(r.created_at).getTime(),
    when: when(new Date(r.created_at)),
    details: [
      ['Product', productNames[r.product as ProductId] ?? r.product],
      ['Plan', r.plan],
      ['Amount', formatPrice(r.amount)],
      ['Payment status', r.status === 'created' ? 'Not completed' : r.status],
      ...(r.industry ? [['Industry', r.industry] as [string, string]] : []),
      ...arrival(r),
    ],
  }));

  return [...fromForms, ...fromCheckout].sort((a, b) => b.at - a.at);
}
