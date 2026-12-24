/**
 * Copies website leads into Twenty CRM (https://twenty.com) over its REST API. Server only.
 *
 * Each submission finds or creates a Person, adds a Note with everything the visitor sent and,
 * for sales enquiries, an Opportunity in the NEW stage.
 * Does nothing unless TWENTY_API_URL and TWENTY_API_KEY are set.
 */

export type CrmLead = {
  name: string;
  phone: string;
  email: string;
  /** e.g. "PBTaaS contact" */
  title: string;
  /** false for career applications and feedback, which are not sales enquiries */
  sales: boolean;
  details: [string, unknown][];
};

export const crmConfigured = () => Boolean(process.env.TWENTY_API_URL && process.env.TWENTY_API_KEY);

async function call(path: string, body?: unknown): Promise<any> {
  const res = await fetch(`${process.env.TWENTY_API_URL!.replace(/\/+$/, '')}/rest/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${process.env.TWENTY_API_KEY}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    // the visitor is waiting on this request
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`Twenty ${path.split('?')[0]} responded ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()).data;
}

/** Splits a typed number into Twenty's fields. A bare 10-digit number is taken as Indian. */
function phones(raw: string) {
  let digits = raw.replace(/\D/g, '');
  const indian = digits.length === 10 || (digits.length === 12 && digits.startsWith('91')) || (digits.length === 11 && digits.startsWith('0'));
  if (indian) digits = digits.slice(-10);
  return {
    primaryPhoneNumber: digits,
    primaryPhoneCallingCode: indian ? '+91' : '',
    primaryPhoneCountryCode: indian ? 'IN' : '',
  };
}

async function findPerson(field: string, value: string): Promise<string | undefined> {
  const data = await call(`people?limit=1&filter=${encodeURIComponent(`${field}[eq]:${JSON.stringify(value)}`)}`);
  return data.people[0]?.id;
}

async function findOrCreatePerson(lead: CrmLead): Promise<string> {
  const phone = phones(lead.phone);
  const email = lead.email.toLowerCase();
  const existing =
    (await findPerson('phones.primaryPhoneNumber', phone.primaryPhoneNumber)) ??
    (email ? await findPerson('emails.primaryEmail', email) : undefined);
  if (existing) return existing;

  const [firstName, ...rest] = lead.name.split(/\s+/);
  const person = {
    name: { firstName, lastName: rest.join(' ') },
    ...(email && { emails: { primaryEmail: email } }),
  };
  try {
    return (await call('people', { ...person, phones: phone })).createPerson.id;
  } catch (err) {
    // Twenty rejects numbers it cannot validate; the number is still in the note.
    console.warn('[crm] person rejected with phone, retrying without', err);
    return (await call('people', person)).createPerson.id;
  }
}

/** Returns true when the lead reached the CRM. Never throws. */
export async function sendToCrm(lead: CrmLead): Promise<boolean> {
  if (!crmConfigured()) return false;
  try {
    const personId = await findOrCreatePerson(lead);
    const opportunityId: string | undefined = lead.sales
      ? (await call('opportunities', { name: `${lead.title}: ${lead.name}`, stage: 'NEW', pointOfContactId: personId })).createOpportunity.id
      : undefined;

    const markdown = [['Phone', lead.phone], ['Email', lead.email], ...lead.details]
      .filter(([, v]) => v !== undefined && v !== null && String(v).trim())
      .map(([k, v]) => `**${k}:** ${typeof v === 'object' ? JSON.stringify(v) : String(v)}`)
      .join('\n\n');
    const noteId: string = (await call('notes', { title: `Website: ${lead.title}`, bodyV2: { markdown } })).createNote.id;
    await call('noteTargets', { noteId, targetPersonId: personId });
    if (opportunityId) await call('noteTargets', { noteId, targetOpportunityId: opportunityId });
    return true;
  } catch (err) {
    console.error('[crm] delivery failed', err);
    return false;
  }
}
