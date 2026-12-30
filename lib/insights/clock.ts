/**
 * The working clock. India is a fixed +05:30 (no daylight saving), so nothing here reads the machine's timezone.
 * A day off removes the whole IST day; there are no office hours or holidays. One working day = 24 counted hours.
 */

export const HOUR = 3_600_000;
export const DAY = 24 * HOUR;
export const IST_OFFSET = 19_800_000;

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

/** Epoch ms, or null for an empty or unreadable value. */
export function toMs(value: string | number | Date | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null;
  const ms = value instanceof Date ? value.getTime() : typeof value === 'number' ? value : Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

/** Days since 1 Jan 1970 in India. */
export const istDayNumber = (ms: number) => Math.floor((ms + IST_OFFSET) / DAY);
const dayStart = (day: number) => day * DAY - IST_OFFSET;

/** YYYY-MM-DD in India. */
export const istDate = (ms: number) => new Date(ms + IST_OFFSET).toISOString().slice(0, 10);
/** YYYY-MM-DD HH:mm in India. */
export const istDateTime = (ms: number) => new Date(ms + IST_OFFSET).toISOString().slice(0, 16).replace('T', ' ');

/** 00:00 IST of a real YYYY-MM-DD date, otherwise null. */
export function istDayStart(date: string | null | undefined): number | null {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const utc = Date.parse(`${date}T00:00:00Z`);
  if (!Number.isFinite(utc) || new Date(utc).toISOString().slice(0, 10) !== date) return null;
  return utc - IST_OFFSET;
}

export const allDaysOff = (daysOff: readonly string[] | null | undefined) => WEEKDAYS.every((d) => daysOff?.includes(d));

/** A test for "is this IST day off". All seven days off counts as none. */
function offTest(daysOff: readonly string[] | null | undefined) {
  const off = new Set(allDaysOff(daysOff) ? [] : (daysOff ?? []));
  // 1 Jan 1970 was a Thursday
  return (day: number) => off.has(WEEKDAYS[(((day + 4) % 7) + 7) % 7]);
}

/** The moment `ms` counted milliseconds after `start`. A start on a day off first moves to the next working day. */
export function addWorking(start: number, ms: number, daysOff: readonly string[] | null | undefined): number {
  const isOff = offTest(daysOff);
  let day = istDayNumber(start);
  let at = start;
  let left = ms;
  for (;;) {
    if (isOff(day)) at = dayStart(++day);
    else {
      const end = dayStart(day + 1);
      if (left <= end - at) return at + left;
      left -= end - at;
      at = end;
      day++;
    }
  }
}

/** Counted milliseconds between two moments; 0 when `b` is not after `a`. */
export function workingMs(a: number, b: number, daysOff: readonly string[] | null | undefined): number {
  if (b <= a) return 0;
  const isOff = offTest(daysOff);
  let total = 0;
  for (let day = istDayNumber(a); dayStart(day) < b; day++) {
    if (!isOff(day)) total += Math.min(b, dayStart(day + 1)) - Math.max(a, dayStart(day));
  }
  return total;
}
