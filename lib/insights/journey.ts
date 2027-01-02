/** Campaign plan and journey rules. Pure: the same input always gives the same answer. */
import { addWorking, allDaysOff, DAY, HOUR, istDayNumber, istDayStart, toMs, workingMs } from './clock';
import type { CampaignPlan, ContactSource, IssueCode, Journey, JudgeInput, JudgeResult, MirrorLead, Time, Touch, UnmeasuredReason } from './types';

export const ISSUE_LABELS: Record<IssueCode, string> = {
  NO_CONTACT: 'Not contacted in time',
  LATE_CONTACT: 'Contacted late',
  LOST_UNCONTACTED: 'Lost without contact',
  NOT_QUALIFIED: 'Not qualified or closed in time',
  LATE_QUALIFY: 'Qualified or closed late',
  STALLED: 'Went quiet',
  SKIPPED_STEP: 'Skipped a step',
  MOVED_BACK: 'Moved backwards',
};

export const REASON_LABELS: Record<UnmeasuredReason, string> = {
  NOT_SALES: 'Not a sales lead',
  PAID_ONLINE: 'Paid online',
  BEFORE_PLAN: 'Before the plan started',
  REPEAT: 'Repeat enquiry',
};

/** Used when the CRM has no default plan. It has no start date, so no lead is "before the plan". */
export const SEED_PLAN: CampaignPlan = {
  id: '',
  name: 'Default journey (assumed definition)',
  isDefaultPlan: true,
  campaignStatus: 'ACTIVE',
  contactWithinHours: 24,
  qualifyWithinDays: 7,
  maxQuietDays: 3,
  repeatWithinDays: 7,
  daysOff: ['SUN'],
  strictOrder: false,
};

/** The kind of a stage move the CRM's company-size rule made. Nobody spoke to the lead: it is no contact and no follow-up. */
export const RULE_MOVE = 'rule_move';

export const NOT_SALES_FORMS = ['CAREER', 'FEEDBACK'];
const RANK: Record<string, number> = { NEW: 0, CONTACTED: 1, QUALIFIED: 2, WON: 3 };
const CONTACTED_STAGES = ['CONTACTED', 'QUALIFIED', 'WON'];
const QUALIFIED_STAGES = ['QUALIFIED', 'WON', 'LOST'];
const CLOSED_STAGES = ['WON', 'LOST'];

/** A check's number, or null when the field is empty (which switches the check off). Capped so a typing slip cannot hang the job. */
const rule = (value: number | null | undefined) => (typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.min(value, 100_000) : null);
const iso = (ms: number | null) => (ms === null ? null : new Date(ms).toISOString());

const isMove = (t: Touch) => Boolean(t.stage_from && t.stage_to && t.stage_from !== t.stage_to);
const isRuleMove = (t: Touch) => t.kind === RULE_MOVE;
// the CRM records a rule's move under whoever typed the numbers, so member_id alone does not tell
const isFollowUp = (t: Touch) => Boolean(t.member_id) && !isRuleMove(t) && (isMove(t) || t.kind === 'linked');
const stageOf = (lead: MirrorLead) => lead.stage || 'NEW';

type Prepared = { lead: MirrorLead; start: number; plan: CampaignPlan; source: Journey['planSource'] };
type At = Touch & { ms: number };

