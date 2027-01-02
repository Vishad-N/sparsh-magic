// npm run test:insights. No network, no database. Expected values are worked out by hand in the comments.
const { test } = require('node:test');
const assert = require('node:assert');

const clock = require('../.test-build-insights/insights/clock.js');
const { judgeLeads, complianceRate, contactedInTime } = require('../.test-build-insights/insights/journey.js');

/** 'YYYY-MM-DD HH:mm' in India, as epoch ms. */
const ist = (s) => Date.parse(`${s.replace(' ', 'T')}:00+05:30`);
const iso = (s) => new Date(ist(s)).toISOString();
const H = 3_600_000;

// December 2026: Mon 7, Tue 8 ... Sat 12, Sun 13, Mon 14, Tue 15 ... Fri 25, Sat 26, Sun 27, Mon 28, Tue 29.

// ------------------------------------------------------------------ clock

test('clock: the three examples in the plan (24 h, Sunday off)', () => {
  assert.equal(clock.addWorking(ist('2026-12-25 10:00'), 24 * H, ['SUN']), ist('2026-12-26 10:00'));
  assert.equal(clock.addWorking(ist('2026-12-26 18:00'), 24 * H, ['SUN']), ist('2026-12-28 18:00'));
  assert.equal(clock.addWorking(ist('2026-12-27 10:00'), 24 * H, ['SUN']), ist('2026-12-29 00:00'));
});

test('clock: workingMs skips the day off', () => {
  // Sat 18:00 to midnight = 6 h, Sunday nothing, Monday 00:00 to 09:00 = 9 h
  assert.equal(clock.workingMs(ist('2026-12-26 18:00'), ist('2026-12-28 09:00'), ['SUN']), 15 * H);
  assert.equal(clock.workingMs(ist('2026-12-27 01:00'), ist('2026-12-27 23:00'), ['SUN']), 0);
  assert.equal(clock.workingMs(ist('2026-12-28 09:00'), ist('2026-12-26 18:00'), ['SUN']), 0);
  assert.equal(clock.workingMs(ist('2026-12-26 18:00'), ist('2026-12-28 09:00'), []), 39 * H);
});

test('clock: IST midnight decides the day', () => {
  // 23:30 Saturday IST is 18:00 UTC; half an hour is left, the rest falls on Monday
  assert.equal(clock.addWorking(ist('2026-12-26 23:30'), 1 * H, ['SUN']), ist('2026-12-28 00:30'));
  // 00:00 Sunday IST is still Saturday in UTC: it must count as Sunday
  assert.equal(clock.addWorking(ist('2026-12-27 00:00'), 0, ['SUN']), ist('2026-12-28 00:00'));
  assert.equal(clock.istDate(Date.parse('2026-12-26T18:30:00Z')), '2026-12-27');
  assert.equal(clock.istDate(Date.parse('2026-12-26T18:29:59.999Z')), '2026-12-26');
  assert.equal(clock.istDayStart('2026-12-27'), Date.parse('2026-12-26T18:30:00Z'));
  assert.equal(clock.istDayStart('2026-02-30'), null);
  assert.equal(clock.istDayStart('26-12-2026'), null);
  assert.equal(clock.istDateTime(Date.parse('2026-12-31T20:00:00Z')), '2027-01-01 01:30');
});

test('clock: all seven days off counts as none', () => {
  const all = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  assert.equal(clock.addWorking(ist('2026-12-27 10:00'), 24 * H, all), ist('2026-12-28 10:00'));
  assert.equal(clock.workingMs(ist('2026-12-26 00:00'), ist('2026-12-28 00:00'), all), 48 * H);
});

test('clock: two days off in a row', () => {
  // Fri 25 12:00 has 12 h left; Sat and Sun are off; 12 h of Monday
  assert.equal(clock.addWorking(ist('2026-12-25 12:00'), 24 * H, ['SAT', 'SUN']), ist('2026-12-28 12:00'));
});

// ------------------------------------------------------------------ journey

const PLAN = {
  id: 'p-default', name: 'Default journey (assumed definition)', createdAt: iso('2026-12-01 09:00'), isDefaultPlan: true,
  utmKey: '', campaignStatus: 'ACTIVE', startsOn: '2026-12-01', endsOn: null,
  contactWithinHours: 24, qualifyWithinDays: 7, maxQuietDays: 3, repeatWithinDays: 7, daysOff: ['SUN'], strictOrder: false,
};
// The standard lead arrives Mon 7 Dec 10:00.
// Dc = Tue 8 10:00. Dq = 168 working hours: 14 (Mon) + 120 (Tue-Sat) + 24 (Mon 14) + 10 = Tue 15 10:00.
const S = '2026-12-07 10:00';
const DC = '2026-12-08 10:00';
const DQ = '2026-12-15 10:00';
const lead = (id, over = {}) => ({
  id, createdAt: iso(S), updatedAt: iso(S), submittedAt: iso(S), stage: 'NEW', formType: 'CONTACT', ...over,
});
let n = 0;
const move = (leadId, at, from, to, member = 'm1') => ({ id: `t${++n}`, lead_id: leadId, at: iso(at), member_id: member, kind: 'stage', stage_from: from, stage_to: to });
const note = (leadId, at, member = 'm1') => ({ id: `t${++n}`, lead_id: leadId, at: iso(at), member_id: member, kind: 'linked' });
const judge = (leads, touches, now, { plans = [PLAN], previous } = {}) =>
  judgeLeads({ leads, plans, touches, previous, now: iso(now) });
const one = (over, touches, now, opts) => judge([lead('a', over)], touches, now, opts).journeys.a;

test('journey: deadlines, contact by card move, response hours', () => {
  const j = one({ stage: 'CONTACTED' }, [move('a', '2026-12-07 13:00', 'NEW', 'CONTACTED')], '2026-12-07 14:00');
  assert.equal(j.start, iso(S));
  assert.equal(j.contactDueAt, iso(DC));
  assert.equal(j.qualifyDueAt, iso(DQ));
  assert.equal(j.windowEnd, iso(DQ));
  assert.equal(j.firstContactAt, iso('2026-12-07 13:00'));
  assert.equal(j.contactSource, 'STAGE_MOVE');
  assert.equal(j.responseHours, 3);
  assert.equal(j.status, 'IN_PROGRESS');
  assert.deepEqual(j.issues, []);
  assert.equal(j.lastFollowUpAt, iso('2026-12-07 13:00'));
  assert.equal(j.planSource, 'default');
  assert.equal(j.assignPlanId, null);
  assert.equal(j.rootId, 'a');
});

test('journey: NO_CONTACT only after the deadline, not on it, not before', () => {
  assert.deepEqual(one({}, [], '2026-12-07 12:00').issues, []);
  assert.equal(one({}, [], '2026-12-07 12:00').status, 'IN_PROGRESS');
  assert.deepEqual(one({}, [], DC).issues, []);
  const late = one({}, [], '2026-12-08 10:01');
  assert.deepEqual(late.issues, ['NO_CONTACT']);
  assert.equal(late.status, 'BREACHED');
  assert.equal(late.responseHours, null);
});

test('journey: contact exactly on the deadline passes, one minute later is LATE_CONTACT', () => {
  const on = one({ stage: 'CONTACTED' }, [move('a', DC, 'NEW', 'CONTACTED')], '2026-12-08 11:00');
  assert.deepEqual(on.issues, []);
  const late = one({ stage: 'CONTACTED' }, [move('a', '2026-12-08 10:01', 'NEW', 'CONTACTED')], '2026-12-08 11:00');
  assert.deepEqual(late.issues, ['LATE_CONTACT']);
  assert.equal(late.status, 'BREACHED');
});

// contact Mon 7 12:00, then notes every second day so nothing goes quiet
const warm = [move('a', '2026-12-07 12:00', 'NEW', 'CONTACTED'), note('a', '2026-12-09 12:00'), note('a', '2026-12-11 12:00'), note('a', '2026-12-14 12:00')];

test('journey: NOT_QUALIFIED and LATE_QUALIFY, deadline itself passes', () => {
  assert.deepEqual(one({ stage: 'CONTACTED' }, warm, DQ).issues, []);
  assert.deepEqual(one({ stage: 'CONTACTED' }, warm, '2026-12-15 10:01').issues, ['NOT_QUALIFIED']);
  const onTime = one({ stage: 'QUALIFIED' }, [...warm, move('a', DQ, 'CONTACTED', 'QUALIFIED')], '2026-12-15 11:00');
  assert.deepEqual(onTime.issues, []);
  assert.equal(onTime.qualifiedAt, iso(DQ));
  assert.equal(onTime.status, 'FOLLOWED');
  const late = one({ stage: 'QUALIFIED' }, [...warm, move('a', '2026-12-15 10:01', 'CONTACTED', 'QUALIFIED')], '2026-12-15 11:00');
  assert.deepEqual(late.issues, ['LATE_QUALIFY']);
});

test('journey: FOLLOWED only once the whole window has passed', () => {
  const t = [move('a', '2026-12-07 12:00', 'NEW', 'CONTACTED'), move('a', '2026-12-08 12:00', 'CONTACTED', 'QUALIFIED')];
  assert.equal(one({ stage: 'QUALIFIED' }, [...t, ...warm.slice(1)], '2026-12-15 09:59').status, 'IN_PROGRESS');
  assert.equal(one({ stage: 'QUALIFIED' }, [...t, ...warm.slice(1)], DQ).status, 'FOLLOWED');
});

