// npm run test:insights. The fixtures are real downloads from Clarity (home page, desktop, 31 Dec 2026 to 2 Jan 2027).
const { test } = require('node:test');
const assert = require('node:assert');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

const { parseHeatmap, cleanPath, pathOfFilter, csv, HeatmapError } = require('../.test-build-insights/heatmap/parse.js');
const read = require('../.test-build-insights/heatmap/read.js');

const file = (name) => readFileSync(join(__dirname, 'fixtures', name), 'utf8');
const click = parseHeatmap(file('clarity-click-pc.csv'), 'Clarity_Sparsh_magic_Click_PC_01-02-2027 04 00 PM.csv');
const scroll = parseHeatmap(file('clarity-scroll-pc.csv'), 'Clarity_Sparsh_magic_Scroll_PC_01-02-2027 03 59 PM.csv');
const attention = parseHeatmap(file('clarity-attention-pc.csv'), 'Clarity_Sparsh_magic_Attention_PC_01-02-2027 03 59 PM.csv');

test('the three real files: page, device, dates and views', () => {
  for (const [map, kind] of [[click, 'click'], [scroll, 'scroll'], [attention, 'attention']]) {
    assert.equal(map.kind, kind);
    assert.equal(map.path, '/');
    assert.equal(map.device, 'pc');
    assert.equal(map.from, '2026-12-31');
    assert.equal(map.to, '2027-01-02');
    assert.equal(map.pageViews, 7);
  }
});