function planPicker(plans: CampaignPlan[], warnings: Set<string>) {
  const byId = new Map(plans.map((p) => [p.id, p]));
  const age = (p: CampaignPlan) => toMs(p.createdAt) ?? Number.MAX_SAFE_INTEGER;
  const defaults = plans.filter((p) => p.isDefaultPlan).sort((a, b) => age(a) - age(b) || a.id.localeCompare(b.id));
  if (!defaults.length) warnings.add('No Campaign Plan is marked "Use when a lead has no campaign". The built-in assumed rules are used.');
  if (defaults.length > 1) warnings.add(`${defaults.length} Campaign Plans are marked as the default. The oldest, "${defaults[0].name}", is used.`);
  for (const p of plans) {
    if (allDaysOff(p.daysOff)) warnings.add(`Campaign Plan "${p.name}" has all seven days off, so no day is treated as off.`);
  }

  return (lead: MirrorLead, start: number): { plan: CampaignPlan; source: Journey['planSource'] } => {
    const own = lead.campaignPlanId ? byId.get(lead.campaignPlanId) : undefined;
    if (own) return { plan: own, source: 'lead' };

    const tag = lead.utmCampaign?.trim().toLowerCase();
    if (tag) {
      const matches = plans.filter((p) => {
        if (p.utmKey?.trim().toLowerCase() !== tag) return false;
        if (p.campaignStatus === 'PAUSED' || p.campaignStatus === 'ENDED') return false;
        const from = istDayStart(p.startsOn);
        const to = istDayStart(p.endsOn);
        return (from === null || start >= from) && (to === null || start < to + DAY);
      });
      // latest startsOn, then lowest id
      matches.sort((a, b) => (b.startsOn ?? '').localeCompare(a.startsOn ?? '') || a.id.localeCompare(b.id));
      if (matches[0]) return { plan: matches[0], source: 'utm' };
    }
    return defaults[0] ? { plan: defaults[0], source: 'default' } : { plan: SEED_PLAN, source: 'seed' };
  };
}

export function judgeLeads({ leads, plans, touches, previous = {}, now }: JudgeInput): JudgeResult {
  const nowMs = toMs(now);
  if (nowMs === null) throw new Error('judgeLeads: `now` is not a time');
  const warnings = new Set<string>();
  const pick = planPicker(plans, warnings);

  const byLead = new Map<string, At[]>();
  for (const t of touches) {
    const ms = toMs(t.at);
    if (ms === null) continue;
    if (!byLead.has(t.lead_id)) byLead.set(t.lead_id, []);
    byLead.get(t.lead_id)!.push({ ...t, ms });
  }

  const prepared: Prepared[] = leads
    .filter((lead) => !lead.deletedAt)
    .map((lead) => {
      const start = toMs(lead.submittedAt) ?? toMs(lead.createdAt) ?? nowMs;
      return { lead, start, ...pick(lead, start) };
    })
    .sort((a, b) => a.start - b.start || a.lead.id.localeCompare(b.lead.id));

  // who is measured, and which later enquiries belong to an earlier one
  const reasons = new Map<string, UnmeasuredReason>();
  const rootOf = new Map<string, string>();
  const latestRoot = new Map<string, Prepared>();
  const repeats = new Map<string, Prepared[]>();
  for (const p of prepared) {
    const { lead, plan, start } = p;
    const planStart = istDayStart(plan.startsOn);
    if (NOT_SALES_FORMS.includes(lead.formType ?? '')) reasons.set(lead.id, 'NOT_SALES');
    else if (lead.paymentStatus === 'PAID' || lead.paymentStatus === 'REFUNDED') reasons.set(lead.id, 'PAID_ONLINE');
    else if (planStart !== null && start < planStart) reasons.set(lead.id, 'BEFORE_PLAN');
    else {
      const root = lead.personId ? latestRoot.get(lead.personId) : undefined;
      const within = rule(plan.repeatWithinDays);
      if (root && within !== null && istDayNumber(start) - istDayNumber(root.start) <= within) {
        reasons.set(lead.id, 'REPEAT');
        rootOf.set(lead.id, root.lead.id);
        repeats.get(root.lead.id)!.push(p);
      } else {
        rootOf.set(lead.id, lead.id);
        repeats.set(lead.id, []);
        if (lead.personId) latestRoot.set(lead.personId, p);
      }
    }
  }

  const journeys: Record<string, Journey> = {};
  for (const p of prepared) {
    journeys[p.lead.id] = judgeOne(p, {
      reason: reasons.get(p.lead.id) ?? null,
      rootId: rootOf.get(p.lead.id) ?? null,
      repeats: repeats.get(p.lead.id) ?? [],
      byLead,
      previous,
      now: nowMs,
    });
  }
  return { journeys, warnings: [...warnings] };
}

