/**
 * Fixed, obviously invented figures, shaped like real responses. Show them only when there is no token and no
 * stored snapshot, always labelled SAMPLE DATA, and never store them.
 */
import { DAY } from './clock';
import { clarityDay } from './clarity-parse';

export const SAMPLE_BANNER = "SAMPLE DATA. These are not your website's numbers.";

const traffic = (rows: Record<string, unknown>[]) => ({ metricName: 'Traffic', information: rows });
const split = (dimension: string, shares: [string, number][]) => [
  traffic(shares.map(([name, sessions]) => ({ [dimension]: name, totalSessionCount: String(sessions), totalBotSessionCount: '0', distantUserCount: String(sessions / 2), PagesPerSessionPercentage: 2 }))),
];
const events = (metricName: string, count: number) => ({ metricName, information: [{ sessionsCount: '100', sessionsWithMetricPercentage: count / 2, subTotal: String(count) }] });

/** Sessions for each of the last 14 days, oldest first; null is a missed day. */
const SESSIONS = [100, 120, 140, 110, 90, null, 80, 130, 150, 160, 140, 120, 100, 200];

export function claritySample(now: number) {
  const snapshots = SESSIONS.flatMap((sessions, i) => {
    if (sessions === null) return [];
    const day = new Date(now - (SESSIONS.length - i) * DAY).toISOString().slice(0, 10);
    const all = [
      traffic([{ totalSessionCount: String(sessions), totalBotSessionCount: '10', distantUserCount: '80', PagesPerSessionPercentage: 2 }]),
      events('DeadClickCount', 10),
      events('RageClickCount', 4),
      events('ErrorClickCount', 2),
      events('QuickbackClick', 8),
      events('ScriptErrorCount', 2),
      { metricName: 'ScrollDepth', information: [{ averageScrollDepth: 50 }] },
      { metricName: 'EngagementTime', information: [{ totalTime: '120', activeTime: '60' }] },
    ];
    const dimensions: Record<string, unknown> = {
      ALL: all,
      Device: split('Device', [['Mobile', 60], ['PC', 30], ['Tablet', 10]]),
      Source: split('Source', [['sample-search', 50], ['sample-social', 30], ['direct', 20]]),
      URL: split('Url', [['/sample-page-a', 50], ['/sample-page-b', 30], ['/sample-page-c', 20]]),
      'Country/Region': split('Country/Region', [['Sample country A', 80], ['Sample country B', 20]]),
      Browser: split('Browser', [['Sample browser A', 70], ['Sample browser B', 30]]),
    };
    return [{ day, fetchedAt: `${day}T23:59:00.000Z`, onSchedule: true, dimensions }];
  });
  return { snapshots, days: snapshots.map((s) => clarityDay(s.dimensions.ALL, s)) };
}