test('journey: STALLED needs more than 3 working days of quiet', () => {
  const t = [move('a', '2026-12-07 12:00', 'NEW', 'CONTACTED')];
  // Mon 12:00 to Thu 12:00 is exactly 72 working hours
  assert.deepEqual(one({ stage: 'CONTACTED' }, t, '2026-12-10 12:00').issues, []);
  const j = one({ stage: 'CONTACTED' }, t, '2026-12-10 12:01');
  assert.deepEqual(j.issues, ['STALLED']);
});

test('journey: a Sunday does not count towards quiet, and an old gap is not healed by a later note', () => {
  // contacted Fri 11 12:00; Sat, Sun(off), Mon, Tue: 72 working hours end Tue 15 12:00
  const t = [move('a', '2026-12-07 12:00', 'NEW', 'CONTACTED'), note('a', '2026-12-09 12:00'), note('a', '2026-12-11 12:00'), move('a', '2026-12-11 13:00', 'CONTACTED', 'QUALIFIED')];
  assert.ok(!one({ stage: 'QUALIFIED' }, t, '2026-12-15 13:00').issues.includes('STALLED'));
  assert.ok(one({ stage: 'QUALIFIED' }, t, '2026-12-15 13:01').issues.includes('STALLED'));
  const gap = [move('a', '2026-12-07 12:00', 'NEW', 'CONTACTED'), note('a', '2026-12-12 12:00'), move('a', '2026-12-12 13:00', 'CONTACTED', 'QUALIFIED')];
  const j = one({ stage: 'QUALIFIED' }, gap, '2026-12-12 14:00');
  assert.deepEqual(j.issues, ['STALLED']);
  // Mon 12:00 to Sat 12:00 = 5 working days
  assert.equal(j.longestGapDays, 5);
});

test('journey: a system change is not a follow-up; other fields are not follow-ups', () => {
  const t = [move('a', '2026-12-07 12:00', 'NEW', 'CONTACTED'), note('a', '2026-12-09 12:00', null), { id: 'e', lead_id: 'a', at: iso('2026-12-09 13:00'), member_id: 'm1', kind: 'edit' }];
  assert.deepEqual(one({ stage: 'CONTACTED' }, t, '2026-12-10 12:01').issues, ['STALLED']);
});

test('journey: quiet ends when the lead is closed, and closed time is not quiet after reopening', () => {
  const t = [move('a', '2026-12-07 12:00', 'NEW', 'CONTACTED'), move('a', '2026-12-08 12:00', 'CONTACTED', 'LOST')];
  const lost = one({ stage: 'LOST' }, t, '2026-12-30 12:00');
  assert.deepEqual(lost.issues, []);
  assert.equal(lost.closedAt, iso('2026-12-08 12:00'));
  assert.equal(lost.status, 'FOLLOWED');
  // reopened two weeks later: the lost fortnight does not count; quiet restarts at the reopening
  const re = [...t, move('a', '2026-12-22 12:00', 'LOST', 'CONTACTED')];
  const open = one({ stage: 'CONTACTED' }, re, '2026-12-23 12:00');
  assert.deepEqual(open.issues, []);
  assert.equal(open.closedAt, null);
  assert.equal(open.qualifiedAt, iso('2026-12-08 12:00'));
  assert.deepEqual(one({ stage: 'CONTACTED' }, re, '2026-12-25 12:01').issues, ['STALLED']);
});

test('journey: NEW to LOST is LOST_UNCONTACTED, at once, replacing NO_CONTACT', () => {
  const t = [move('a', '2026-12-07 11:00', 'NEW', 'LOST')];
  const soon = one({ stage: 'LOST' }, t, '2026-12-07 12:00');
  assert.deepEqual(soon.issues, ['LOST_UNCONTACTED']);
  assert.equal(soon.firstContactAt, null);
  assert.deepEqual(one({ stage: 'LOST' }, t, '2026-12-30 12:00').issues, ['LOST_UNCONTACTED']);
});

test('journey: NEW to WON is a skipped step: a notice, or a breach with strictOrder', () => {
  const t = [move('a', '2026-12-07 11:00', 'NEW', 'WON')];
  const soft = one({ stage: 'WON' }, t, '2026-12-30 12:00');
  assert.deepEqual(soft.issues, []);
  assert.deepEqual(soft.notices, ['SKIPPED_STEP']);
  assert.equal(soft.status, 'FOLLOWED');
  assert.equal(soft.firstContactAt, iso('2026-12-07 11:00'));
  assert.equal(soft.qualifiedAt, iso('2026-12-07 11:00'));
  assert.equal(soft.closedAt, iso('2026-12-07 11:00'));
  const strict = one({ stage: 'WON' }, t, '2026-12-30 12:00', { plans: [{ ...PLAN, strictOrder: true }] });
  assert.deepEqual(strict.issues, ['SKIPPED_STEP']);
  assert.deepEqual(strict.notices, []);
  assert.equal(strict.status, 'BREACHED');
});

test('journey: a merged timeline row NEW to QUALIFIED is only a notice by default', () => {
  const j = one({ stage: 'QUALIFIED' }, [move('a', '2026-12-07 11:00', 'NEW', 'QUALIFIED')], '2026-12-07 12:00');
  assert.deepEqual([j.issues, j.notices, j.status], [[], ['SKIPPED_STEP'], 'IN_PROGRESS']);
});

test('journey: a move made by the company-size rule is not a contact', () => {
  const rule = { ...move('a', '2026-12-07 11:00', 'NEW', 'QUALIFIED'), kind: 'rule_move' };
  const waiting = one({ stage: 'QUALIFIED' }, [rule], '2026-12-09 10:00');
  assert.deepEqual([waiting.firstContactAt, waiting.responseHours, waiting.lastFollowUpAt], [null, null, null]);
  assert.deepEqual([waiting.issues, waiting.notices], [['NO_CONTACT'], []]);
  assert.equal(waiting.qualifiedAt, iso('2026-12-07 11:00'));

  // called later, and the card marked Contacted: that is the contact, not a step back
  const called = one({ stage: 'CONTACTED' }, [rule, move('a', '2026-12-07 15:00', 'QUALIFIED', 'CONTACTED')], '2026-12-07 16:00');
  assert.deepEqual([called.firstContactAt, called.contactSource, called.notices], [iso('2026-12-07 15:00'), 'STAGE_MOVE', []]);

  const won = one({ stage: 'WON' }, [rule, move('a', '2026-12-07 15:00', 'QUALIFIED', 'WON')], '2026-12-07 16:00');
  assert.deepEqual([won.firstContactAt, won.contactSource], [iso('2026-12-07 15:00'), 'STAGE_MOVE']);
});

test('journey: MOVED_BACK counts rank drops, not moves to or from LOST', () => {
  const back = [move('a', '2026-12-07 11:00', 'NEW', 'CONTACTED'), move('a', '2026-12-07 12:00', 'CONTACTED', 'NEW')];
  assert.deepEqual(one({}, back, '2026-12-07 13:00').notices, ['MOVED_BACK']);
  assert.deepEqual(one({}, back, '2026-12-07 13:00', { plans: [{ ...PLAN, strictOrder: true }] }).issues, ['MOVED_BACK']);
  const lost = [move('a', '2026-12-07 11:00', 'NEW', 'CONTACTED'), move('a', '2026-12-07 12:00', 'CONTACTED', 'LOST'), move('a', '2026-12-07 13:00', 'LOST', 'NEW')];
  assert.deepEqual(one({}, lost, '2026-12-07 14:00').notices, []);
});

test('journey: a time typed by hand wins, even over the card move', () => {
  const j = one({ stage: 'CONTACTED', firstContactedAt: iso('2026-12-07 11:00') }, [move('a', '2026-12-08 15:00', 'NEW', 'CONTACTED')], '2026-12-08 16:00');
  assert.equal(j.contactSource, 'BY_HAND');
  assert.equal(j.firstContactAt, iso('2026-12-07 11:00'));
  assert.equal(j.responseHours, 1);
  assert.deepEqual(j.issues, []);
});

test('journey: by hand before S counts as S; in the future it is ignored; our own push is not by hand', () => {
  const early = one({ firstContactedAt: iso('2026-12-06 11:00') }, [], '2026-12-08 16:00');
  assert.equal(early.firstContactAt, iso(S));
  assert.equal(early.responseHours, 0);
  const future = one({ firstContactedAt: iso('2027-01-01 11:00') }, [], '2026-12-07 16:00');
  assert.equal(future.firstContactAt, null);
  const t = [move('a', '2026-12-07 13:00', 'NEW', 'CONTACTED')];
  const ours = one({ stage: 'CONTACTED', firstContactedAt: iso('2026-12-07 13:00') }, t, '2026-12-07 16:00', { previous: { a: { pushedContact: new Date(ist('2026-12-07 13:00')) } } });
  assert.equal(ours.contactSource, 'STAGE_MOVE');
});