function judgeOne(
  { lead, start, plan, source }: Prepared,
  ctx: {
    reason: UnmeasuredReason | null;
    rootId: string | null;
    repeats: Prepared[];
    byLead: Map<string, At[]>;
    previous: NonNullable<JudgeInput['previous']>;
    now: number;
  },
): Journey {
  const { reason, rootId, repeats, byLead, previous, now } = ctx;
  // `crm_leads.journey` starts as {}, which is not a result yet
  const prevOf = (id: string) => (previous[id]?.journey?.status ? previous[id].journey! : null);
  const prev = prevOf(lead.id);

  // A repeat card moved from New straight to Lost is staff throwing the duplicate away, not losing the person.
  const own = byLead.get(lead.id) ?? [];
  const others = repeats.flatMap((r) => (byLead.get(r.lead.id) ?? []).filter((t) => !(t.stage_from === 'NEW' && t.stage_to === 'LOST')));
  // The same for the first card: thrown away as the duplicate while staff work a repeat card
  const contacted = (r: Prepared) =>
    CONTACTED_STAGES.includes(stageOf(r.lead)) || (byLead.get(r.lead.id) ?? []).some((t) => CONTACTED_STAGES.includes(t.stage_to!));
  const discard = (t: Touch) => t.stage_from === 'NEW' && t.stage_to === 'LOST';
  const discarded = stageOf(lead) === 'LOST' && own.some(discard) && repeats.some(contacted);
  const events = [...(discarded ? own.filter((t) => !discard(t)) : own), ...others]
    .filter((t) => t.ms >= start)
    .sort((a, b) => a.ms - b.ms || a.id.localeCompare(b.id));
  const moves = events.filter(isMove);
  const lastMove = moves[moves.length - 1];

  // where the enquiry stands now: the card that moved last, or the one that has got furthest
  const cards = [...(discarded ? [] : [lead]), ...repeats.map((r) => r.lead)];
  const worked = lastMove
    ? cards.find((c) => c.id === lastMove.lead_id)!
    : !discarded && stageOf(lead) !== 'NEW'
      ? lead
      : (cards
          .filter((c) => CONTACTED_STAGES.includes(stageOf(c)))
          .sort((a, b) => (toMs(b.updatedAt) ?? 0) - (toMs(a.updatedAt) ?? 0))[0] ?? cards[0]);
  const stage = stageOf(worked);
  /** the best time there is for a stage that has no move on record; never before S */
  const seenAt = Math.max(start, toMs(worked.updatedAt) ?? now);

  // first contact: typed by hand, then the card move, then an estimate
  let contact: number | null = null;
  let contactSource: ContactSource | null = null;
  const prevContact = toMs(prev?.firstContactAt);
  const isContactMove = (t: Touch) => isMove(t) && t.stage_from === 'NEW' && CONTACTED_STAGES.includes(t.stage_to!);
  const ruled = moves.findIndex(isRuleMove);
  // after the rule took a lead out of New, the first move a person makes to a contacted stage is the contact
  const contactMove = moves.find((t, i) => !isRuleMove(t) && (isContactMove(t) || (ruled >= 0 && i > ruled && CONTACTED_STAGES.includes(t.stage_to!))));
  /** Qualified only because the rule put it there */
  const untouched = stage === 'QUALIFIED' && Boolean(lastMove && isRuleMove(lastMove));
  /** our own estimate, found again after the mirror was rebuilt */
  const orphanEstimate = (card: MirrorLead) =>
    !prevOf(card.id) && toMs(previous[card.id]?.pushedContact) === null && card.firstContactSource === 'ESTIMATED';
  /** a card's First contacted, when a person typed it and not this job */
  const typed = (card: MirrorLead) => {
    const hand = toMs(card.firstContactedAt);
    if (hand === null || hand > now) return null;
    const before = prevOf(card.id);
    const last = toMs(before?.firstContactAt);
    if (before?.contactSource === 'BY_HAND' && hand === last) return hand;
    // a value equal to the card move is that move, even when the mirror was rebuilt and forgot it pushed it
    const move = card.id === lead.id ? contactMove : (byLead.get(card.id) ?? []).find(isContactMove);
    return hand !== toMs(previous[card.id]?.pushedContact) && hand !== last && !orphanEstimate(card) && hand !== move?.ms ? hand : null;
  };
  // the earliest one on any card of the group
  const hands = [lead, ...repeats.map((r) => r.lead)].map(typed).filter((ms): ms is number => ms !== null);
  if (hands.length) [contact, contactSource] = [Math.max(Math.min(...hands), start), 'BY_HAND'];
  else if (contactMove) [contact, contactSource] = [contactMove.ms, 'STAGE_MOVE'];
  else if (CONTACTED_STAGES.includes(stage) && !untouched) {
    const kept = prev?.contactSource === 'ESTIMATED' ? prevContact : orphanEstimate(lead) ? toMs(lead.firstContactedAt) : null;
    [contact, contactSource] = [kept ?? seenAt, 'ESTIMATED'];
  }

  const qualifyMove = moves.find((t) => QUALIFIED_STAGES.includes(t.stage_to!));
  const qualifiedEstimated = !qualifyMove && QUALIFIED_STAGES.includes(stage);
  const qualified = qualifyMove ? qualifyMove.ms : qualifiedEstimated ? ((prev?.qualifiedEstimated ? toMs(prev.qualifiedAt) : null) ?? seenAt) : null;

  const movedToClosed = lastMove && CLOSED_STAGES.includes(lastMove.stage_to!);
  const closedEstimated = !movedToClosed && CLOSED_STAGES.includes(stage);
  const closed = movedToClosed ? lastMove.ms : closedEstimated ? ((prev?.closedEstimated ? toMs(prev.closedAt) : null) ?? seenAt) : null;

  const followUps = events.filter(isFollowUp);
  const measured = reason === null;
  const daysOff = plan.daysOff ?? [];
  const contactDue = measured ? addWorking(start, (rule(plan.contactWithinHours) ?? 24) * HOUR, daysOff) : null;
  const qualifyDays = rule(plan.qualifyWithinDays);
  const qualifyDue = measured && qualifyDays !== null ? addWorking(start, qualifyDays * DAY, daysOff) : null;
  const windowEnd = contactDue === null ? null : Math.max(contactDue, qualifyDue ?? contactDue);

  const issues: IssueCode[] = [];
  const notices: IssueCode[] = [];
  let longestGap: number | null = null;
  if (contactDue !== null) {
    if (contact === null) {
      if (stage === 'LOST') issues.push('LOST_UNCONTACTED');
      else if (now > contactDue) issues.push('NO_CONTACT');
    } else {
      if (contact > contactDue) issues.push('LATE_CONTACT');
      if (qualifyDue !== null) {
        if (qualified === null) {
          if (now > qualifyDue) issues.push('NOT_QUALIFIED');
        } else if (qualified > qualifyDue) issues.push('LATE_QUALIFY');
      }

      // quiet gaps from first contact until the lead closed or now; time spent closed does not count
      const earlier = moves.filter((t) => t.ms < contact!).pop();
      let shut = Boolean(earlier && CLOSED_STAGES.includes(earlier.stage_to!));
      let last: number = contact;
      longestGap = 0;
      const gap = (to: number) => {
        longestGap = Math.max(longestGap!, workingMs(last, to, daysOff) / DAY);
      };
      for (const t of events) {
        if (t.ms < contact) continue;
        const closes = isMove(t) && CLOSED_STAGES.includes(t.stage_to!);
        const reopens = shut && isMove(t) && !closes;
        if (!isFollowUp(t) && !closes && !reopens) continue;
        if (!shut) gap(t.ms);
        last = t.ms;
        if (isMove(t)) shut = closes;
      }
      if (!shut) gap(closedEstimated ? closed! : now);
      const quiet = rule(plan.maxQuietDays);
      if (quiet !== null && longestGap > quiet) issues.push('STALLED');
    }

    const order: IssueCode[] = [];
    const first = moves.find((t) => t.stage_from === 'NEW');
    if (first && !isRuleMove(first) && ['QUALIFIED', 'WON'].includes(first.stage_to!)) order.push('SKIPPED_STEP');
    // marking a rule-qualified lead Contacted after calling it is not a step back
    const afterRule = (t: At, i: number) => t.stage_to === 'CONTACTED' && i > 0 && isRuleMove(moves[i - 1]);
    if (moves.some((t, i) => RANK[t.stage_to!] < RANK[t.stage_from!] && !afterRule(t, i))) order.push('MOVED_BACK');
    (plan.strictOrder ? issues : notices).push(...order);
  }

  const status = !measured ? 'NOT_MEASURED' : issues.length ? 'BREACHED' : now >= windowEnd! && contact !== null ? 'FOLLOWED' : 'IN_PROGRESS';

  return {
    leadId: lead.id,
    planId: source === 'seed' ? null : plan.id,
    planName: plan.name,
    planSource: source,
    assignPlanId: source === 'utm' && !lead.campaignPlanId && reason !== 'NOT_SALES' ? plan.id : null,
    start: iso(start)!,
    contactDueAt: iso(contactDue),
    qualifyDueAt: iso(qualifyDue),
    windowEnd: iso(windowEnd),
    firstContactAt: iso(contact),
    contactSource,
    qualifiedAt: iso(qualified),
    qualifiedEstimated,
    closedAt: iso(closed),
    closedEstimated,
    longestGapDays: longestGap,
    lastFollowUpAt: iso(followUps.length ? followUps[followUps.length - 1].ms : null),
    responseHours: measured && contact !== null && contactSource !== 'ESTIMATED' ? (contact - start) / HOUR : null,
    status,
    reason,
    issues,
    notices,
    rootId,
    ...(discarded && { workedId: worked.id }),
    judgedAt: iso(now)!,
  };
}

