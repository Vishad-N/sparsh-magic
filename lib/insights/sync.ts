/**
 * The insights job: mirrors the CRM into the website's database, judges every lead and writes changed
 * journey fields back. Server only. All rules are in journey.ts; this file is the I/O.
 * Relative imports, so crm-runtime/verify.mjs can compile it and run it against a broken CRM.
 */
import { randomUUID } from 'node:crypto';
import type { Db } from '../payments/store';
import { toMs } from './clock';
import { judgeLeads, RULE_MOVE } from './journey';
import type { CampaignPlan, Journey, MirrorLead, Touch } from './types';

/** Twenty allows 100 requests a minute and crm-sync can use about 80. */
const REQUEST_BUDGET = 40;
const PAGE = 200;
const PUSH_BATCH = 60;
const PUSH_BATCHES = 3;
/** Requests kept back from reading, so a long read cannot leave nothing for writing. */
const RESERVED = PUSH_BATCHES * 2;
const OVERLAP = 2 * 60_000;

export type SyncOptions = { url: string; key: string; siteKey?: string; fetch?: typeof fetch; now?: Date };
export type SyncResult =
  | { ok: true; skipped: true }
  | { ok: true; leads: number; changed: number; timeline: number; deleted: number; pushed: number; waiting: number; requests: number }
  /** `config`: the CRM refused the request, so waiting will not help */
  | { ok: false; reason: string; config: boolean; requests: number };

/** An outage, a rate limit or a spent budget: stop here and carry on next run. */
class Stop extends Error {
  constructor(message: string, readonly config = false) {
    super(message);
  }
}

type Api = ReturnType<typeof client>;

function client({ url, key, siteKey, fetch: send = fetch }: SyncOptions) {
  const base = `${url.replace(/\/+$/, '')}/rest/`;
  const deadline = Date.now() + 45_000;
  const api = {
    used: 0,
    async call(path: string, body?: unknown, reserve = 0): Promise<any> {
      if (api.used >= REQUEST_BUDGET - reserve) throw new Stop('request budget used up; the rest goes next run');
      const left = deadline - Date.now();
      if (left <= 0) throw new Stop('out of time; the rest goes next run');
      api.used++;
      const name = path.split('?')[0];
      let res: Response;
      let json: any;
      try {
        res = await send(base + path, {
          method: body ? 'POST' : 'GET',
          headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...(siteKey && { 'X-Site-Key': siteKey }) },
          body: body ? JSON.stringify(body) : undefined,
          cache: 'no-store',
          signal: AbortSignal.timeout(Math.min(left, 15_000)),
        });
        if (!res.ok) {
          // a 4xx is a wrong key, address, permission or missing field; 408 and 429 pass by themselves
          const config = res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429;
          throw new Stop(`CRM ${name} responded ${res.status}: ${(await res.text()).slice(0, 200)}`, config);
        }
        json = await res.json();
      } catch (err) {
        if (err instanceof Stop) throw err;
        throw new Stop(`CRM ${name} could not be reached (${(err as any)?.cause?.code ?? (err as Error).message})`);
      }
      return json;
    },
  };
  return api;
}