test('journey: after a mirror rebuild, the pushed card-move time is not mistaken for a typed one', () => {
  const t = [move('a', '2026-12-07 13:00', 'NEW', 'CONTACTED')];
  const j = one({ stage: 'CONTACTED', firstContactedAt: iso('2026-12-07 13:00'), firstContactSource: 'STAGE_MOVE' }, t, '2026-12-07 16:00');
  assert.equal(j.contactSource, 'STAGE_MOVE');
});

test('journey: a by-hand time stays by hand on later runs', () => {
  const l = lead('a', { firstContactedAt: iso('2026-12-07 11:00') });
  const first = judge([l], [], '2026-12-07 16:00').journeys.a;
  const second = judge([l], [], '2026-12-07 17:00', { previous: { a: { journey: first, pushedContact: null } } }).journeys.a;
  assert.equal(second.contactSource, 'BY_HAND');
});

test('journey: a push that succeeded but was not recorded is still ours', () => {
  const t = [move('a', '2026-12-07 13:00', 'NEW', 'CONTACTED')];
  const first = judge([lead('a', { stage: 'CONTACTED' })], t, '2026-12-07 14:00').journeys.a;
  const second = judge([lead('a', { stage: 'CONTACTED', firstContactedAt: iso('2026-12-07 13:00') })], t, '2026-12-07 15:00', { previous: { a: { journey: first } } }).journeys.a;
  assert.equal(second.contactSource, 'STAGE_MOVE');
});

test('journey: stage without a move is Estimated from updatedAt, kept, and has no response hours', () => {
  const l = lead('a', { stage: 'CONTACTED', updatedAt: iso('2026-12-07 15:00') });
  const first = judge([l], [], '2026-12-07 16:00').journeys.a;
  assert.equal(first.contactSource, 'ESTIMATED');
  assert.equal(first.firstContactAt, iso('2026-12-07 15:00'));
  assert.equal(first.responseHours, null);
  // edited again, and our estimate is now in the CRM: it must not move
  const edited = { ...l, updatedAt: iso('2026-12-09 09:00'), firstContactedAt: first.firstContactAt, firstContactSource: 'ESTIMATED' };
  const second = judge([edited], [], '2026-12-09 10:00', { previous: { a: { journey: first, pushedContact: first.firstContactAt } } }).journeys.a;
  assert.equal(second.contactSource, 'ESTIMATED');
  assert.equal(second.firstContactAt, iso('2026-12-07 15:00'));
});

test('journey: estimated qualification time is kept too', () => {
  const l = lead('a', { stage: 'WON', updatedAt: iso('2026-12-07 15:00') });
  const first = judge([l], [], '2026-12-07 16:00').journeys.a;
  assert.equal(first.qualifiedAt, iso('2026-12-07 15:00'));
  assert.equal(first.closedAt, iso('2026-12-07 15:00'));
  const second = judge([{ ...l, updatedAt: iso('2026-12-29 09:00') }], [], '2026-12-30 10:00', { previous: { a: { journey: first } } }).journeys.a;
  assert.equal(second.qualifiedAt, iso('2026-12-07 15:00'));
  assert.deepEqual(second.issues, []);
});

test('journey: repeat enquiry worked on the newer card counts for the root', () => {
  const root = lead('a', { personId: 'x' });
  const again = lead('b', { personId: 'x', submittedAt: iso('2026-12-09 10:00'), stage: 'CONTACTED' });
  const { journeys } = judge([again, root], [move('b', '2026-12-09 11:00', 'NEW', 'CONTACTED')], '2026-12-09 12:00');
  assert.equal(journeys.b.status, 'NOT_MEASURED');
  assert.equal(journeys.b.reason, 'REPEAT');
  assert.equal(journeys.b.rootId, 'a');
  assert.equal(journeys.b.responseHours, null);
  assert.equal(journeys.b.contactDueAt, null);
  assert.equal(journeys.a.firstContactAt, iso('2026-12-09 11:00'));
  assert.deepEqual(journeys.a.issues, ['LATE_CONTACT']);
  // Mon 10:00 to Wed 11:00
  assert.equal(journeys.a.responseHours, 49);
});

test('journey: closing the duplicate card as Lost does not mark the root lost', () => {
  const root = lead('a', { personId: 'x', stage: 'CONTACTED' });
  const again = lead('b', { personId: 'x', submittedAt: iso('2026-12-07 11:00'), stage: 'LOST' });
  const t = [move('a', '2026-12-07 12:00', 'NEW', 'CONTACTED'), move('b', '2026-12-07 13:00', 'NEW', 'LOST')];
  const j = judge([root, again], t, '2026-12-07 14:00').journeys.a;
  assert.equal(j.qualifiedAt, null);
  assert.equal(j.closedAt, null);
  assert.deepEqual(j.issues, []);
});

test('journey: repeats are compared with the root, not the previous repeat', () => {
  const at = (id, s) => lead(id, { personId: 'x', submittedAt: iso(s) });
  // 7 calendar days after the root is still a repeat; 8 days starts a new group
  const { journeys } = judge([at('a', S), at('b', '2026-12-14 23:00'), at('c', '2026-12-15 01:00'), at('d', '2026-12-20 10:00')], [], '2026-12-21 10:00');
  assert.deepEqual(['a', 'b', 'c', 'd'].map((i) => journeys[i].rootId), ['a', 'a', 'c', 'c']);
});

test('journey: leads with no person are never grouped; empty repeat field switches grouping off', () => {
  const two = [lead('a'), lead('b', { submittedAt: iso('2026-12-07 11:00') })];
  assert.equal(judge(two, [], '2026-12-07 12:00').journeys.b.status, 'IN_PROGRESS');
  const same = two.map((l) => ({ ...l, personId: 'x' }));
  assert.equal(judge(same, [], '2026-12-07 12:00', { plans: [{ ...PLAN, repeatWithinDays: null }] }).journeys.b.rootId, 'b');
});

test('journey: a lead typed into the CRM starts at createdAt', () => {
  const j = one({ submittedAt: null, createdAt: iso('2026-12-07 09:00') }, [], '2026-12-07 12:00');
  assert.equal(j.start, iso('2026-12-07 09:00'));
  assert.equal(j.contactDueAt, iso('2026-12-08 09:00'));
});

test('journey: not measured, in the order of the plan', () => {
  const r = (over) => one(over, [], '2026-12-30 12:00');
  for (const formType of ['CAREER', 'FEEDBACK']) assert.equal(r({ formType, paymentStatus: 'PAID' }).reason, 'NOT_SALES');
  for (const paymentStatus of ['PAID', 'REFUNDED']) assert.equal(r({ paymentStatus, submittedAt: iso('2026-11-01 10:00') }).reason, 'PAID_ONLINE');
  assert.equal(r({ submittedAt: iso('2026-11-30 23:59') }).reason, 'BEFORE_PLAN');
  assert.equal(r({ submittedAt: iso('2026-12-01 00:00') }).reason, null);
  assert.equal(r({ paymentStatus: 'FAILED' }).reason, null);
  assert.equal(r({ formType: null }).reason, null);
  const career = r({ formType: 'CAREER' });
  assert.deepEqual([career.status, career.issues, career.windowEnd, career.rootId], ['NOT_MEASURED', [], null, null]);
});

test('journey: a paid lead is not a root', () => {
  const { journeys } = judge([lead('a', { personId: 'x', paymentStatus: 'PAID' }), lead('b', { personId: 'x', submittedAt: iso('2026-12-07 11:00') })], [], '2026-12-07 12:00');
  assert.equal(journeys.b.rootId, 'b');
});

const camp = (id, over = {}) => ({ ...PLAN, id, name: id, isDefaultPlan: false, utmKey: 'Diwali', createdAt: iso('2026-12-02 09:00'), ...over });

test('journey: plan matching by campaign tag, ties, status and dates', () => {
  const run = (over, plans) => one(over, [], '2026-12-07 12:00', { plans: [PLAN, ...plans] });
  const m = run({ utmCampaign: ' diwali ' }, [camp('c2')]);
  assert.deepEqual([m.planId, m.planSource, m.assignPlanId], ['c2', 'utm', 'c2']);
  // latest startsOn, then lowest id
  assert.equal(run({ utmCampaign: 'diwali' }, [camp('c2', { startsOn: '2026-12-05' }), camp('c1')]).planId, 'c2');
  assert.equal(run({ utmCampaign: 'diwali' }, [camp('c2'), camp('c1')]).planId, 'c1');
  for (const over of [{ campaignStatus: 'PAUSED' }, { campaignStatus: 'ENDED' }, { startsOn: '2026-12-08' }, { endsOn: '2026-12-06' }]) {
    assert.equal(run({ utmCampaign: 'diwali' }, [camp('c2', over)]).planId, 'p-default', JSON.stringify(over));
  }
  assert.equal(run({ utmCampaign: 'diwali' }, [camp('c2', { endsOn: '2026-12-07' })]).planId, 'c2');
  assert.equal(run({ utmCampaign: '' }, [camp('c2', { utmKey: '' })]).planId, 'p-default');
});

test('journey: the lead own plan wins and stays judged after it ends', () => {
  const j = one({ campaignPlanId: 'c9', utmCampaign: 'diwali' }, [], '2026-12-07 12:00', { plans: [PLAN, camp('c2'), camp('c9', { campaignStatus: 'ENDED', endsOn: '2026-12-02', contactWithinHours: 1, utmKey: 'x' })] });
  assert.deepEqual([j.planId, j.planSource, j.assignPlanId], ['c9', 'lead', null]);
  assert.deepEqual(j.issues, ['NO_CONTACT']);
});

