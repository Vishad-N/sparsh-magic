'use client';

import { useState } from 'react';

const ATTRITION = 0.18;
const REPLACEMENT = 0.5;

const format = (lakh: number) => {
  const rounded = Math.round(lakh * 10) / 10;
  return rounded < 100 ? `₹${rounded.toLocaleString('en-IN')} lakh` : `₹${(lakh / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} crore`;
};

/** The owner's own version of the ₹72 lakh maths. */
export default function LossCalc() {
  const [people, setPeople] = useState('200');
  const [salary, setSalary] = useState('4');

  const p = Number(people);
  const s = Number(salary);
  const loss = p * ATTRITION * s * REPLACEMENT;
  const valid = Number.isFinite(loss) && p >= 1 && s > 0;

  return (
    <div className="sg-calc" id="loss">
      <h3>Work out your own loss</h3>
      <div className="sg-calc-fields">
        <label className="field">
          <span className="lab">Number of people</span>
          <input className="input" type="number" inputMode="numeric" min={1} value={people} onChange={(e) => setPeople(e.target.value)} />
        </label>
        <label className="field">
          <span className="lab">Average yearly salary (₹ lakh)</span>
          <input className="input" type="number" inputMode="numeric" min={0.5} step={0.5} value={salary} onChange={(e) => setSalary(e.target.value)} />
        </label>
      </div>
      <output className="sg-calc-out" aria-live="polite">
        {valid ? (
          <>
            <b>{format(loss)}</b>
            <span>lost every year. Minimum.</span>
          </>
        ) : (
          <span>Enter your numbers</span>
        )}
      </output>
      <p className="sg-small">Uses 18% leaving each year and the lowest replacement cost (50% of salary).</p>
    </div>
  );
}