/**
 * Compliance rate = followed / (followed + not followed), over leads whose whole window has passed.
 * Leads not yet due are left out even if they have already failed. rate is null when nothing is due.
 */
export function complianceRate(journeys: Pick<Journey, 'status' | 'windowEnd'>[], now: Time) {
  const nowMs = toMs(now)!;
  let followed = 0;
  let breached = 0;
  let inProgress = 0;
  let failedEarly = 0;
  let notMeasured = 0;
  for (const j of journeys) {
    const due = (toMs(j.windowEnd) ?? Infinity) <= nowMs;
    if (j.status === 'IN_PROGRESS') inProgress++;
    else if (j.status !== 'FOLLOWED' && j.status !== 'BREACHED') notMeasured++;
    else if (!due) failedEarly++;
    else if (j.status === 'FOLLOWED') followed++;
    else breached++;
  }
  const judged = followed + breached;
  return { followed, breached, judged, rate: judged ? followed / judged : null, inProgress, failedEarly, notMeasured };
}

/** Contacted by the deadline / all leads whose contact deadline has passed. rate is null when none has. */
export function contactedInTime(journeys: Pick<Journey, 'status' | 'contactDueAt' | 'firstContactAt'>[], now: Time) {
  const nowMs = toMs(now)!;
  let inTime = 0;
  let due = 0;
  for (const j of journeys) {
    const deadline = toMs(j.contactDueAt);
    if (j.status === 'NOT_MEASURED' || deadline === null || deadline > nowMs) continue;
    due++;
    const contact = toMs(j.firstContactAt);
    if (contact !== null && contact <= deadline) inTime++;
  }
  return { inTime, due, rate: due ? inTime / due : null };
}
