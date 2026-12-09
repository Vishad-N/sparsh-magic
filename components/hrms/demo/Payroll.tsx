'use client';

import { useEffect, useRef, useState } from 'react';
import { PAYROLL, PAY_SPLIT, RUN_STEPS, type Month } from './data';
import { Donut } from './charts';
import { Icon } from './icons';
import type { Demo } from './useDemo';

export default function Payroll({ d }: { d: Demo }) {
  const [m, setM] = useState<Month>('Oct');
  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  const reset = (x: Month) => {
    window.clearTimeout(t.current);
    setM(x);
    setStep(0);
    setRunning(false);
  };
  const run = () => {
    if (running || step >= RUN_STEPS.length) return;
    setRunning(true);
    const next = (i: number) => {
      setStep(i);
      if (i < RUN_STEPS.length) t.current = window.setTimeout(() => next(i + 1), 650);
      else {
        setRunning(false);
        d.notify(`${m} payroll processed. Payslips are ready.`);
      }
    };
    next(1);
  };
  const p = PAYROLL[m];
  return (
    <div className="dm-split">
      <div className="dm-card">
        <div className="dm-tools">
          <div className="seg-ctl" role="group" aria-label="Month">
            {(Object.keys(PAYROLL) as Month[]).map((x) => (
              <button key={x} type="button" aria-pressed={m === x} onClick={() => reset(x)}>{x}</button>
            ))}
          </div>
          <button type="button" className="dm-btn" onClick={run} disabled={running || step >= RUN_STEPS.length}>
            <Icon name="play" size={15} />{step >= RUN_STEPS.length ? 'Processed' : running ? 'Running' : 'Run payroll'}
          </button>
        </div>
        <div className="dm-pay">
          <Donut parts={PAY_SPLIT.map(([, c], i) => ({ v: p.split[i], c }))} big={`₹${p.total} Cr`} small={`${p.delta} vs budget`} />
          <ul className="ha-pay-list">
            {PAY_SPLIT.map(([n, c], i) => (
              <li key={n}><i style={{ background: c }} />{n}<b>{p.split[i]}%</b></li>
            ))}
          </ul>
        </div>
      </div>
      <aside className="dm-card dm-detail">
        <h3>{m} payroll run</h3>
        <p>Four checks before payslips go out</p>
        <ol className="dm-steps">
          {RUN_STEPS.map((s, i) => (
            <li key={s} data-s={i < step ? 'done' : i === step && running ? 'now' : 'todo'}>
              <span>{i < step ? <Icon name="check" size={14} /> : i + 1}</span>{s}
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}
