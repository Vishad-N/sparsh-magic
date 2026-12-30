/** Moves saved submissions from the website's database into the CRM, and retries the ones that failed. Server only. */
import { CrmError, crmConfigured, pushLead, updateLead, type CrmLead } from '@/lib/crm';
import { industryCode } from '@/lib/industry';
import { asSolution, checkoutSolution, formDetails } from '@/lib/leads';
import type { Solution } from '@/lib/lead-filter';
import { formatPrice, type ProductId } from '@/lib/payments/catalog';
import type { Db } from '@/lib/payments/store';

/** These must match the options in scripts/crm-setup.mjs. Anything unknown becomes Other / General website. */
const FORM_TYPES = new Set(['DIAGNOSTIC', 'TRIAL', 'CONTACT', 'AURA', 'CAREER', 'FEEDBACK']);
const PRODUCTS: Record<Solution, string> = {
  PBTaaS: 'PBTAAS',
  'Virtual CHRO': 'VIRTUAL_CHRO',
  'E-Recruiter': 'E_RECRUITER',
  AHRMS: 'AHRMS',
  'General website': 'GENERAL',
};

/** A row Twenty has refused this many times is left for someone to look at. Outages are never counted. */
const MAX_REFUSALS = 5;
/** Up to 4 requests per lead, and Twenty allows 100 a minute. */
const BATCH = 20;

const lines = (details: [string, unknown][]) => details.map(([label, value]) => `${label}: ${value}`).join('\n');

/** Industry and campaign of a saved row. Unknown values are left out. */
function captured(r: any): Pick<CrmLead, 'industry' | 'trafficSource' | 'trafficMedium' | 'utmCampaign'> {
  // older AURA rows have the industry only in their answers
  const industry = industryCode(r.industry || r.details?.profile?.industry);
  return {
    ...(industry !== 'NOT_SPECIFIED' && { industry }),
    ...(r.utm?.source && { trafficSource: r.utm.source }),
    ...(r.utm?.medium && { trafficMedium: r.utm.medium }),
    ...(r.utm?.campaign && { utmCampaign: r.utm.campaign }),
  };
}

function fromForm(r: any): CrmLead {
  const type = String(r.type).toUpperCase();
  return {
    submissionId: `lead-${r.id}`,
    name: r.name,
    phone: r.phone,
    email: r.email,
    business: r.business,
    city: r.city,
    formType: FORM_TYPES.has(type) ? type : 'OTHER',
    product: PRODUCTS[asSolution(r.product)],
    leadPlan: r.plan,
    details: lines([...(FORM_TYPES.has(type) ? [] : [['Form', r.type] as [string, unknown]]), ...formDetails(r)]),
    submittedAt: new Date(r.created_at).toISOString(),
    ...captured(r),
  };
}

function fromOrder(r: any): CrmLead {
  return {
    submissionId: `order-${r.order_id}`,
    name: r.name,
    phone: r.phone,
    email: r.email,
    business: r.business,
    city: '',
    formType: 'CHECKOUT',
    product: PRODUCTS[checkoutSolution[r.product as ProductId] ?? 'General website'],
    leadPlan: r.plan,
    paymentStatus: String(r.status).toUpperCase(),
    details: lines([['Amount', formatPrice(r.amount)], ['Order', r.order_id], ['Payment', r.payment_id ?? 'none yet']]),
    submittedAt: new Date(r.created_at).toISOString(),
    ...captured(r),
  };
}

/** A checkout is sent again on every payment change: only the first send may set the contact details. */
function sendOrder(r: any, timeout?: number) {
  const lead = fromOrder(r);
  if (r.crm_status == null) return pushLead(lead, timeout);
  const { submissionId, paymentStatus, details } = lead;
  return updateLead({ submissionId, paymentStatus, details }, timeout);
}

/** Returns false when the CRM could not be reached. Never throws for CRM problems. */
async function send(db: Db, kind: 'lead' | 'order', row: any, timeout?: number): Promise<boolean> {
  const [table, key, id] = kind === 'lead' ? ['leads', 'id', row.id] : ['payment_orders', 'order_id', row.order_id];
  try {
    await (kind === 'lead' ? pushLead(fromForm(row), timeout) : sendOrder(row, timeout));
  } catch (err) {
    console.error(`[crm] ${kind} ${id} not delivered`, err);
    if (!(err instanceof CrmError && err.rejected)) return false;
    await db.query(`UPDATE ${table} SET crm_refusals = crm_refusals + 1 WHERE ${key} = $1`, [id]);
    return true;
  }
  if (kind === 'lead') await db.query('UPDATE leads SET crm_synced_at = now() WHERE id = $1', [id]);
  // the status that was sent, so a later change is sent again
  else await db.query('UPDATE payment_orders SET crm_status = $2, crm_refusals = 0 WHERE order_id = $1', [id, row.status]);
  return true;
}

/** Called right after a form is saved. The visitor is waiting, so it gives up quickly; the retry job finishes the work. */
export async function syncLead(db: Db, row: any): Promise<void> {
  if (!crmConfigured() || !row) return;
  try {
    await send(db, 'lead', row, 6000);
  } catch (err) {
    console.error('[crm] could not record the result', err);
  }
}

/** Sends everything not in the CRM yet: missed leads, old leads, and new or changed checkouts. */
export async function syncPending(db: Db) {
  // the first minute belongs to the request that saved the lead
  const leads = await db.query(
    `SELECT * FROM leads WHERE crm_synced_at IS NULL AND crm_refusals < $1 AND created_at < now() - interval '1 minute'
     ORDER BY crm_refusals, id LIMIT $2`,
    [MAX_REFUSALS, BATCH],
  );
  const orders = await db.query(
    `SELECT * FROM payment_orders WHERE crm_status IS DISTINCT FROM status AND crm_refusals < $1
     ORDER BY crm_refusals, created_at LIMIT $2`,
    [MAX_REFUSALS, BATCH - leads.rows.length],
  );
  const work = [...leads.rows.map((row) => ['lead', row] as const), ...orders.rows.map((row) => ['order', row] as const)];
  let done = 0;
  for (const [kind, row] of work) {
    if (!(await send(db, kind, row))) break; // the CRM is down: try again on the next run
    done++;
  }
  const { rows } = await db.query(
    `SELECT (SELECT count(*) FROM leads WHERE crm_synced_at IS NULL)::int
          + (SELECT count(*) FROM payment_orders WHERE crm_status IS DISTINCT FROM status)::int AS waiting`,
  );
  return { processed: done, waiting: rows[0].waiting as number };
}
