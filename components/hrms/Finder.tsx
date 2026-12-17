'use client';

import { useRef, useState } from 'react';
import Button from '@/components/Button';
import { waLink } from '@/lib/data';
import { hrmsName } from '@/lib/hrms';
import { hrmsTriggers, type HrmsTrigger } from '@/lib/hrms-triggers';
import './finder.css';

type Lang = 'en' | 'hi';
const langAttr = { en: 'en', hi: 'hi-Latn' };

function Answer({ t, lang }: { t: HrmsTrigger; lang: Lang }) {
  return (
    <div className="ho-ans" key={`${t.n}-${lang}`}>
      <p className="ho-ans-label">Your question</p>
      <h3 lang={langAttr[lang]}>{t.ask[lang]}</h3>
      <p className="ho-ans-label">What {hrmsName} gives you</p>
      <p className="ho-ans-get" lang={langAttr[lang]}>
        {t.get[lang]}
      </p>
      <p className="ho-ans-label">Modules that handle it</p>
      <ul className="ho-ans-mods">
        {t.modules.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>
      <div className="ho-ans-cta">
        {/* a plain anchor: data-pick-plan preselects the trial in the request form */}
        <a className="btn btn-lime" href="#start" data-pick-plan="trial">
          Start free trial
        </a>
        <Button href={waLink(`${hrmsName}: ${t.ask.en}`)} variant="ghost">
          Ask on WhatsApp
        </Button>
      </div>
    </div>
  );
}

/** Twelve owner questions; picking one shows what the product gives back. */
export default function Finder() {
  const [lang, setLang] = useState<Lang>('en');
  const [active, setActive] = useState(1);
  const list = useRef<HTMLUListElement>(null);
  const current = hrmsTriggers.find((t) => t.n === active) ?? hrmsTriggers[0];

  const pick = (n: number) => {
    setActive(n);
    // Stacked layout: the previous answer collapses, which can push the tapped row off screen.
    requestAnimationFrame(() => list.current?.querySelector(`[data-n="${n}"]`)?.scrollIntoView({ block: 'nearest' }));
  };

  return (
    <div className="ho-finder">
      <div className="ho-lang" role="group" aria-label="Language">
        {(['en', 'hi'] as Lang[]).map((l) => (
          <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
            {l === 'en' ? 'English' : 'Hinglish'}
          </button>
        ))}
      </div>
      <div className="ho-finder-grid">
        <ul className="ho-finder-list" ref={list}>
          {hrmsTriggers.map((t) => (
            <li key={t.n}>
              <button
                type="button"
                data-n={t.n}
                aria-pressed={t.n === active}
                aria-controls={`ho-answer-pinned ho-answer-inline-${t.n}`}
                onClick={() => pick(t.n)}
              >
                <span className="num" aria-hidden="true">
                  {t.n}
                </span>
                <span lang={langAttr[lang]}>{t.title[lang]}</span>
              </button>
              <div className="ho-finder-inline" id={`ho-answer-inline-${t.n}`} aria-live="polite">
                {t.n === active && <Answer t={t} lang={lang} />}
              </div>
            </li>
          ))}
        </ul>
        <div className="ho-finder-pinned">
          <div id="ho-answer-pinned" aria-live="polite">
            <Answer t={current} lang={lang} />
          </div>
        </div>
      </div>
    </div>
  );
}