test('journey: several default plans take the oldest and warn; none uses the seed and warns', () => {
  const later = { ...PLAN, id: 'p-later', createdAt: iso('2026-12-05 09:00'), contactWithinHours: 1 };
  const r = judge([lead('a')], [], '2026-12-07 12:00', { plans: [later, PLAN] });
  assert.equal(r.journeys.a.planId, 'p-default');
  assert.equal(r.warnings.length, 1);
  const seed = judge([lead('a', { submittedAt: iso('2020-01-06 10:00') })], [], '2020-01-06 12:00', { plans: [] });
  assert.equal(seed.journeys.a.planSource, 'seed');
  assert.equal(seed.journeys.a.planId, null);
  assert.equal(seed.journeys.a.contactDueAt, iso('2020-01-07 10:00'));
  assert.equal(seed.warnings.length, 1);
});

test('journey: empty rule fields switch checks off, except contact (24 h)', () => {
  const bare = { ...PLAN, contactWithinHours: null, qualifyWithinDays: null, maxQuietDays: null, repeatWithinDays: null, daysOff: null };
  const j = one({ stage: 'CONTACTED' }, [move('a', '2026-12-07 12:00', 'NEW', 'CONTACTED')], '2026-12-30 12:00', { plans: [bare] });
  assert.equal(j.contactDueAt, iso(DC));
  assert.equal(j.qualifyDueAt, null);
  assert.equal(j.windowEnd, iso(DC));
  assert.deepEqual(j.issues, []);
  assert.equal(j.status, 'FOLLOWED');
});

test('journey: all seven days off warns once', () => {
  const r = judge([lead('a'), lead('b')], [], '2026-12-07 12:00', { plans: [{ ...PLAN, daysOff: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] }] });
  assert.equal(r.warnings.length, 1);
  assert.equal(r.journeys.a.contactDueAt, iso(DC));
});

test('rate: early failures are excluded; an empty denominator is null', () => {
  const j = (status, windowEnd, extra = {}) => ({ status, windowEnd: iso(windowEnd), contactDueAt: iso(windowEnd), firstContactAt: null, ...extra });
  const list = [
    j('FOLLOWED', '2026-12-08 10:00', { firstContactAt: iso('2026-12-08 10:00') }),
    j('BREACHED', '2026-12-08 10:00', { firstContactAt: iso('2026-12-08 10:01') }),
    j('BREACHED', '2026-12-08 10:00'),
    j('BREACHED', '2027-02-01 10:00'), // failed early
    j('IN_PROGRESS', '2027-02-01 10:00'),
    { status: 'NOT_MEASURED', windowEnd: null, contactDueAt: null, firstContactAt: null },
  ];
  const r = complianceRate(list, iso('2026-12-30 10:00'));
  assert.deepEqual(r, { followed: 1, breached: 2, judged: 3, rate: 1 / 3, inProgress: 1, failedEarly: 1, notMeasured: 1 });
  assert.deepEqual(contactedInTime(list, iso('2026-12-30 10:00')), { inTime: 1, due: 3, rate: 1 / 3 });
  assert.equal(complianceRate([], iso('2026-12-30 10:00')).rate, null);
  assert.equal(contactedInTime([], iso('2026-12-30 10:00')).rate, null);
});

// ------------------------------------------------------------------ reports

const { inflateRawSync, crc32 } = require('node:zlib');
const { runReport, median, parseFilters, NOT_RECORDED } = require('../.test-build-insights/insights/reports.js');
const { toCsv, toXlsx, cell, exportFileName } = require('../.test-build-insights/insights/export.js');
const { parseClarity, clarityDay, sumScheduled } = require('../.test-build-insights/insights/clarity-parse.js');
const { claritySample } = require('../.test-build-insights/insights/clarity-sample.js');

const NOW = iso('2026-12-30 12:00');
const row = (id, at, over, j = {}) => ({
  lead: { id, name: `TEST ${id}`, createdAt: iso(at), updatedAt: iso(at), submittedAt: iso(at), stage: 'NEW', formType: 'CONTACT', product: 'PBTAAS', ...over },
  journey: j === null ? null : {
    status: 'IN_PROGRESS', reason: null, issues: [], notices: [], planSource: 'default', planId: 'p-default', planName: PLAN.name,
    contactDueAt: iso('2026-12-20 10:00'), windowEnd: iso('2026-12-28 10:00'), firstContactAt: null, contactSource: null, responseHours: null, ...j,
  },
});
const got = (hoursTaken, extra = {}) => ({ firstContactAt: iso('2026-12-13 10:00'), contactSource: 'STAGE_MOVE', responseHours: hoursTaken, ...extra });
const DATA = {
  plans: [PLAN],
  members: [{ id: 'm1', name: 'Asha' }],
  industries: [{ value: 'RETAIL', label: 'Retail' }, { value: 'HEALTHCARE', label: 'Healthcare' }],
  crmUrl: 'https://crm.example.test/',
  dataAsOf: iso('2026-12-30 11:55'),
  leads: [
    row('r1', '2026-12-01 00:00', { industry: 'RETAIL', stage: 'WON', ownerId: 'm1', trafficSource: 'google', trafficMedium: 'cpc', utmCampaign: 'diwali' }, got(2, { status: 'FOLLOWED' })),
    row('r2', '2026-12-30 23:59', { industry: 'RETAIL', stage: 'CONTACTED', formType: 'TRIAL', trafficSource: 'Google', trafficMedium: 'CPC', utmCampaign: 'Diwali' }, got(5, { windowEnd: iso('2027-01-09 10:00') })),
    row('r3', '2026-11-30 23:59', { industry: 'RETAIL' }),
    row('r4', '2026-12-31 00:00', { industry: 'RETAIL' }),
    row('r5', '2026-12-10 10:00', { stage: 'LOST', product: 'AHRMS' }, got(1, { status: 'BREACHED' })),
    row('r6', '2026-12-11 10:00', { industry: 'RETAIL' }, { status: 'BREACHED', windowEnd: iso('2027-01-09 10:00') }),
    row('r7', '2026-12-12 10:00', { formType: 'CAREER', product: 'GENERAL' }, { status: 'NOT_MEASURED', reason: 'NOT_SALES', windowEnd: null, contactDueAt: null }),
    row('r8', '2026-12-13 10:00', { industry: 'HEALTHCARE', stage: 'QUALIFIED', formType: 'AURA', product: 'GENERAL' }, got(10, { status: 'NOT_MEASURED', reason: 'PAID_ONLINE', windowEnd: null, contactDueAt: null })),
  ],
};
const report = (id, query = {}, data = DATA) => runReport(id, data, query, NOW);
const by = (table, key, value) => table.rows.find((r) => r.values[key] === value).values;
const sum = (table, key) => table.rows.reduce((n, r) => n + r.values[key], 0);

test('reports: median for odd, even and empty counts', () => {
  assert.equal(median([10, 1, 5]), 5);
  assert.equal(median([10, 1, 5, 2]), 3.5);
  assert.equal(median([]), null);
});

test('reports: default range is 30 IST days with both ends included', () => {
  const r = report('register');
  assert.equal(r.from, '2026-12-01');
  assert.equal(r.to, '2026-12-30');
  // r3 is one minute before, r4 one minute after; career applications stay in the register
  assert.deepEqual(r.rows.map((x) => x.values.name), ['TEST r2', 'TEST r8', 'TEST r7', 'TEST r6', 'TEST r5', 'TEST r1']);
  assert.equal(r.rows[0].href, 'https://crm.example.test/object/websiteLead/r2');
  assert.equal(by(r, 'name', 'TEST r5').industry, 'Not specified');
  assert.equal(by(r, 'name', 'TEST r1').owner, 'Asha');
});

test('reports: industry measures, totals recomputed from the leads', () => {
  const r = report('industry');
  assert.deepEqual(r.rows.map((x) => x.values.industry), ['Retail', 'Healthcare', 'Not specified']);
  const retail = by(r, 'industry', 'Retail'); // r1 won 2 h, r2 contacted 5 h, r6 new
  assert.deepEqual([retail.leads, retail.share, retail.new, retail.contacted, retail.qualified, retail.won, retail.lost], [3, 0.6, 1, 1, 0, 1, 0]);
  assert.deepEqual([retail.wonPct, retail.winRate, retail.median, retail.timed, retail.note], [1 / 3, 1, 3.5, '2 of 3', 'small sample']);
  assert.equal(by(r, 'industry', 'Healthcare').winRate, null);
  assert.equal(by(r, 'industry', 'Not specified').winRate, 0);
  const t = r.totals.values;
  // hours 2, 5, 1, 10: median 3.5
  assert.deepEqual([t.leads, t.won, t.lost, t.wonPct, t.winRate, t.median, t.timed], [5, 1, 1, 0.2, 0.5, 3.5, '4 of 5']);
  for (const key of ['leads', 'new', 'contacted', 'qualified', 'won', 'lost']) assert.equal(sum(r, key), t[key], key);
});

