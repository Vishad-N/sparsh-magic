'use client';

import { useState } from 'react';
import Button from '@/components/Button';
import { waLink } from '@/lib/data';
import { vchroTriggers } from '@/lib/vchro-triggers';

type Lang = 'en' | 'hi';
const MARK: Record<Lang, string> = { en: 'This is us', hi: 'यही हाल है' };

/** Twelve owner statements. Ticking one opens what CHROxpert puts in place for it. */
export default function SelfCheck() {
  const [lang, setLang] = useState<Lang>('en');
  const [ticked, setTicked] = useState<number[]>([]);
  const k = ticked.length;
  const asks = vchroTriggers.filter((t) => ticked.includes(t.n)).map((t) => t.ask.en);
  const l = lang === 'hi' ? 'hi' : undefined;

  return (
    <div className="cx-qa">
      <div className="cx-lang" role="group" aria-label="Language">
        <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
          English
        </button>
        <button type="button" aria-pressed={lang === 'hi'} lang="hi" onClick={() => setLang('hi')}>
          हिंदी
        </button>
      </div>

      <ul className="cx-qa-list">
        {vchroTriggers.map((t) => {
          const on = ticked.includes(t.n);
          return (
            <li key={t.n} data-on={on}>
              <button
                type="button"
                aria-pressed={on}
                aria-controls={`cx-qa-${t.n}`}
                onClick={() => setTicked((v) => (v.includes(t.n) ? v.filter((n) => n !== t.n) : [...v, t.n]))}
              >
                <span className="cx-qa-ask" lang={l}>
                  {t.ask[lang]}
                </span>
                <span className="cx-qa-mark" lang={l}>
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M4.5 10.5l3.5 3.5 7.5-8" />
                  </svg>
                  {MARK[lang]}
                </span>
              </button>
              <div className="cx-qa-answer" id={`cx-qa-${t.n}`} hidden={!on}>
                <h4>What vCHROXpert puts in place</h4>
                <p lang={l}>{t.get[lang]}</p>
                <h4>CHRO responsibilities covered</h4>
                <ul>
                  {t.covers.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="cx-qa-foot">
        <p aria-live="polite">
          <b>
            {k} of {vchroTriggers.length} apply to you
          </b>
          {k > 0 && <span>You ticked {k}. Here is what vCHROXpert puts in place for each.</span>}
        </p>
        <div className="btn-row">
          <Button href="#start" variant="lime">
            See My ₹30 Lakh Savings Plan
          </Button>
          {k > 0 && (
            <Button href={waLink(`vCHROXpert: ${asks.join('; ')}`.slice(0, 1500))} variant="ghost">
              Send these on WhatsApp
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