const getState = async (db: Db, key: string): Promise<any> => (await db.query('SELECT value FROM insight_state WHERE key = $1', [key])).rows[0]?.value;
const setState = (db: Db, key: string, value: unknown) =>
  db.query(
    `INSERT INTO insight_state (key, value) VALUES ($1, $2::jsonb)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, JSON.stringify(value)],
  );

/** Reads every record changed since the saved cursor, saving the cursor after each page. */
async function readChanged(db: Db, api: Api, object: string, filter: string, cursorKey: string, save: (rows: any[]) => Promise<unknown>) {
  const cursor = toMs((await getState(db, cursorKey))?.at);
  const filters = [filter, cursor === null ? '' : `updatedAt[gte]:"${new Date(cursor - OVERLAP).toISOString()}"`].filter(Boolean).join(',');
  const query = `${object}?limit=${PAGE}&depth=0&order_by=updatedAt${filters ? `&filter=${encodeURIComponent(filters)}` : ''}`;
  let after = '';
  let count = 0;
  let latest = cursor ?? 0;
  for (;;) {
    const page = await api.call(query + after, undefined, RESERVED);
    const rows: any[] = page.data[object];
    if (rows.length) {
      await save(rows);
      count += rows.length;
      latest = Math.max(latest, ...rows.map((r) => toMs(r.updatedAt) ?? 0));
      await setState(db, cursorKey, { at: new Date(latest).toISOString() });
    }
    if (!page.pageInfo?.hasNextPage) return count;
    after = `&starting_after=${encodeURIComponent(page.pageInfo.endCursor)}`;
  }
}

const saveLeads = (db: Db, rows: MirrorLead[]) =>
  db.query(
    `INSERT INTO crm_leads (id, data, updated_at)
     SELECT (r->>'id')::uuid, r, (r->>'updatedAt')::timestamptz FROM jsonb_array_elements($1::jsonb) r
     ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = EXCLUDED.updated_at`,
    [JSON.stringify(rows)],
  );

const toTouch = (r: any): Touch => ({
  id: r.id,
  lead_id: r.targetWebsiteLeadId,
  at: r.happensAt ?? r.createdAt,
  member_id: r.workspaceMemberId || null,
  // the rule stamps ruleQualifiedAt only when it takes a lead from New to Qualified
  kind: r.linkedRecordId
    ? 'linked'
    : r.properties?.diff?.ruleQualifiedAt?.after && r.properties.diff.stage?.after === 'QUALIFIED'
      ? RULE_MOVE
      : (r.timelineActivityTypeSnapshot?.name ?? r.name ?? 'other'),
  stage_from: r.properties?.diff?.stage?.before || null,
  stage_to: r.properties?.diff?.stage?.after || null,
});

const saveTouches = (db: Db, rows: any[]) =>
  db.query(
    `INSERT INTO crm_touches (id, lead_id, at, member_id, kind, stage_from, stage_to)
     SELECT * FROM jsonb_to_recordset($1::jsonb)
       AS t(id uuid, lead_id uuid, at timestamptz, member_id uuid, kind text, stage_from text, stage_to text)
     ON CONFLICT (id) DO UPDATE SET lead_id = EXCLUDED.lead_id, at = EXCLUDED.at, member_id = EXCLUDED.member_id,
       kind = EXCLUDED.kind, stage_from = EXCLUDED.stage_from, stage_to = EXCLUDED.stage_to`,
    [JSON.stringify(rows.map(toTouch))],
  );

/** Drops mirror rows the CRM no longer has. Only ever after a complete read of its ids. */
async function removeDeleted(db: Db, api: Api): Promise<number> {
  const { totalCount } = await api.call('websiteLeads?limit=1&depth=0', undefined, RESERVED);
  const mirrored: number = (await db.query('SELECT count(*)::int AS n FROM crm_leads')).rows[0].n;
  if (totalCount === mirrored) return 0;

  const ids: string[] = [];
  let after = '';
  for (;;) {
    const page = await api.call(`websiteLeads?limit=${PAGE}&depth=0${after}`, undefined, RESERVED);
    ids.push(...page.data.websiteLeads.map((l: any) => l.id));
    if (!page.pageInfo?.hasNextPage) break;
    after = `&starting_after=${encodeURIComponent(page.pageInfo.endCursor)}`;
  }
  const { rows } = await db.query('DELETE FROM crm_leads WHERE NOT (id = ANY($1::uuid[])) RETURNING id', [ids]);
  // the CRM has a lead the cursor passed by: read everything again next run
  if (ids.length > mirrored - rows.length) await db.query(`DELETE FROM insight_state WHERE key = 'cursor_leads'`);
  return rows.length;
}

const timeFields = ['submittedAt', 'contactDueAt', 'firstContactedAt', 'lastFollowUpAt'];
const comparable = (field: string, value: any): string | number | null => {
  if (field === 'journeyIssues') return [...(value ?? [])].sort().join();
  if (timeFields.includes(field)) return toMs(value);
  return value === '' || value === undefined ? null : value;
};

/** The fields of one lead that the job owns and that differ from what the CRM has. */
function changes(lead: MirrorLead, j: Journey, now: number): Record<string, unknown> {
  const want: Record<string, unknown> = {
    contactDueAt: j.contactDueAt,
    firstContactSource: j.contactSource,
    lastFollowUpAt: j.lastFollowUpAt,
    responseHours: j.responseHours === null ? null : Math.round(j.responseHours * 10) / 10,
    journeyStatus: j.status,
    journeyIssues: j.issues,
  };
  // never over a time typed by hand, including one in the future that does not count yet
  if (j.contactSource !== 'BY_HAND' && !(j.firstContactAt === null && (toMs(lead.firstContactedAt) ?? 0) > now)) {
    want.firstContactedAt = j.firstContactAt;
  }
  if (!lead.campaignPlanId && j.assignPlanId) want.campaignPlanId = j.assignPlanId;
  if (!lead.submittedAt) want.submittedAt = j.start;
  if (!lead.formType) want.formType = 'OTHER';
  return Object.fromEntries(Object.entries(want).filter(([f, v]) => comparable(f, v) !== comparable(f, (lead as any)[f])));
}

async function judgeAndPush(db: Db, api: Api, plans: CampaignPlan[], now: Date) {
  const { rows } = await db.query('SELECT id, data, journey, pushed_contact FROM crm_leads');
  const touches: Touch[] = (await db.query('SELECT * FROM crm_touches')).rows;
  const { journeys, warnings } = judgeLeads({
    leads: rows.map((r) => r.data),
    plans,
    touches,
    previous: Object.fromEntries(rows.map((r) => [r.id, { journey: r.journey, pushedContact: r.pushed_contact }])),
    now,
  });
  await db.query(
    `UPDATE crm_leads c SET journey = j.value FROM jsonb_each($1::jsonb) j WHERE c.id = j.key::uuid`,
    [JSON.stringify(journeys)],
  );
  await setState(db, 'warnings', warnings);

  const due = rows
    .filter((r) => journeys[r.id])
    .map((r) => ({ lead: r.data as MirrorLead, journey: journeys[r.id] as Journey }))
    .filter((d) => Object.keys(changes(d.lead, d.journey, now.getTime())).length);

  let pushed = 0;
  for (let i = 0; i < due.length && i < PUSH_BATCH * PUSH_BATCHES; i += PUSH_BATCH) {
    const batch = due.slice(i, i + PUSH_BATCH);
    // read again just before writing: an upsert must not bring back a deleted lead,
    // and a time staff typed during this run must not be overwritten
    const filter = encodeURIComponent(`id[in]:[${batch.map((d) => `"${d.lead.id}"`).join(',')}]`);
    const fresh = new Map<string, MirrorLead>(
      (await api.call(`websiteLeads?limit=${PUSH_BATCH}&depth=0&filter=${filter}`)).data.websiteLeads.map((l: MirrorLead) => [l.id, l]),
    );
    const send: Record<string, unknown>[] = [];
    for (const { lead, journey } of batch) {
      const current = fresh.get(lead.id);
      if (!current) continue;
      const changed = changes(current, journey, now.getTime());
      if (toMs(current.firstContactedAt) !== toMs(lead.firstContactedAt)) {
        delete changed.firstContactedAt;
        delete changed.firstContactSource;
      }
      if (Object.keys(changed).length) send.push({ id: lead.id, ...changed });
    }
    if (!send.length) continue;
    await api.call('batch/websiteLeads?upsert=true&depth=0', send);
    pushed += send.length;
    // the mirror now matches the CRM; pushed_contact only moves for a contact time actually sent
    await db.query(
      `UPDATE crm_leads c SET data = c.data || (s - 'id'),
         pushed_contact = CASE WHEN s ? 'firstContactedAt' THEN (s->>'firstContactedAt')::timestamptz ELSE c.pushed_contact END
       FROM jsonb_array_elements($1::jsonb) s WHERE c.id = (s->>'id')::uuid`,
      [JSON.stringify(send)],
    );
  }
  return { leads: rows.length, pushed, waiting: Math.max(0, due.length - PUSH_BATCH * PUSH_BATCHES) };
}

async function run(db: Db, api: Api, now: Date) {
  const plans: CampaignPlan[] = (await api.call('campaignPlans?limit=200&depth=0')).data.campaignPlans;
  await setState(db, 'plans', plans);
  const members = (await api.call('workspaceMembers?limit=200&depth=0')).data.workspaceMembers;
  await setState(
    db,
    'members',
    members.map((m: any) => ({ id: m.id, name: `${m.name?.firstName ?? ''} ${m.name?.lastName ?? ''}`.trim() })),
  );

  const changed = await readChanged(db, api, 'websiteLeads', '', 'cursor_leads', (rows) => saveLeads(db, rows));
  const deleted = await removeDeleted(db, api);
  // judging needs the whole history, so any stop above or here leaves the CRM's fields as they are
  const timeline = await readChanged(db, api, 'timelineActivities', 'targetWebsiteLeadId[is]:NOT_NULL', 'cursor_timeline', (rows) =>
    saveTouches(db, rows),
  );
  const result = await judgeAndPush(db, api, plans, now);
  await setState(db, 'last_sync', { at: now.toISOString() });
  return { ...result, changed, timeline, deleted };
}

export async function syncInsights(db: Db, options: SyncOptions): Promise<SyncResult> {
  const token = randomUUID();
  const lock = await db.query(
    `INSERT INTO insight_state (key, value) VALUES ('lock', to_jsonb($1::text))
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
       WHERE insight_state.updated_at < now() - interval '2 minutes'
     RETURNING key`,
    [token],
  );
  if (!lock.rows.length) return { ok: true, skipped: true };
  const api = client(options);
  try {
    const result = await run(db, api, options.now ?? new Date());
    await db.query(`DELETE FROM insight_state WHERE key = 'last_error'`);
    return { ok: true, ...result, requests: api.used };
  } catch (err) {
    if (!(err instanceof Stop)) throw err;
    console.error('[insights]', err.message);
    await setState(db, 'last_error', { at: new Date().toISOString(), reason: err.message });
    return { ok: false, reason: err.message, config: err.config, requests: api.used };
  } finally {
    await db.query(`DELETE FROM insight_state WHERE key = 'lock' AND value = to_jsonb($1::text)`, [token]);
  }
}