test('reports: every group row drills to exactly its leads in the register', () => {
  for (const id of ['industry', 'product', 'source', 'response', 'journey']) {
    const r = report(id);
    for (const x of r.rows) assert.equal(report('register', x.drill).rows.length, x.values.leads, `${id} ${JSON.stringify(x.values)}`);
    assert.equal(sum(r, 'leads'), r.totals.values.leads, id);
    assert.equal(r.totals.values.leads, 5, id);
  }
  for (const table of [report('pipeline'), ...report('pipeline').more]) {
    for (const x of table.rows) assert.equal(report('register', x.drill).rows.length, x.values.leads, JSON.stringify(x.values));
    assert.equal(sum(table, 'leads'), 5);
  }
});

test('reports: source groups ignore case and name what was not recorded', () => {
  const r = report('source');
  assert.equal(r.rows.length, 2);
  assert.deepEqual(r.rows.map((x) => [x.values.source, x.values.leads]), [['Not recorded', 3], ['Google', 2]]);
  assert.equal(r.rows[0].drill.source, NOT_RECORDED);
});

test('reports: odd median, filters, and invalid values shown as ignored', () => {
  // from 2 Dec: r2 5 h, r5 1 h, r6 none, r8 10 h
  assert.equal(report('industry', { from: '2026-12-02' }).totals.values.median, 5);
  const r = report('industry', { from: '2026-13-01', product: 'NOPE', industry: 'RETAIL' });
  assert.equal(r.from, '2026-12-01');
  assert.equal(r.totals.values.leads, 3);
  assert.equal(r.notes.filter((n) => n.startsWith('Ignored filter')).length, 2);
  assert.deepEqual(r.filterSummary, [['From', '2026-12-01'], ['To', '2026-12-30'], ['Industry', 'Retail']]);
  const reversed = parseFilters({ from: '2026-12-20', to: '2026-12-10' }, DATA, NOW);
  assert.deepEqual([reversed.filters.from, reversed.filters.to, reversed.ignored.length], ['2026-12-01', '2026-12-30', 1]);
  // only an end date: the 30 days up to it
  assert.equal(parseFilters({ to: '2026-11-30' }, DATA, NOW).filters.from, '2026-11-01');
  assert.equal(report('register', { owner: 'm1' }).rows.length, 1);
  assert.equal(report('register', { campaign: 'none' }).rows.length, 6);
});

test('reports: an empty period has no percentages', () => {
  const r = report('industry', { from: '2026-01-01', to: '2026-01-31' });
  assert.equal(r.rows.length, 0);
  const t = r.totals.values;
  assert.deepEqual([t.leads, t.share, t.wonPct, t.winRate, t.median], [0, null, null, null, null]);
});

test('reports: pipeline by stage and month', () => {
  const r = report('pipeline', { from: '2026-11-01' });
  assert.deepEqual(r.rows.map((x) => x.values.leads), [2, 1, 1, 1, 1]); // r3 r6 new, r2, r8, r1, r5
  assert.deepEqual(r.more[0].rows.map((x) => [x.values.month, x.values.leads]), [['2026-11', 1], ['2026-12', 5]]);
  // Qualified: only r8, submitted 17 days and 2 hours before now
  assert.equal(by(r, 'stage', 'Qualified').days, 17 + 2 / 24);
});

test('reports: response time by owner; columns add up to the leads', () => {
  const r = report('response');
  const rest = by(r, 'owner', 'Unassigned'); // r2 5 h, r5 1 h, r6 not contacted, r8 not measured
  assert.deepEqual([rest.leads, rest.contacted, rest.notContacted, rest.unmeasured, rest.estimated], [4, 2, 1, 1, 0]);
  assert.deepEqual([rest.h1, rest.h4, rest.h24, rest.h72, rest.more], [1, 0, 1, 0, 0]);
  assert.deepEqual([rest.median, rest.slowest, rest.timed], [3, 5, '2 of 4']);
  // due by now: r2, r5, r6 (deadline 20 Dec); r2 and r5 were contacted 13 Dec
  assert.deepEqual([rest.due, rest.inTime], [3, 2 / 3]);
  assert.equal(by(r, 'owner', 'Asha').h4, 1);
  assert.equal(r.more[0].rows.length, 5);
});

test('reports: journey compliance rows add up and early failures are apart', () => {
  const r = report('journey');
  const t = r.totals.values;
  // r1 followed, r5 breached (due); r2 in progress; r6 breached early; r8 not measured
  assert.deepEqual([t.leads, t.judged, t.followed, t.breached, t.rate, t.inProgress, t.failedEarly, t.notMeasured], [5, 2, 1, 1, 0.5, 1, 1, 1]);
  assert.equal(r.more.length, 3);
  assert.deepEqual([r.title, r.heading], ['Journey compliance (assumed definition)', 'By campaign']);
  assert.equal(r.banner[0], 'Journey compliance (assumed definition, not yet confirmed)');
  assert.match(toCsv(r), /assumed definition/);
});

test('reports: a lead not judged yet is counted as not measured', () => {
  const r = report('journey', {}, { ...DATA, leads: [row('z', '2026-12-05 10:00', {}, null)] });
  assert.deepEqual([r.totals.values.leads, r.totals.values.notMeasured, r.totals.values.rate], [1, 1, null]);
});

// ------------------------------------------------------------------ CSV

test('CSV: cell() defuses anything that looks like a formula', () => {
  for (const bad of ['=1+1', '+91 90000', '-2', '@x', '\tx', '\rx']) assert.equal(cell(bad), `"\t${bad}"`);
  assert.equal(cell('say "hi"'), '"say ""hi"""');
  assert.equal(cell('नमस्ते\r\nदुनिया'), '"नमस्ते\r\nदुनिया"');
  assert.equal(cell('a=b'), '"a=b"');
});

const table = (columns, rows) => ({
  id: 'register', title: 'T', columns, rows: rows.map((values) => ({ values })), totals: null, more: [], definitions: ['d <1>'], notes: [],
  banner: [], sample: false, from: '2026-12-01', to: '2026-12-30', filters: {}, filterSummary: [['From', '2026-12-01']], dataAsOf: null,
});
const COLS = [
  { key: 't', label: 'Text', type: 'text' }, { key: 'n', label: 'N', type: 'number' }, { key: 'p', label: 'P', type: 'percent' }, { key: 'd', label: 'D', type: 'datetime' },
];

test('CSV: BOM, CRLF, types, Indian time, negative numbers untouched, empty as a dash', () => {
  const csv = toCsv(table(COLS, [{ t: '=HYPERLINK("x")', n: -3, p: 0.25, d: iso('2026-12-07 10:00') }, { t: 'हिन्दी', n: null, p: null, d: null }]));
  assert.equal(csv, '﻿"Text","N","P","D"\r\n"\t=HYPERLINK(""x"")","-3","25.0%","2026-12-07 10:00"\r\n"हिन्दी","–","–","–"\r\n\r\n"Data as of (IST)","Unknown"\r\n"From","2026-12-01"');
});

test('export file names', () => {
  assert.equal(exportFileName(table([], []), 'csv'), 'sparsh-register-2026-12-01-to-2026-12-30.csv');
  assert.equal(exportFileName({ ...table([], []), sample: true }, 'xlsx'), 'SAMPLE-sparsh-register-2026-12-01-to-2026-12-30.xlsx');
});

// ------------------------------------------------------------------ Excel

/** Reads the zip from its central directory and checks each CRC with Node's own crc32. */
function unzip(buf) {
  const end = buf.length - 22;
  assert.equal(buf.readUInt32LE(end), 0x06054b50);
  let at = buf.readUInt32LE(end + 16);
  const files = {};
  for (let i = 0; i < buf.readUInt16LE(end + 10); i++) {
    assert.equal(buf.readUInt32LE(at), 0x02014b50);
    const crc = buf.readUInt32LE(at + 16);
    const packed = buf.readUInt32LE(at + 20);
    const size = buf.readUInt32LE(at + 24);
    const nameLength = buf.readUInt16LE(at + 28);
    const name = buf.toString('utf8', at + 46, at + 46 + nameLength);
    const local = buf.readUInt32LE(at + 42);
    assert.equal(buf.readUInt32LE(local), 0x04034b50);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = inflateRawSync(buf.subarray(start, start + packed));
    assert.equal(data.length, size, name);
    assert.equal(crc32(data), crc, name);
    files[name] = data.toString('utf8');
    at += 46 + nameLength + buf.readUInt16LE(at + 30) + buf.readUInt16LE(at + 32);
  }
  return files;
}

test('Excel: parts, CRCs, escaping, control characters, dates, percentages, long text', () => {
  const files = unzip(toXlsx(table(COLS, [
    { t: 'a & <b> "c"\u0000\u0007 _x000D_ =1+1', n: -3, p: 0.25, d: iso('2026-12-07 10:00') },
    { t: 'x'.repeat(40000), n: 1.25, p: null, d: null },
  ])));
  assert.deepEqual(Object.keys(files), ['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/styles.xml', 'xl/worksheets/sheet1.xml', 'xl/worksheets/sheet2.xml']);
  const sheet = files['xl/worksheets/sheet1.xml'];
  assert.match(sheet, /t="inlineStr"><is><t xml:space="preserve">a &amp; &lt;b&gt; &quot;c&quot; _x005F_x000D_ =1\+1</);
  assert.ok(!sheet.includes('<f>'));
  assert.ok(!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(sheet));
  assert.match(sheet, /<c r="B2" s="0"><v>-3<\/v>/);
  assert.match(sheet, /<c r="C2" s="2"><v>0\.25<\/v>/);
  // 7 December 2026 is serial 46363; 10:00 is 10/24 of a day
  const serial = Number(/<c r="D2" s="3"><v>([\d.]+)<\/v>/.exec(sheet)[1]);
  assert.ok(Math.abs(serial - (46363 + 10 / 24)) < 1e-9, String(serial));
  assert.match(sheet, /state="frozen"/);
  assert.match(sheet, /<c r="A1" s="1"/);
  assert.equal(/x{100,}/.exec(sheet)[0].length, 32767);
  assert.match(files['xl/styles.xml'], /formatCode="0\.0%"/);
  assert.match(files['xl/worksheets/sheet2.xml'], /d &lt;1&gt;/);
});

