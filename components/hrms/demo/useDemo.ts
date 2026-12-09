'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { APPROVALS, CANDIDATES, FEED, STAGES, type Approval, type Candidate, type Feed, type Tab } from './data';

/** All state for the fake live demo. Nothing leaves the browser. */
export function useDemo() {
  const [tab, setTab] = useState<Tab>('overview');
  const [query, setQuery] = useState('');
  const [approvals, setApprovals] = useState<Approval[]>(APPROVALS);
  const [feed, setFeed] = useState<Feed[]>(FEED);
  const [cands, setCands] = useState<Candidate[]>(CANDIDATES);
  const [joinedNow, setJoinedNow] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const n = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const log = useCallback((icon: Feed['icon'], text: string) => {
    setFeed((f) => [{ id: `n${n.current++}`, icon, text, when: 'Just now' }, ...f].slice(0, 6));
  }, []);

  const decide = useCallback(
    (a: Approval, ok: boolean) => {
      setApprovals((l) => l.filter((x) => x.id !== a.id));
      const t = `${a.what} ${ok ? 'approved' : 'declined'} for ${a.who}`;
      log(ok ? 'check' : 'x', t);
      notify(t);
    },
    [log, notify],
  );

  const advance = useCallback(
    (c: Candidate) => {
      if (c.stage >= STAGES.length - 1) return;
      const next = c.stage + 1;
      setCands((l) => l.map((x) => (x.id === c.id ? { ...x, stage: next } : x)));
      if (next === STAGES.length - 1) {
        setJoinedNow((j) => j + 1);
        log('join', `${c.name} joined as ${c.role.toLowerCase()}`);
        notify(`${c.name} joined. Headcount is up by one.`);
      } else {
        notify(`${c.name} moved to ${STAGES[next]}`);
      }
    },
    [log, notify],
  );

  const go = useCallback((t: Tab) => setTab(t), []);
  const search = useCallback((q: string) => {
    setQuery(q);
    if (q) setTab('people');
  }, []);

  return { tab, go, query, search, approvals, decide, feed, cands, advance, joinedNow, toast, notify };
}
export type Demo = ReturnType<typeof useDemo>;
