/**
 * Sends one website submission to Twenty CRM over its REST API. Server only.
 *
 * Each submission becomes one "Website Lead" record, linked to a Person (found by phone or email,
 * otherwise created). `submissionId` is unique in Twenty, so sending the same submission again
 * updates its record instead of adding a second one.
 */

export type CrmLead = {
  submissionId: string;
  name: string;
  phone: string;
  email: string;
  business: string;
  city: string;
  formType: string;
  product: string;
  leadPlan: string;
  paymentStatus?: string;
  details: string;
  submittedAt: string;
  /** left out when unknown, so a resend cannot overwrite what staff chose */
  industry?: string;
  trafficSource?: string;
  trafficMedium?: string;
  utmCampaign?: string;
};

/** `rejected` means Twenty refused the data itself; anything else is worth retrying later. */
export class CrmError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
  get rejected() {
    return [400, 409, 422].includes(this.status);
  }
}

export const crmConfigured = () => Boolean(process.env.TWENTY_API_URL && process.env.TWENTY_API_KEY);

async function call(path: string, signal: AbortSignal, body?: unknown): Promise<any> {
  const res = await fetch(`${process.env.TWENTY_API_URL!.replace(/\/+$/, '')}/rest/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${process.env.TWENTY_API_KEY}`,
      'Content-Type': 'application/json',
      // only needed when the CRM is locked to your team (guide, step 9)
      ...(process.env.TWENTY_SITE_KEY && { 'X-Site-Key': process.env.TWENTY_SITE_KEY }),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal,
  });
  if (!res.ok) throw new CrmError(`Twenty ${path.split('?')[0]} responded ${res.status}: ${(await res.text()).slice(0, 300)}`, res.status);
  return (await res.json()).data;
}

/** Ten digits, or ten digits after 0 / 91, is an Indian number. Anything else keeps its country code. */
function parsePhone(raw: string) {
  const digits = raw.replace(/\D/g, '');
  const indian = /^(?:0|91)?(\d{10})$/.exec(digits)?.[1];
  if (indian && (!raw.startsWith('+') || digits.startsWith('91'))) {
    return { national: indian, phones: { primaryPhoneNumber: indian, primaryPhoneCallingCode: '+91', primaryPhoneCountryCode: 'IN' } };
  }
  return { national: undefined, phones: { primaryPhoneNumber: `+${digits}` } };
}

async function findPerson(field: string, value: string, signal: AbortSignal): Promise<string | undefined> {
  const data = await call(`people?limit=1&filter=${encodeURIComponent(`${field}[eq]:${JSON.stringify(value)}`)}`, signal);
  return data.people[0]?.id;
}

async function findOrCreatePerson(lead: CrmLead, signal: AbortSignal): Promise<string | undefined> {
  const { national, phones } = parsePhone(lead.phone);
  const email = lead.email.toLowerCase();
  const existing =
    (national && (await findPerson('phones.primaryPhoneNumber', national, signal))) ||
    (email && (await findPerson('emails.primaryEmail', email, signal)));
  if (existing) return existing;

  const [firstName, ...rest] = lead.name.trim().split(/\s+/);
  const person = { name: { firstName, lastName: rest.join(' ') }, ...(email && { emails: { primaryEmail: email } }) };
  // Twenty refuses numbers it cannot validate. The number as typed is always on the lead itself.
  for (const body of [{ ...person, phones }, person]) {
    try {
      return (await call('people', signal, body)).createPerson.id;
    } catch (err) {
      if (!(err instanceof CrmError && err.rejected)) throw err;
      console.warn('[crm] person refused:', err.message);
    }
  }
  return undefined;
}

/**
 * A later change to a submission that was already delivered. Only these fields are sent, so staff edits stay.
 * A record that is no longer in the CRM is left alone: an upsert would make a new one with no name.
 */
export async function updateLead(update: Pick<CrmLead, 'submissionId' | 'paymentStatus' | 'details'>, timeout = 15_000): Promise<void> {
  const signal = AbortSignal.timeout(timeout);
  const filter = encodeURIComponent(`submissionId[eq]:${JSON.stringify(update.submissionId)}`);
  const data = await call(`websiteLeads?limit=1&filter=${filter}`, signal);
  if (!data.websiteLeads.length) return console.warn(`[crm] ${update.submissionId} is no longer in the CRM; the change was not sent`);
  await call('websiteLeads?upsert=true', signal, update);
}

/** Throws when the lead did not reach the CRM. */
export async function pushLead(lead: CrmLead, timeout = 15_000): Promise<void> {
  const signal = AbortSignal.timeout(timeout);
  const personId = await findOrCreatePerson(lead, signal);
  // `stage` is left out on purpose: Twenty starts it at New, and a resend must not undo the sales team's work.
  await call('websiteLeads?upsert=true', signal, { ...lead, ...(personId && { personId }) });
}