test('Excel: every report builds and unzips', () => {
  for (const id of ['register', 'industry', 'product', 'source', 'pipeline', 'response', 'journey', 'clarity']) {
    const files = unzip(toXlsx(report(id, {}, { ...DATA, clarity: [] })));
    assert.ok(files['xl/worksheets/sheet1.xml'].includes('<sheetData>'), id);
    assert.ok(toCsv(report(id)).startsWith('﻿'), id);
  }
});

// ------------------------------------------------------------------ Clarity

const TRAFFIC = [{ metricName: 'Traffic', information: [{ totalSessionCount: '9554', totalBotSessionCount: '8369', distantUserCount: '189733', PagesPerSessionPercentage: 1.0931 }] }];

test('Clarity: documented fields, numbers as strings, either user spelling', () => {
  const d = clarityDay(TRAFFIC, { day: '2026-12-20', onSchedule: true });
  assert.deepEqual([d.sessions, d.botSessions, d.users, d.pagesPerSession], [9554, 8369, 189733, 1.0931]);
  assert.equal(clarityDay([{ metricName: 'Traffic', information: [{ distinctUserCount: '7' }] }], { day: 'x', onSchedule: true }).users, 7);
  // nothing readable: null, never 0
  const none = clarityDay([{ metricName: 'Traffic', information: [{ totalSessionCount: '' }] }], { day: 'x', onSchedule: true });
  assert.deepEqual([none.sessions, none.botSessions], [null, null]);
});

test('Clarity: metric names, unknown metric, empty information, query strings', () => {
  const m = parseClarity([
    { metricName: 'Dead Click Count', information: [{ subTotal: '4', sessionsCount: '9' }] },
    { metricName: 'Brand New Thing', information: [{ Url: 'https://x.test/p?email=a@b.c#z', foo: 1 }] },
    { metricName: 'RageClickCount', information: [] },
    { metricName: 'ScrollDepth', information: [{ somethingElse: 40 }] },
  ]);
  assert.deepEqual(m.map((x) => [x.key, x.state]), [['deadClick', 'read'], [null, 'unrecognised'], ['rageClick', 'empty'], ['scrollDepth', 'unrecognised']]);
  assert.equal(m[0].rows[0].values.events, 4);
  assert.equal(m[1].rows[0].label, 'https://x.test/p');
  assert.deepEqual(m[1].rows[0].raw, [['Url', 'https://x.test/p'], ['foo', '1']]);
  assert.deepEqual(m[3].rows[0].values, {});
  assert.deepEqual(parseClarity({ error: 'nope' }), []);
});

const day = (d, sessions, bots, onSchedule = true) => ({ day: d, onSchedule, fetchedAt: null, sessions, botSessions: bots, users: 5, pagesPerSession: 2 });

test('Clarity report: gaps shown as missing, off-schedule rows left out of totals', () => {
  const clarity = [day('2026-12-20', 100, 10), day('2026-12-22', 500, 50, false), day('2026-12-23', 50, 5)];
  assert.deepEqual(sumScheduled(clarity), { sessions: 150, botSessions: 15, days: 2 });
  const r = report('clarity', { from: '2026-12-20', to: '2026-12-23' }, { ...DATA, clarity });
  assert.deepEqual(r.rows.map((x) => [x.values.day, x.values.sessions]), [['2026-12-20', 100], ['2026-12-21', null], ['2026-12-22', 500], ['2026-12-23', 50]]);
  assert.equal(r.rows[1].values.schedule, 'Missing');
  assert.deepEqual([r.totals.values.sessions, r.totals.values.bots, r.totals.values.users], [150, 15, null]);
  assert.match(r.totals.values.day, /2 of 4 days/);
  assert.equal(r.sample, false);
});

test('Clarity: the sample is labelled in the report and every export', () => {
  const sample = claritySample(Date.parse(NOW));
  assert.equal(sample.days.length, 13); // 14 days with one gap
  assert.equal(sample.days[12].day, '2026-12-29');
  assert.equal(sample.days[12].sessions, 200);
  const r = report('clarity', {}, { ...DATA, clarity: sample.days, claritySample: true });
  assert.equal(r.sample, true);
  assert.ok(toCsv(r).startsWith('﻿"SAMPLE DATA.'));
  assert.match(exportFileName(r, 'csv'), /^SAMPLE-/);
  assert.match(unzip(toXlsx(r))['xl/worksheets/sheet1.xml'], /<row r="1"><c r="A1" s="1" t="inlineStr"><is><t xml:space="preserve">SAMPLE/);
});

test('journey: the empty {} stored before the first run is not a previous result', () => {
  const l = lead('a', { stage: 'CONTACTED', firstContactedAt: iso('2026-12-07 15:00'), firstContactSource: 'ESTIMATED' });
  const j = judge([l], [], '2026-12-07 16:00', { previous: { a: { journey: {}, pushedContact: null } } }).journeys.a;
  assert.equal(j.contactSource, 'ESTIMATED');
  assert.equal(complianceRate([{}], iso(S)).notMeasured, 1);
});

test('journey: an absurd plan number does not crash or hang', () => {
  const j = one({}, [], '2026-12-07 12:00', { plans: [{ ...PLAN, contactWithinHours: 1e12, qualifyWithinDays: 1e12 }] });
  assert.equal(j.status, 'IN_PROGRESS');
});

test('reports: a very early Clarity start date is capped', () => {
  const r = report('clarity', { from: '1000-01-01' });
  assert.equal(r.rows.length, 367);
});

// ------------------------------------------------------------------ Clarity: fetch and store (injected fetch, no real calls)

const { fetchClarity, DIMENSIONS, DAILY_CALLS } = require('../.test-build-insights/insights/clarity.js');
const { splitRows } = require('../.test-build-insights/insights/clarity-parse.js');

/** The store's rules in memory: budget of DAILY_CALLS per date, and only a scheduled reading replaces a manual one. */
function memoryStore() {
  const rows = new Map();
  const calls = new Map();
  let status = null;
  return {
    rows,
    calls,
    get status() { return status; },
    async stored(day) { return new Map([...rows.values()].filter((r) => r.day === day).map((r) => [r.dimension, r.onSchedule])); },
    async takeCall(date) {
      const n = calls.get(date) ?? 0;
      if (n >= DAILY_CALLS) return false;
      calls.set(date, n + 1);
      return true;
    },
    async save(row) {
      const key = `${row.day} ${row.dimension}`;
      const old = rows.get(key);
      if (!old || (!old.onSchedule && row.onSchedule)) rows.set(key, row);
    },
    async report(s) { status = s; },
  };
}
const traffic = (sessions) => [{ metricName: 'Traffic', information: [{ totalSessionCount: String(sessions), totalBotSessionCount: '1' }] }];
/** Answers each request with what `answer(dimension, n)` returns: a number is an HTTP status. */
function fakeFetch(answer = () => traffic(10)) {
  const seen = [];
  const fetcher = async (url, init) => {
    const dimension = new URL(url).searchParams.get('dimension1') ?? 'ALL';
    seen.push({ dimension, url, auth: init.headers.Authorization });
    const out = answer(dimension, seen.length);
    const status = typeof out === 'number' ? out : 200;
    return { status, ok: status === 200, json: async () => out };
  };
  return { fetcher, seen };
}
const SCHEDULED = Date.parse('2026-12-29T00:05:00Z');

test('clarity fetch: six requests for the previous UTC day, and a repeat makes none', async () => {
  const store = memoryStore();
  const f = fakeFetch();
  const first = await fetchClarity({ store, token: 'T', now: SCHEDULED, fetcher: f.fetcher });
  assert.deepEqual(f.seen.map((c) => c.dimension), [...DIMENSIONS]);
  assert.ok(f.seen.every((c) => c.auth === 'Bearer T' && c.url.includes('numOfDays=1')));
  assert.equal(f.seen[4].url.endsWith('dimension1=Country%2FRegion'), true);
  assert.deepEqual([first.ok, first.day, first.onSchedule, first.calls], [true, '2026-12-28', true, 6]);
  const again = await fetchClarity({ store, token: 'T', now: SCHEDULED + 60_000, fetcher: f.fetcher });
  assert.deepEqual([again.calls, again.skipped.length, f.seen.length], [0, 6, 6]);
});

