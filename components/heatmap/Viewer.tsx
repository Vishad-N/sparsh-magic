'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import type { Kind } from '@/lib/heatmap/parse';
import { duration, plainLabel, plural, reachShare, type MapSet } from '@/lib/heatmap/read';
import { AttentionIcon, ClickIcon, ScrollIcon } from './icons';
import { headingsOf, locate, sectionAt, settled, stillCopy, VIEWPORTS, type Place } from './preview';

const LAYERS: { id: Kind; label: string; Icon: typeof ClickIcon }[] = [
  { id: 'click', label: 'Clicks', Icon: ClickIcon },
  { id: 'scroll', label: 'Scroll', Icon: ScrollIcon },
  { id: 'attention', label: 'Attention', Icon: AttentionIcon },
];

/** 1 is cool, 5 is hot. `part` is 0 to 1. */
const heat = (part: number) => Math.min(5, Math.max(1, Math.ceil(part * 5)));

type Page = { height: number; headings: { y: number; text: string }[]; places: (Place | null)[] };
type Band = { from: number; to: number; heat: number; value: string; detail: string; part: number };

export default function Viewer({ set }: { set: MapSet }) {
  const [layer, setLayer] = useState<Kind>(set.click ? 'click' : set.scroll ? 'scroll' : 'attention');
  const [html, setHtml] = useState<string | null>(null);
  const [page, setPage] = useState<Page | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const [overlay, setOverlay] = useState(true);
  const [top, setTop] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  const [viewW, viewH] = VIEWPORTS[set.device];
  // fill the column, but never taller than a comfortable screenful
  const scale = width ? Math.min(1, width / viewW, 720 / viewH) : 0;
  const height = page?.height ?? viewH;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const watch = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const stop = new AbortController();
    setFailed(null);
    setHtml(null);
    setPage(null);
    stillCopy(set.path, stop.signal)
      .then(setHtml)
      .catch((err) => !stop.signal.aborted && setFailed(err instanceof Error ? err.message : 'It did not load.'));
    return () => stop.abort();
  }, [set.path, attempt]);

  const measure = useCallback(async () => {
    const doc = frame.current?.contentDocument;
    if (!doc?.body) return;
    await settled(doc);
    doc.defaultView?.scrollTo(0, 0);
    const headings = headingsOf(doc);
    setPage({
      height: Math.max(doc.documentElement.scrollHeight, viewH),
      headings,
      places: (set.click?.rows ?? []).map((row) => locate(doc, row.selector, headings)),
    });
  }, [set.click, viewH]);

  const follow = () => {
    const at = scroller.current!.scrollTop / scale;
    frame.current?.contentWindow?.scrollTo(0, at);
    setTop(at);
  };
  const goTo = (y: number) => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scroller.current?.scrollTo({ top: Math.max(0, y * scale - (viewH * scale) / 3), behavior: calm ? 'auto' : 'smooth' });
    stage.current?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  };

  const clicks = useMemo(() => {
    const rows = set.click?.rows ?? [];
    const most = Math.max(1, ...rows.map((r) => r.clicks));
    return rows.map((row, i) => {
      const place = page?.places[i] ?? null;
      return { ...row, i, place, heat: heat(row.clicks / most), part: row.clicks / most, name: place?.name ?? (set.live ? 'Something no longer shown' : plainLabel(row.label).replace(/^./, (c) => c.toUpperCase())) };
    });
  }, [set.click, set.live, page]);

  const bands = useMemo((): Band[] => {
    if (layer === 'scroll' && set.scroll) {
      const rows = set.scroll.rows;
      return rows.map((r, i) => {
        const share = reachShare(rows, r.depth);
        return { from: rows[i - 1]?.depth ?? 0, to: r.depth, heat: heat(share / 100), part: share / 100, value: `${share}%`, detail: plural(r.visitors, set.live ? 'view' : 'visitor') };
      });
    }
    if (layer === 'attention' && set.attention) {
      const rows = set.attention.rows;
      const most = Math.max(1, ...rows.map((r) => r.seconds));
      return rows.map((r, i) => ({ from: rows[i - 1]?.depth ?? 0, to: r.depth, heat: heat(r.seconds / most), part: r.seconds / most, value: duration(r.seconds), detail: `${r.share}% of the time on the page` }));
    }
    return [];
  }, [layer, set]);

  const listedClicks = clicks.reduce((a, c) => a + c.clicks, 0);
  const deadClicks = clicks.filter((c) => c.place && !c.place.clickable).reduce((a, c) => a + c.clicks, 0);
  const missing = page ? clicks.filter((c) => !c.place).length : 0;
  const listed = showAll ? clicks : clicks.slice(0, 10);

  const tabKeys = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    const have = LAYERS.filter((l) => set[l.id]);
    const next = have[(have.findIndex((l) => l.id === layer) + step + have.length) % have.length];
    setLayer(next.id);
    document.getElementById(`hm-tab-${next.id}`)?.focus();
  };

  return (
    <div className="hm-view">
      <div className="hm-toolbar">
        <div className="hm-tabs" role="tablist" aria-label="Kind of map" onKeyDown={tabKeys}>
          {LAYERS.map(({ id, label, Icon }) => (
            <button key={id} id={`hm-tab-${id}`} type="button" role="tab" aria-selected={layer === id} aria-controls="hm-panel" tabIndex={layer === id ? 0 : -1} disabled={!set[id]} title={set[id] ? undefined : 'Not uploaded for these dates'} onClick={() => setLayer(id)}>
              <Icon />
              {label}
            </button>
          ))}
        </div>
        <label className="hm-switch">
          <input type="checkbox" checked={overlay} onChange={(e) => setOverlay(e.target.checked)} />
          <span aria-hidden="true" />
          Show heat
        </label>
        <p className="hm-legend">
          <span>{layer === 'click' ? 'Fewer clicks' : layer === 'scroll' ? 'Few get here' : 'Skimmed'}</span>
          <i aria-hidden="true" />
          <span>{layer === 'click' ? 'More clicks' : layer === 'scroll' ? 'Most get here' : 'Read slowly'}</span>
        </p>
      </div>

      {set.device === 'pc' && <p className="hm-small-note">This is the desktop page shown small. The list under it names each part.</p>}
      <div className="hm-split" role="tabpanel" id="hm-panel" aria-labelledby={`hm-tab-${layer}`}>
        <div className="hm-stage" ref={stage}>
          <div
            className={`hm-scroller is-${set.device}`}
            ref={scroller}
            onScroll={follow}
            tabIndex={0}
            role="region"
            aria-label="The page with the heatmap over it. Scroll to move down the page."
            style={{ width: scale ? viewW * scale : '100%', height: scale ? viewH * scale : 420 }}
          >
            <div className="hm-canvas" style={{ height: height * scale }}>
              <div className="hm-pin-frame" style={{ height: viewH * scale }}>
                {html && (
                  <iframe ref={frame} title={`Preview of ${set.path}`} sandbox="allow-same-origin" srcDoc={html} onLoad={measure} tabIndex={-1} style={{ width: viewW, height: viewH, transform: `scale(${scale})` }} />
                )}
              </div>
              {page && overlay && (
                <div className="hm-overlay">
                  {layer === 'click' &&
                    [...clicks].reverse().map((c) => {
                      const p = c.place;
                      if (!p) return null;
                      const wide = p.w * p.h > viewW * viewH * 0.2;
                      const size = (36 + Math.sqrt(c.part) * 92) * Math.max(scale, 0.6);
                      const at = { left: (p.x + p.w / 2) * scale, top: (p.y + p.h / 2) * scale };
                      return (
                        <div key={c.i}>
                          {(wide || active === c.i) && <div className={`hm-outline${active === c.i ? ' is-active' : ''}`} style={{ left: p.x * scale, top: p.y * scale, width: p.w * scale, height: p.h * scale }} />}
                          <div className={`hm-spot heat-${c.heat}`} style={{ ...at, width: size, height: size }} />
                          {(c.i < 10 || active === c.i) && (
                            <button type="button" className={`hm-pin heat-${c.heat}${active === c.i ? ' is-active' : ''}`} style={at} aria-label={`${c.i + 1}. ${c.name}, ${plural(c.clicks, 'click')}`} onMouseEnter={() => setActive(c.i)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(c.i)} onBlur={() => setActive(null)}>
                              {c.i + 1}
                              <span className="hm-tip" aria-hidden="true">
                                <b>{plural(c.clicks, 'click')}</b>
                                {c.name}
                              </span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  {bands.map((b) => (
                    <div key={b.to} className={`hm-slice heat-${b.heat}`} style={{ top: `${b.from}%`, height: `${b.to - b.from}%` }}>
                      <span>
                        <b>{b.value}</b>
                        {layer === 'scroll' ? 'reach here' : 'spent here'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {page && layer === 'scroll' && set.scroll && (
                <div className="hm-fold" style={{ top: viewH * scale }}>
                  <span>First screen ends here</span>
                </div>
              )}
            </div>
            {!page && !failed && (
              <div className="hm-loading" role="status">
                <span className="hm-shimmer" />
                <span className="hm-shimmer" />
                <span className="hm-shimmer" />
                <b>Drawing the page</b>
              </div>
            )}
            {failed && (
              <div className="hm-loading" role="alert">
                <b>The page could not be shown.</b>
                <span>{failed}</span>
                <button type="button" className="in-btn" onClick={() => setAttempt(attempt + 1)}>
                  Try again
                </button>
              </div>
            )}
          </div>
        </div>

        <aside className="hm-side">
          {layer === 'click' && set.click && (
            <>
              <h2>Where people click</h2>
              <p className="hm-note">
                {plural(set.click.totalClicks, 'click')} in all{listedClicks < set.click.totalClicks ? `, ${listedClicks} of them on the items ${set.live ? 'listed' : 'Clarity lists'} below` : ''}. Pick a row to find it on the page. Each spot sits at the centre of what was clicked.
              </p>
              {deadClicks > 0 && (
                <p className="hm-callout">
                  <b>{plural(deadClicks, 'click')} landed outside any link or button.</b> People may have expected something to happen there. Look for the rows marked “Not a button”.
                </p>
              )}
              {missing > 0 && <p className="hm-note">{missing === 1 ? '1 clicked item is' : `${missing} clicked items are`} not on the page now, so {missing === 1 ? 'it has' : 'they have'} no spot.</p>}
              <ol className="hm-list">
                {listed.map((c) => (
                  <li key={c.i}>
                    <button type="button" className={active === c.i ? 'is-active' : undefined} disabled={!c.place} onMouseEnter={() => setActive(c.i)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(c.i)} onBlur={() => setActive(null)} onClick={() => c.place && goTo(c.place.y)}>
                      <span className={`hm-no heat-${c.heat}`}>{c.i + 1}</span>
                      <span className="hm-what">
                        <strong>{c.name}</strong>
                        <small>{!page ? 'Looking for it' : !c.place ? 'Not on the page now' : c.place.section}</small>
                        {c.place && !c.place.clickable && <em>Not a button</em>}
                      </span>
                      <span className="hm-count">
                        {c.clicks}
                        <small>{c.clicks === 1 ? 'click' : 'clicks'}</small>
                      </span>
                      <span className="hm-meter" aria-hidden="true">
                        <i className={`heat-${c.heat}`} style={{ transform: `scaleX(${c.part})` }} />
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
              {clicks.length > 10 && (
                <button type="button" className="in-btn hm-more" onClick={() => setShowAll(!showAll)} aria-expanded={showAll}>
                  {showAll ? 'Show the top 10 only' : `Show all ${clicks.length}`}
                </button>
              )}
            </>
          )}
          {layer !== 'click' && bands.length > 0 && (
            <>
              <h2>{layer === 'scroll' ? 'How far people get' : 'Where people spend time'}</h2>
              <p className="hm-note">Each bar is a slice of the page, top to bottom. Pick one to go there.</p>
              <ol className="hm-depth">
                {bands.map((b) => {
                  const middle = ((b.from + b.to) / 200) * height;
                  const here = top + viewH / 2 >= (b.from / 100) * height && top + viewH / 2 < (b.to / 100) * height;
                  return (
                    <li key={b.to}>
                      <button type="button" className={here ? 'is-active' : undefined} aria-label={`${b.from} to ${b.to}% down: ${b.value}, ${b.detail}`} title={page ? sectionAt(page.headings, middle) : undefined} onClick={() => goTo(middle)} disabled={!page}>
                        <span>{b.to}%</span>
                        <span className="hm-meter" aria-hidden="true">
                          <i className={`heat-${b.heat}`} style={{ transform: `scaleX(${Math.max(b.part, 0.015)})` } as CSSProperties} />
                        </span>
                        <span>{b.value}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="hm-note">The left figure is how far down the page the slice ends.</p>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
