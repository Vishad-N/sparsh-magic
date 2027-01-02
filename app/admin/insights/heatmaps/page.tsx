import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { DesktopIcon, HeatArt, PhoneIcon, TabletIcon } from '@/components/heatmap/icons';
import Remove from '@/components/heatmap/Remove';
import Uploader from '@/components/heatmap/Uploader';
import Viewer from '@/components/heatmap/Viewer';
import { oneOfEach, period, withQuery, type Query } from '@/components/insights/ui';
import { isAdmin, isEmbedKey } from '@/lib/admin-auth';
import { clarityId } from '@/lib/clarity';
import { splitRows } from '@/lib/insights/clarity-parse';
import { readClarity } from '@/lib/insights/data';
import { cleanPath, type Device } from '@/lib/heatmap/parse';
import { biggestDrop, DEVICE_NAMES, duration, FEW_VIEWS, halfDepth, headline, longestLook, mapSets, pageName, plainLabel, plural, rangeKey, reachShare, topClick, viewsOf, type MapSet, type StoredFile } from '@/lib/heatmap/read';
import { liveMaps } from '@/lib/heatmap/live';
import { listHeatmaps } from '@/lib/heatmap/store';
import { listViews, today } from '@/lib/heatmap/views';
import { getDb } from '@/lib/payments/db';
import './heatmaps.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Heatmaps' };

const BASE = '/admin/insights/heatmaps';
const DEVICE_ICONS = { pc: DesktopIcon, tablet: TabletIcon, mobile: PhoneIcon };

async function load(): Promise<{ files: StoredFile[]; problem: 'nodb' | 'failed' | null }> {
  const db = getDb();
  if (!db) return { files: [], problem: 'nodb' };
  try {
    const [uploads, views] = await Promise.all([listHeatmaps(db), listViews(db)]);
    return { files: [...liveMaps(views, today()), ...uploads], problem: null };
  } catch (err) {
    console.error('[heatmaps] could not read the maps', err);
    return { files: [], problem: 'failed' };
  }
}

/** Visits by page from Clarity's daily data, so pages without a map are still seen. Empty when there are none. */
async function visitsByPage(now: number) {
  const { snapshots, sample } = await readClarity(now);
  const visits = new Map<string, number>();
  if (sample) return visits;
  const since = new Date(now - 30 * 86_400_000).toISOString().slice(0, 10);
  for (const snap of snapshots) {
    if (snap.day < since || !snap.onSchedule) continue;
    for (const row of splitRows(snap.dimensions.URL) ?? []) {
      let path: string | null = null;
      try {
        const url = new URL(row.label);
        if (!/^(localhost|127\.)/.test(url.hostname)) path = cleanPath(url.pathname);
      } catch {
        path = cleanPath(row.label);
      }
      if (path) visits.set(path, (visits.get(path) ?? 0) + row.sessions);
    }
  }
  return visits;
}

/** A small drawing of the page: each slice as warm as the share of visitors who reach it. */
function Profile({ set }: { set: MapSet | undefined }) {
  const rows = set?.scroll?.rows;
  return (
    <svg className="hm-profile" viewBox="0 0 72 128" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="70" height="126" rx="10" className="hm-profile-page" />
      {rows?.map((r, i) => {
        const share = reachShare(rows, r.depth) / 100;
        return <rect key={r.depth} className={`heat-${Math.max(1, Math.ceil(share * 5))}`} x="7" y={7 + (i * 114) / rows.length} width={Math.max(4, 58 * share)} height={114 / rows.length - 1.5} rx="1.5" />;
      }) ?? [16, 30, 44, 66, 80, 94, 108].map((y, i) => <rect key={y} className="hm-profile-blank" x="9" y={y} width={[40, 54, 30, 54, 48, 54, 34][i]} height="6" rx="3" />)}
    </svg>
  );
}