test('clarity fetch: 401, 403 and 429 stop at once, keep the reason and never the token', async () => {
  for (const status of [401, 403, 429]) {
    const store = memoryStore();
    const f = fakeFetch((d, n) => (n === 2 ? status : traffic(10)));
    const run = await fetchClarity({ store, token: 'SECRET-TOKEN', now: SCHEDULED, fetcher: f.fetcher });
    assert.deepEqual([run.ok, f.seen.length, store.rows.size], [false, 2, 1]);
    assert.ok(store.status.error && !JSON.stringify([run, store.status]).includes('SECRET-TOKEN'));
  }
});

test('clarity fetch: another failure is retried later for that breakdown only', async () => {
  const store = memoryStore();
  const run = await fetchClarity({ store, token: 'T', now: SCHEDULED, fetcher: fakeFetch((d) => (d === 'Source' ? 500 : traffic(10))).fetcher });
  assert.deepEqual([run.ok, run.failed, run.calls], [false, ['Source'], 6]);
  const retry = fakeFetch();
  await fetchClarity({ store, token: 'T', now: SCHEDULED + 60_000, fetcher: retry.fetcher });
  assert.deepEqual(retry.seen.map((c) => c.dimension), ['Source']);
});

test('clarity fetch: never more than the daily budget, and nothing stored from a non-array', async () => {
  const store = memoryStore();
  const f = fakeFetch(() => ({ message: 'not a report' }));
  await fetchClarity({ store, token: 'T', now: SCHEDULED, fetcher: f.fetcher });
  const second = await fetchClarity({ store, token: 'T', now: SCHEDULED + 60_000, fetcher: f.fetcher });
  assert.deepEqual([f.seen.length, store.rows.size, second.calls], [DAILY_CALLS, 0, 2]);
  assert.match(second.error, /Stopped/);
});

test('clarity fetch: a run by hand is not added up, and a scheduled run replaces it', async () => {
  const store = memoryStore();
  const byHand = await fetchClarity({ store, token: 'T', now: Date.parse('2026-12-29T14:00:00Z'), fetcher: fakeFetch(() => traffic(999)).fetcher });
  assert.equal(byHand.onSchedule, false);
  assert.equal(store.rows.get('2026-12-28 ALL').onSchedule, false);
  // the same day, asked again on schedule (a clock that reads 01:00 on the 29th), with a fresh request budget
  store.calls.clear();
  const run = await fetchClarity({ store, token: 'T', now: Date.parse('2026-12-29T01:00:00Z'), fetcher: fakeFetch(() => traffic(10)).fetcher });
  assert.equal(run.calls, 6);
  assert.equal(store.rows.get('2026-12-28 ALL').onSchedule, true);
  // 03:00 is already too late to count
  assert.equal((await fetchClarity({ store: memoryStore(), token: 'T', now: Date.parse('2026-12-29T03:00:00Z'), fetcher: fakeFetch().fetcher })).onSchedule, false);
});

test('clarity report: scheduled days add up, a missing day is a gap, a run by hand is left out', () => {
  const days = [
    clarityDay(traffic(10), { day: '2026-12-25', onSchedule: true }),
    clarityDay(traffic(20), { day: '2026-12-26', onSchedule: true }),
    clarityDay(traffic(500), { day: '2026-12-28', onSchedule: false }),
  ];
  assert.deepEqual(sumScheduled(days), { sessions: 30, botSessions: 2, days: 2 });
  const report = runReport('clarity', { leads: [], members: [], plans: [], industries: [], clarity: days }, { from: '2026-12-25', to: '2026-12-28' }, iso('2026-12-29 12:00'));
  assert.deepEqual(report.rows.map((r) => r.values.sessions), [10, 20, null, 500]);
  assert.equal(report.rows[2].values.schedule, 'Missing');
  assert.equal(report.totals.values.sessions, 30);
});

test('clarity splits: addresses that differ by query string are one page, unread is null and not zero', () => {
  const rows = splitRows([{ metricName: 'Traffic', information: [
    { Url: 'https://x.test/a?phone=1', totalSessionCount: '3' }, { Url: 'https://x.test/a?phone=2', totalSessionCount: '4' }, { Url: 'https://x.test/b', totalSessionCount: '5' },
  ] }]);
  assert.deepEqual(rows, [{ label: 'https://x.test/a', sessions: 7 }, { label: 'https://x.test/b', sessions: 5 }]);
  assert.equal(splitRows([{ metricName: 'Traffic', information: [{ Url: '/a', visits: 3 }] }]), null);
});

// ------------------------------------------------------------------ the password exception for the CRM frame

const admin = require('../.test-build-insights/admin-auth.js');

test('embed key: opens only the Clarity page, only for reading, only with a long enough key', () => {
  const KEY = 'k'.repeat(32);
  const saved = [process.env.CLARITY_EMBED_KEY, process.env.ADMIN_PASSWORD];
  process.env.CLARITY_EMBED_KEY = KEY;
  const q = (s) => new URLSearchParams(s);
  const ok = q(`embed=1&key=${KEY}`);
  assert.equal(admin.embedKeyOf('GET', '/admin/insights/clarity', ok), KEY);
  assert.equal(admin.embedKeyOf('HEAD', '/admin/insights/clarity', ok), KEY);
  for (const method of ['POST', 'PUT', 'DELETE', 'OPTIONS']) assert.equal(admin.embedKeyOf(method, '/admin/insights/clarity', ok), null, method);
  for (const path of [
    '/admin', '/admin/leads', '/admin/leads/export', '/admin/insights', '/admin/insights/journey', '/admin/insights/reports', '/admin/insights/reports/register',
    '/admin/insights/reports/export', '/admin/insights/clarity/', '/admin/insights/clarity/x', '/admin/insights/clarity%2F..%2Fjourney', '/admin/insights/CLARITY',
  ]) assert.equal(admin.embedKeyOf('GET', path, ok), null, path);
  for (const query of [`key=${KEY}`, `embed=0&key=${KEY}`, 'embed=1', 'embed=1&key=', `embed=1&key=${KEY}x`, `embed=1&key=${KEY.slice(1)}`, `embed=1&key=no&key=${KEY}`]) {
    assert.equal(admin.embedKeyOf('GET', '/admin/insights/clarity', q(query)), null, query);
  }
  // the key is not the password
  process.env.ADMIN_PASSWORD = 'the-password';
  assert.equal(admin.isAdmin(`Basic ${Buffer.from(`x:${KEY}`).toString('base64')}`), false);
  // unset or short: off
  process.env.CLARITY_EMBED_KEY = 'k'.repeat(31);
  assert.equal(admin.isEmbedKey('k'.repeat(31)), false);
  delete process.env.CLARITY_EMBED_KEY;
  assert.equal(admin.isEmbedKey(KEY), false);
  assert.equal(admin.isEmbedKey(undefined), false);
  [process.env.CLARITY_EMBED_KEY, process.env.ADMIN_PASSWORD] = saved.map((v) => v ?? '');
});

// ------------------------------------------------------------------ review fixes

// The modules below import '@/…', React's cache and the database: point them at the test build and fakes.
const Module = require('node:module');
const path = require('node:path');
const BUILD = path.join(__dirname, '../.test-build-insights');
let fakeDb = null;
const load = Module._load;
Module._load = function (request, ...rest) {
  if (request === 'react') return { cache: (f) => f };
  if (request === '@/lib/payments/db') return { getDb: () => fakeDb };
  return load.call(this, request.startsWith('@/lib/') ? path.join(BUILD, request.slice(6)) : request, ...rest);
};
const { syncPending } = require('../.test-build-insights/crm-sync.js');
const { readMirror, readClarity, buildReport, actNow } = require('../.test-build-insights/insights/data.js');
const { syncInsights } = require('../.test-build-insights/insights/sync.js');
const { exportBlocked } = require('../.test-build-insights/insights/export.js');

const ORDER = {
  order_id: 'order_TEST', name: 'TEST Buyer', phone: '9000000002', email: 'test.buyer@example.com', business: 'TEST Co', product: 'x', plan: 'P',
  amount: 100, status: 'paid', payment_id: 'pay_TEST', created_at: iso(S), crm_status: 'created', industry: 'retail', utm: { source: 'test' },
};

/** Runs syncPending over one checkout against a CRM that has (or has not) its record. */
async function resend(order, found) {
  const calls = [];
  const writes = [];
  const realFetch = global.fetch;
  process.env.TWENTY_API_URL = 'http://crm.test';
  process.env.TWENTY_API_KEY = 'k';
  global.fetch = async (url, init) => {
    const p = decodeURIComponent(url.split('/rest/')[1]);
    calls.push({ method: init.method, path: p, body: init.body && JSON.parse(init.body) });
    const data = p.startsWith('people') ? (init.method === 'GET' ? { people: [{ id: 'person1' }] } : {}) : { websiteLeads: found ? [{ id: 'w1' }] : [] };
    return { ok: true, json: async () => ({ data }) };
  };
  const db = {
    query: async (sql, params) => {
      if (sql.startsWith('UPDATE')) writes.push({ sql, params });
      if (sql.includes('count(*)')) return { rows: [{ waiting: 0 }] };
      return { rows: sql.startsWith('SELECT * FROM payment_orders') ? [order] : [] };
    },
  };
  try {
    await syncPending(db);
  } finally {
    global.fetch = realFetch;
  }
  return { calls, writes, posts: calls.filter((c) => c.method === 'POST') };
}

