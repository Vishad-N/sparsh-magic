'use client';

import { useState } from 'react';
import Button from '@/components/Button';
import './check.css';

const departments: [string, boolean][] = [
  ['Sales', true],
  ['Accounts', false],
  ['Dispatch', false],
  ['HR', false],
  ['Service', true],
];

const signs = [
  'You chase updates on calls and WhatsApp every day',
  'Decisions wait for you, even small ones',
  'Departments blame each other when a customer complains',
  'Good people leave, and the work slows down with them',
  'Profit grows only when you push harder',
];

/**
 * The client's org chart (owner on top, phone in hand, each department earning or spending)
 * beside five yes/no questions. Every "yes" is one more call ringing the owner's phone;
 * three or more shows the client's turn line.
 */
export default function OwnerCheck() {
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const yes = Object.values(answers).filter(Boolean).length;

  return (
    <div className="oc">
      <div className="oc-chart">
        <div className="oc-owner">
          <span className="oc-phone" data-ringing={yes > 0} aria-hidden="true">
            <svg key={yes} viewBox="0 0 24 24">
              <rect x="7" y="3" width="10" height="18" rx="2.5" />
              <path d="M11 17.5h2" />
            </svg>
            {yes > 0 && <b key={`n${yes}`}>{yes}</b>}
          </span>
          <div>
            <strong>You, the owner</strong>
            <span>
              {yes === 0 ? 'Every department reports to you' : `${yes} ${yes === 1 ? 'problem keeps' : 'problems keep'} landing on your phone`}
            </span>
          </div>
        </div>

        <ul className="oc-tree">
          {departments.map(([name, earning]) => (
            <li key={name} data-earning={earning}>
              <svg className="oc-flow" viewBox="0 0 48 2" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 1H48" />
              </svg>
              <span className="oc-dept">
                {name}
                <em>₹ {earning ? 'Earning' : 'Spending'}</em>
              </span>
            </li>
          ))}
        </ul>

        <p className="oc-quick">
          If your accounts, dispatch or HR team had to pay its own salary from what it adds to profit, which one would survive the month?
        </p>
      </div>

      <div className="oc-check">
        <h3>What this looks like on the ground</h3>
        {signs.map((sign, i) => (
          <fieldset key={sign}>
            <legend>{sign}</legend>
            <div className="oc-choice">
              {[true, false].map((value) => (
                <label key={String(value)}>
                  <input type="radio" name={`sign-${i}`} checked={answers[i] === value} onChange={() => setAnswers((a) => ({ ...a, [i]: value }))} />
                  <span>{value ? 'Yes' : 'No'}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <div className="oc-meter" data-hit={yes >= 3} aria-hidden="true">
          {signs.map((sign, i) => (
            <i key={sign} data-on={i < yes} />
          ))}
        </div>
        <p className="pc-verdict" role="status" data-hit={yes >= 3}>
          {yes >= 3
            ? 'If you ticked three or more, the problem isn’t your people. It’s that your departments were never built to earn.'
            : `${yes} of 5 ticked yes. Three or more means your departments were never built to earn.`}
        </p>
        <Button href="#check" variant="lime">
          Check My Department Profit Score
        </Button>
      </div>
    </div>
  );
}