function Card({ path, sets, visits, link }: { path: string; sets: MapSet[]; visits: number | undefined; link: (q: Query) => string }) {
  // the last 30 days on the busiest device; a Clarity file when nothing is recorded yet
  const latest = [...sets].sort((a, b) => Number(b.live === 30) - Number(a.live === 30) || (a.live && b.live ? viewsOf(b) - viewsOf(a) : 0))[0];
  const top = latest.click && topClick(latest.click.rows);
  const devices = (['pc', 'tablet', 'mobile'] as const).filter((d) => sets.some((s) => s.device === d));
  return (
    <li className="hm-card">
      <Profile set={latest} />
      <div className="hm-card-body">
        <h3>
          <a href={link({ page: path })}>{pageName(path)}</a>
        </h3>
        <p className="hm-card-say">{headline(latest)}</p>
        <dl>
          <div>
            <dt>Page views</dt>
            <dd>{viewsOf(latest).toLocaleString('en-IN')}</dd>
          </div>
          {latest.click && (
            <div>
              <dt>Clicks</dt>
              <dd>{latest.click.totalClicks.toLocaleString('en-IN')}</dd>
            </div>
          )}
          {latest.scroll && (
            <div>
              <dt>Reach halfway</dt>
              <dd>{reachShare(latest.scroll.rows, 50)}%</dd>
            </div>
          )}
          {visits !== undefined && (
            <div>
              <dt>Visits, 30 days</dt>
              <dd>{visits.toLocaleString('en-IN')}</dd>
            </div>
          )}
        </dl>
        {/* our own recording stores no page text, so only a Clarity file can name the item here */}
        {top && !latest.live && <p className="hm-card-top">Most clicked: {plainLabel(top.label)}</p>}
        <ul className="hm-card-devices" aria-label={`Devices for ${pageName(path)}`}>
          {devices.map((d) => {
            const Icon = DEVICE_ICONS[d];
            return (
              <li key={d}>
                <a href={link({ page: path, device: d })}>
                  <Icon size={18} />
                  {DEVICE_NAMES[d]}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}

function Facts({ set }: { set: MapSet }) {
  const top = set.click && topClick(set.click.rows);
  const drop = set.scroll && biggestDrop(set.scroll.rows);
  const look = set.attention && longestLook(set.attention.rows);
  return (
    <dl className="hm-facts">
      {set.scroll && (
        <div className="is-scroll">
          <dt>{set.live ? 'Half of page views get at least' : 'Half of your visitors get at least'}</dt>
          <dd>{halfDepth(set.scroll.rows)}%</dd>
          <dd className="hm-fact-more">of the way down. {drop ? `The biggest drop is between ${drop.from}% and ${drop.to}%.` : 'Nobody drops off.'}</dd>
        </div>
      )}
      {top && (
        <div className="is-click">
          <dt>The most clicked item got</dt>
          <dd>{plural(top.clicks, 'click')}</dd>
          <dd className="hm-fact-more">out of {set.click!.totalClicks.toLocaleString('en-IN')} on this page.</dd>
        </div>
      )}
      {look && (
        <div className="is-look">
          <dt>{set.live ? 'On screen longest' : 'People stay longest'}</dt>
          <dd>{look.depth - 5}% to {look.depth}%</dd>
          <dd className="hm-fact-more">down the page, about {duration(look.seconds)}.</dd>
        </div>
      )}
    </dl>
  );
}

/**
 * Also shown inside the CRM's frame with `?embed=1&key=…` and no password. It then only reads: these maps are
 * page totals from Clarity, with nothing about any lead.
 */
export default async function HeatmapsPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const query = oneOfEach(searchParams);
  const byKey = query.embed === '1' && isEmbedKey(query.key);
  if (!byKey && !isAdmin(headers().get('authorization'))) notFound();

  const keep: Query = byKey ? { embed: '1', key: query.key } : {};
  const link = (q: Query) => withQuery(BASE, { ...keep, ...q });
  const clarityUrl = clarityId ? `https://clarity.microsoft.com/projects/view/${clarityId}/heatmaps` : 'https://clarity.microsoft.com/projects';

  const [{ files, problem }, visits] = await Promise.all([load(), visitsByPage(Date.now())]);
  const all = mapSets(files);
  const path = query.page ? cleanPath(query.page) : null;
  const forPage = path ? all.filter((s) => s.path === path) : [];

  const notice = problem && (
    <p className="in-notice is-amber" role="alert">
      <b>{problem === 'nodb' ? 'No database is connected.' : 'The saved maps could not be read.'}</b>{' '}
      {problem === 'nodb' ? 'Set DATABASE_URL, then restart the site.' : 'Reload in a minute. Nothing has been lost.'}
    </p>
  );

  if (path && forPage.length) {
    const devices = (['pc', 'tablet', 'mobile'] as const).filter((d) => forPage.some((s) => s.device === d));
    // open on the device with the most recorded views
    const busiest = forPage.filter((s) => s.live === 30).sort((a, b) => viewsOf(b) - viewsOf(a))[0]?.device;
    const device = devices.find((d) => d === query.device) ?? busiest ?? devices[0];
    const ranges = forPage.filter((s) => s.device === device);
    const set = ranges.find((s) => rangeKey(s) === query.range) ?? ranges[0];
    const views = viewsOf(set);
    return (
      <div className="hm">
        <a className="hm-back" href={link({})}>
          All pages
        </a>
        <header className="hm-head">
          <div>
            <h1>{pageName(path)}</h1>
            <p>
              {headline(set)}. {plural(views, 'page view')}, {set.live ? `last ${set.live} days, updating as people visit` : `${period(set.from, set.to)}, from Clarity`}.
            </p>
          </div>
          <nav className="hm-seg" aria-label="Device">
            {devices.map((d: Device) => {
              const Icon = DEVICE_ICONS[d];
              return (
                <a key={d} href={link({ page: path, device: d })} aria-current={d === device ? 'true' : undefined}>
                  <Icon />
                  {DEVICE_NAMES[d]}
                </a>
              );
            })}
          </nav>
        </header>
        {ranges.length > 1 && (
          <nav className="hm-ranges" aria-label="Dates">
            {ranges.map((r) => (
              <a key={rangeKey(r)} href={link({ page: path, device, range: rangeKey(r) })} aria-current={r === set ? 'true' : undefined}>
                {r.live ? `Last ${r.live} days` : `Clarity file, ${period(r.from, r.to)}`}
              </a>
            ))}
          </nav>
        )}
        {views < FEW_VIEWS && (
          <p className="hm-early">
            <b>Early days.</b> With {plural(views, 'page view')}, one visitor can swing these figures. Treat them as hints, not proof.
          </p>
        )}
        <Facts set={set} />
        <Viewer key={`${set.path}|${set.device}|${rangeKey(set)}`} set={set} />
        <footer className="hm-foot">
          <span>
            The page shown is today&rsquo;s. If it changed {set.live ? 'during this period' : `after ${period(set.from, set.to).split(' to ')[1]}`}, some spots may sit differently.
          </span>
          {!byKey && !set.live && <Remove query={new URLSearchParams({ path: set.path, device: set.device, from: set.from, to: set.to }).toString()} />}
        </footer>
      </div>
    );
  }

  const pages = [...new Set(all.map((s) => s.path))];
  const waiting = [...visits].filter(([p]) => !pages.includes(p)).sort((a, b) => b[1] - a[1]).slice(0, 8);
  return (
    <div className="hm">
      <header className="hm-band">
        <div>
          <h1>Heatmaps</h1>
          <p>See where visitors click, how far they scroll and what holds their eye. Updates as people visit.</p>
          {!byKey && (
            <a className="hm-cta" href="#add">
              Add a Clarity file
            </a>
          )}
        </div>
        <HeatArt />
      </header>
      {notice}
      {path && !problem && (
        <p className="in-notice" role="status">
          <b>No map for {path} yet.</b> One appears after its next visit.
        </p>
      )}
      {pages.length > 0 ? (
        <>
          <h2 className="hm-h2">Your pages</h2>
          <ul className="hm-cards">
            {pages.map((p) => (
              <Card key={p} path={p} sets={all.filter((s) => s.path === p)} visits={visits.get(p)} link={link} />
            ))}
          </ul>
        </>
      ) : (
        !problem && (
          <div className="hm-none">
            <Profile set={undefined} />
            <div>
              <h2>No maps yet</h2>
              <p>Maps appear here by themselves, within a minute of someone visiting the website.</p>
            </div>
          </div>
        )
      )}
      {waiting.length > 0 && (
        <>
          <h2 className="hm-h2">Visited, but no map yet</h2>
          <ul className="hm-waiting">
            {waiting.map(([p, n]) => (
              <li key={p}>
                <span>{pageName(p)}</span>
                <span>{plural(n, 'visit')} in 30 days</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {!byKey && <Uploader clarityUrl={clarityUrl} />}
    </div>
  );
}