test('crm-sync: a payment change sends only id, status and details, and looks up no person', async () => {
  const { calls, posts, writes } = await resend(ORDER, true);
  assert.ok(!calls.some((c) => c.path.startsWith('people')));
  assert.equal(posts.length, 1);
  assert.deepEqual(Object.keys(posts[0].body).sort(), ['details', 'paymentStatus', 'submissionId']);
  assert.equal(posts[0].body.paymentStatus, 'PAID');
  assert.deepEqual(writes[0].params, ['order_TEST', 'paid']);
});

test('crm-sync: a record gone from the CRM is not recreated by a payment change, nor retried', async () => {
  const { posts, writes } = await resend(ORDER, false);
  assert.equal(posts.length, 0);
  assert.deepEqual(writes[0].params, ['order_TEST', 'paid']);
});

test('crm-sync: the first send of a checkout is still complete', async () => {
  const { posts } = await resend({ ...ORDER, crm_status: null }, false);
  assert.equal(posts[0].body.name, 'TEST Buyer');
  assert.equal(posts[0].body.personId, 'person1');
});

test('journey: a time typed by hand on a repeat card counts, the earliest valid one of the group', () => {
  const root = (over = {}) => lead('a', { personId: 'x', ...over });
  const again = (over) => lead('b', { personId: 'x', submittedAt: iso('2026-12-07 11:00'), ...over });
  const run = (a, b) => judge([a, b], [], '2026-12-08 16:00').journeys.a;
  const only = run(root(), again({ firstContactedAt: iso('2026-12-07 12:00') }));
  assert.deepEqual([only.firstContactAt, only.contactSource, only.responseHours], [iso('2026-12-07 12:00'), 'BY_HAND', 2]);
  assert.equal(run(root({ firstContactedAt: iso('2026-12-07 15:00') }), again({ firstContactedAt: iso('2026-12-07 12:00') })).firstContactAt, iso('2026-12-07 12:00'));
  assert.equal(run(root({ firstContactedAt: iso('2027-01-01 10:00') }), again({ firstContactedAt: iso('2026-12-07 12:00') })).firstContactAt, iso('2026-12-07 12:00'));
});

test('journey: a time the job itself wrote on a repeat card is not by hand', () => {
  const cards = [lead('a', { personId: 'x' }), lead('b', { personId: 'x', submittedAt: iso('2026-12-07 11:00'), firstContactedAt: iso('2026-12-07 12:00') })];
  const j = judge(cards, [], '2026-12-07 16:00', { previous: { b: { pushedContact: iso('2026-12-07 12:00') } } }).journeys.a;
  assert.equal(j.firstContactAt, null);
});

test('journey: the root thrown away as a duplicate does not close the lead the repeat card is worked on', () => {
  const root = lead('a', { personId: 'x', stage: 'LOST' });
  const again = lead('b', { personId: 'x', submittedAt: iso('2026-12-07 11:00'), stage: 'CONTACTED' });
  const contact = move('b', '2026-12-07 12:00', 'NEW', 'CONTACTED');
  for (const at of ['2026-12-07 11:30', '2026-12-07 13:00']) {
    const j = judge([root, again], [contact, move('a', at, 'NEW', 'LOST')], '2026-12-07 14:00').journeys.a;
    assert.deepEqual([j.closedAt, j.qualifiedAt, j.issues, j.status], [null, null, [], 'IN_PROGRESS'], at);
  }
  // no timeline for the repeat card: its stage still drives
  const est = judge([root, again], [move('a', '2026-12-07 13:00', 'NEW', 'LOST')], '2026-12-07 14:00').journeys.a;
  assert.deepEqual([est.closedAt, est.contactSource, est.issues], [null, 'ESTIMATED', []]);
});

/** Enough of pg for the readers: each entry answers the queries containing its key. */
const reading = (answers) => ({
  query: async (sql) => {
    const key = Object.keys(answers).find((k) => sql.includes(k));
    if (answers[key] instanceof Error) throw answers[key];
    return { rows: key ? answers[key] : [] };
  },
});

test('data: leads with no successful sync are stale, and the last failure is passed on', async () => {
  fakeDb = reading({ 'FROM crm_leads': [{ data: { id: 'a' }, journey: {} }], insight_state: [{ key: 'last_error', value: { reason: 'CRM x responded 403' } }] });
  const m = await readMirror();
  assert.deepEqual([m.state, m.stale, m.error], ['ok', true, 'CRM x responded 403']);
  fakeDb = reading({});
  assert.deepEqual([(await readMirror()).state, (await readMirror()).stale], ['nosync', false]);
});

test('data: an unreadable Clarity table is a failure, not an empty or sample result', async () => {
  delete process.env.CLARITY_API_TOKEN;
  fakeDb = reading({ clarity_snapshots: new Error('TEST read error') });
  const c = await readClarity(ist('2026-12-30 12:00'));
  assert.deepEqual([c.failed, c.sample, c.days.length], [true, false, 0]);
  assert.equal((await buildReport('clarity', {})).mirror.state, 'failed');
  // no rows at all is still the sample
  fakeDb = reading({});
  assert.equal((await readClarity(ist('2026-12-30 12:00'))).sample, true);
  assert.equal((await buildReport('clarity', {})).mirror.state, 'ok');
});

test('data: a closed journey is not in Act now', () => {
  const item = (id, closedAt) => ({ lead: { id, stage: 'CONTACTED' }, journey: { status: 'BREACHED', closedAt, contactDueAt: iso(DC) } });
  assert.deepEqual(actNow({ leads: [item('open', null), item('shut', iso(DQ))] }).map((x) => x.lead.id), ['open']);
});

test('export: nothing is exported before the first copy of the CRM', () => {
  assert.equal(exportBlocked('ok'), false);
  for (const state of ['nodb', 'failed', 'nosync']) assert.equal(exportBlocked(state), true, state);
});

test('CSV: carries the filters and the data time, like Excel and print', () => {
  const csv = toCsv({ ...table(COLS, []), dataAsOf: iso('2026-12-30 11:55') });
  assert.ok(csv.endsWith('\r\n\r\n"Data as of (IST)","2026-12-30 11:55"\r\n"From","2026-12-01"'), csv);
  assert.match(toCsv(table(COLS, [])), /"Data as of \(IST\)","Unknown"/);
});

test('sync: a refusal by the CRM is a configuration failure, a rate limit is not; the reason is kept until a success', async () => {
  const state = new Map();
  const db = {
    query: async (sql, params) => {
      if (sql.includes("VALUES ('lock'")) return { rows: [{ key: 'lock' }] };
      if (sql.startsWith('INSERT INTO insight_state')) state.set(params[0], JSON.parse(params[1]));
      else if (sql.includes("key = 'last_error'")) state.delete('last_error');
      else if (sql.includes('count(*)')) return { rows: [{ n: 0 }] };
      return { rows: [] };
    },
  };
  const run = (fetch) => syncInsights(db, { url: 'http://crm.test', key: 'k', fetch });
  const status = (code) => async () => ({ ok: false, status: code, text: async () => 'no' });
  const quiet = console.error;
  console.error = () => {};
  try {
    assert.equal((await run(status(403))).config, true);
    assert.match(state.get('last_error').reason, /403/);
    assert.equal((await run(status(429))).config, false);
    assert.equal((await run(status(502))).config, false);
  } finally {
    console.error = quiet;
  }
  const empty = { campaignPlans: [], workspaceMembers: [], websiteLeads: [], timelineActivities: [] };
  assert.equal((await run(async () => ({ ok: true, json: async () => ({ data: empty, totalCount: 0 }) }))).ok, true);
  assert.equal(state.has('last_error'), false);
});

test('data: a lead whose first card was thrown away is in Act now as the card being worked', () => {
  const root = lead('a', { personId: 'x', stage: 'LOST' });
  const again = lead('b', { personId: 'x', submittedAt: iso('2026-12-07 11:00'), stage: 'CONTACTED' });
  const t = [move('b', '2026-12-07 12:00', 'NEW', 'CONTACTED'), move('a', '2026-12-07 13:00', 'NEW', 'LOST')];
  const { journeys } = judge([root, again], t, '2026-12-30 12:00');
  const open = actNow({ leads: [root, again].map((l) => ({ lead: l, journey: journeys[l.id] })) });
  assert.deepEqual(open.map((x) => [x.lead.id, x.lead.stage, x.journey.leadId]), [['b', 'CONTACTED', 'a']]);
});

test('embed key: also opens the Heatmaps page for reading, never its upload address', () => {
  const admin = require('../.test-build-insights/admin-auth.js');
  const saved = process.env.CLARITY_EMBED_KEY;
  const KEY = 'h'.repeat(32);
  process.env.CLARITY_EMBED_KEY = KEY;
  const q = new URLSearchParams(`embed=1&key=${KEY}`);
  assert.equal(admin.embedKeyOf('GET', '/admin/insights/heatmaps', q), KEY);
  assert.equal(admin.embedKeyOf('POST', '/admin/insights/heatmaps', q), null);
  assert.equal(admin.embedKeyOf('DELETE', '/admin/insights/heatmaps', q), null);
  assert.equal(admin.embedKeyOf('GET', '/admin/insights/heatmaps/upload', q), null);
  process.env.CLARITY_EMBED_KEY = saved ?? '';
});