test('click map: totals and the first row as Clarity wrote them', () => {
  assert.equal(click.totalClicks, 125);
  assert.equal(click.rows[0].clicks, 8);
  assert.equal(click.rows[0].rank, 1);
  assert.match(click.rows[0].selector, /^#matrix>.*INPUT:nth-of-type\(1\)$/);
  // all 52 rows are kept. Clarity lists 118 of the 125 clicks it counts: the page must not claim they are all shown
  assert.equal(click.rows.length, 52);
  assert.equal(click.rows.reduce((a, r) => a + r.clicks, 0), 118);
  assert.ok(click.rows.every((r) => !/[\n▫]/.test(r.label) && r.label.length <= 120));
});

test('scroll and attention maps: twenty slices, in order', () => {
  assert.equal(scroll.rows.length, 20);
  assert.deepEqual(scroll.rows.map((r) => r.depth), Array.from({ length: 20 }, (_, i) => (i + 1) * 5));
  assert.equal(attention.rows.length, 20);
  assert.equal(attention.rows[10].seconds, 369); // 00:06:09 at 55%
  assert.equal(attention.rows[10].share, 37.02);
});

test('plain figures: worked out by hand from the scroll file', () => {
  // 7 visitors; 6 from 60%, 5 from 75%, 3 at 85%, 1 from 90%
  assert.equal(read.reachShare(scroll.rows, 50), 100);
  assert.equal(read.reachShare(scroll.rows, 60), 86);
  assert.equal(read.halfDepth(scroll.rows), 80);
  assert.deepEqual(read.biggestDrop(scroll.rows), { from: 80, to: 85, lost: 2 });
  assert.equal(read.longestLook(attention.rows).depth, 55);
  assert.equal(read.topClick(click.rows).clicks, 8);
  assert.equal(read.duration(369), '6 min 9 sec');
  assert.equal(read.plural(1, 'click'), '1 click');
  assert.equal(read.plainLabel('DIV.yb-item[2]>INPUT[1]'), 'a form choice or field');
  assert.equal(read.plainLabel('BUTTON.boot-skip[1]'), 'a button with no words');
  assert.equal(read.plainLabel(''), 'an unnamed part of the page');
  assert.equal(read.plainLabel('Find My Next Step'), 'Find My Next Step');
  assert.equal(read.plainLabel('MSME founders'), 'MSME founders');
});

test('maps of one page, device and range are one set; other devices are their own', () => {
  const at = (m, extra) => ({ ...m, uploadedAt: '', ...extra });
  const sets = read.mapSets([at(scroll, { device: 'mobile' }), at(click), at(scroll), at(attention)]);
  assert.equal(sets.length, 2);
  assert.equal(sets[0].device, 'pc');
  assert.ok(sets[0].click && sets[0].scroll && sets[0].attention);
  assert.equal(read.headline(sets[0]), 'Most visitors get well down the page');
  assert.equal(read.pageName('/'), 'Home page');
  assert.equal(read.pageName('/solutions/virtual-chro'), 'Solutions, virtual chro');
});

test('only public pages of this site can be previewed', () => {
  assert.equal(cleanPath('/about/?utm=1#x'), '/about');
  assert.equal(cleanPath('/'), '/');
  for (const bad of ['//evil.com', 'https://evil.com', 'javascript:alert(1)', '/admin/leads', '/Admin', '/api/lead', '/../x', '/a b', 'about']) assert.equal(cleanPath(bad), null, bad);
  assert.equal(pathOfFilter('^https://sparsh-magic\\.vercel\\.app/solutions/pbtaas(\\?.*)?$'), '/solutions/pbtaas');
  assert.equal(pathOfFilter('https://sparsh-magic.vercel.app/about?x=1'), '/about');
  assert.equal(pathOfFilter('^https://x\\.app/(a|b)$'), null);
});

test('files that are not what they should be are refused in words', () => {
  const text = file('clarity-scroll-pc.csv');
  const refuses = (t, name, pattern, override) => assert.throws(() => parseHeatmap(t, name, override), (e) => e instanceof HeatmapError && pattern.test(e.message));
  refuses('a,b\n1,2', 'x.csv', /not a Clarity heatmap/);
  refuses('', 'x.csv', /not a Clarity heatmap/);
  refuses(text.replace('"Scroll"', '"Area"'), 'x_PC_.csv', /Only click, scroll and attention/);
  refuses(text, 'download.csv', /Which device/);
  refuses(text.replace(/vercel\\\.app\//, 'vercel\\.app/(a|b)'), 'x_PC_.csv', /Which page/);
  refuses(text.replace('No. of visitors', 'Visitors'), 'x_PC_.csv', /column/);
  assert.equal(parseHeatmap(text, 'download.csv', { device: 'mobile', path: '/about' }).path, '/about');
  assert.equal(parseHeatmap(text, 'Clarity_X_Scroll_Mobile_1.csv').device, 'mobile');
});

test('csv: quotes, commas, line breaks and the byte order mark', () => {
  assert.deepEqual(csv('\uFEFF"a","b, ""c""\nd"\r\n"1",""\r\n'), [['a', 'b, "c"\nd'], ['1', '']]);
});

const live = require('../.test-build-insights/heatmap/live.js');
const ID = 'a'.repeat(32);
const sent = { id: ID, path: '/about', device: 'pc', depth: 60, seconds: 20, bands: Array(20).fill(1), clicks: { '#go': 2, 'body>main:nth-of-type(1)>p:nth-of-type(3)': 1 } };

test('a recorded view keeps positions only', () => {
  assert.deepEqual(live.parseView(sent), sent);
  assert.equal(live.parseView({ ...sent, path: '/admin/leads' }), null);
  assert.equal(live.parseView({ ...sent, path: 'https://evil.example' }), null);
  assert.equal(live.parseView({ ...sent, id: 'me' }), null);
  assert.equal(live.parseView({ ...sent, bands: [1] }), null);
  assert.equal(live.parseView(null), null);
  // text cannot be smuggled in as a selector, and counts have a ceiling
  assert.deepEqual(live.parseView({ ...sent, clicks: { 'p[title="Asha 98765"]': 1, 'a b': 1, '#ok': 9999 } }).clicks, { '#ok': 500 });
  assert.equal(live.parseView({ ...sent, depth: 400 }).depth, 100);
});

test('views add up into the same maps as a Clarity file, by period', () => {
  const views = [
    { ...sent, day: '2027-01-02', depth: 100 },
    { ...sent, id: 'b'.repeat(32), day: '2026-12-10', depth: 30, seconds: 10, bands: Array(20).fill(0), clicks: { '#go': 1 } },
    { ...sent, id: 'c'.repeat(32), day: '2026-11-01', clicks: {} },
  ];
  const maps = live.liveMaps(views, '2027-01-02');
  const of = (days, kind) => maps.find((m) => m.live === days && m.kind === kind);
  assert.deepEqual([of(30, 'scroll').pageViews, of(7, 'scroll').pageViews, of(90, 'scroll').pageViews], [2, 1, 3]);
  assert.equal(of(30, 'scroll').rows[0].visitors, 2);
  assert.equal(of(30, 'scroll').rows[6].visitors, 1); // 35% down
  assert.equal(of(30, 'click').totalClicks, 4);
  assert.deepEqual(of(30, 'click').rows[0], { rank: 1, selector: '#go', clicks: 3, label: 'DIV[1]' });
  assert.equal(read.plainLabel(of(30, 'click').rows[1].label), 'an unnamed part of the page');
  assert.equal(of(7, 'attention').rows[0].seconds, 1);
  assert.deepEqual(read.mapSets(maps).map((s) => read.rangeKey(s)), ['live30', 'live7', 'live90']);
  // a longer period with nothing more in it is not offered
  assert.deepEqual(read.mapSets(live.liveMaps(views.slice(0, 1), '2027-01-02')).map((s) => s.live), [30]);
});
