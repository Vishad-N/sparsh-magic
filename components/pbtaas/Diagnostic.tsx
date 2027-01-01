'use client';

import { useRef, useState } from 'react';
import Button from '@/components/Button';
import { problemGroups, problems, quizQuestions } from '@/lib/pbtaas-problems';
import LeakMap from './LeakMap';
import Results from './Results';
import './profit.css';
import './diagnostic.css';

type Lang = 'en' | 'hi';

const groups = problemGroups.map((g) => ({ ...g, items: quizQuestions.filter((n) => g.items.includes(n)) }));
/** Question order: area by area. */
const order = groups.flatMap((g, area) => g.items.map((n) => ({ n, area })));
const total = order.length;

const words = {
  en: { yes: 'Yes, that’s us', no: 'No, we’re fine', think: 'Ask yourself', back: 'Previous', skip: 'Skip' },
  hi: { yes: 'हाँ, यही हाल है', no: 'नहीं, ठीक है', think: 'खुद से पूछें', back: 'पिछला', skip: 'छोड़ें' },
};

/** One question at a time. Every "yes" raises that area's block; results show impact and modules. */
export default function Diagnostic() {
  const [lang, setLang] = useState<Lang>('en');
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [showResult, setShowResult] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const { n, area } = order[at];
  const p = problems[n - 1];
  const t = words[lang];
  const chosen = problems.filter((q) => answers[q.n]);
  const counts = groups.map((g) => g.items.filter((i) => answers[i]).length);
  const answered = Object.keys(answers).length;
  const done = answered === total;
  const inArea = order.filter((q) => q.area === area);
  // "Start here" = the area with the most "yes" answers.
  const first = groups[counts.indexOf(Math.max(...counts))];
  // the two open solutions come from that area
  const ranked = [...chosen].sort((a, b) => Number(first.items.includes(b.n)) - Number(first.items.includes(a.n)));

  const jump = (i: number) => {
    const open = order.findIndex((q) => q.area === i && answers[q.n] === undefined);
    setAt(open >= 0 ? open : order.findIndex((q) => q.area === i));
  };

  /** Next unanswered question after this one, wrapping round; stays put when all are answered. */
  const advance = (next: Record<number, boolean>) => {
    for (let step = 1; step < order.length; step++) {
      const i = (at + step) % order.length;
      if (next[order[i].n] === undefined) return setAt(i);
    }
  };

  const answer = (value: boolean) => {
    const next = { ...answers, [n]: value };
    setAnswers(next);
    advance(next);
  };

  const reveal = () => {
    setShowResult(true);
    requestAnimationFrame(() => resultRef.current?.focus());
  };

  return (
    <section className="pbt-sec pbt-fieldsec" id="check">
      <div className="wrap">
        <h2>Check your department profit score</h2>
        <p className="pbt-lead">Ten quick questions, yes or no. See your results whenever you like.</p>

        <div className="dg">
          <div className="dg-map">
            <p className="dg-count" role="status">
              <b key={chosen.length}>{chosen.length}</b>
              <span>{chosen.length === 1 ? 'profit leak found' : 'profit leaks found'}</span>
            </p>
            <LeakMap counts={counts} active={area} onPick={jump} />
            <div className="dg-areas" role="group" aria-label="Problem areas">
              {groups.map((g, i) => {
                const seen = g.items.filter((q) => answers[q] !== undefined).length;
                return (
                  <button key={g.en} type="button" lang={lang} aria-pressed={area === i} onClick={() => jump(i)}>
                    <span>{g[lang]}</span>
                    <small>
                      {seen}/{g.items.length}
                    </small>
                    <i style={{ transform: `scaleX(${seen / g.items.length})` }} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="dg-ask">
            <div className="dg-head">
              <p>
                <span lang={lang}>{groups[area][lang]}</span>, question {inArea.findIndex((q) => q.n === n) + 1} of {inArea.length}
              </p>
              <div className="dg-lang" role="group" aria-label="Language">
                {(['en', 'hi'] as Lang[]).map((l) => (
                  <button key={l} type="button" lang={l} aria-pressed={lang === l} onClick={() => setLang(l)}>
                    {l === 'en' ? 'English' : 'हिंदी'}
                  </button>
                ))}
              </div>
            </div>

            <div className="dg-q" lang={lang} aria-live="polite">
              <div key={n}>
                <h3>{p[lang].problem}</h3>
                <p>
                  <b>{t.think}:</b> {p[lang].question}
                </p>
              </div>
            </div>

            <div className="dg-answers" lang={lang}>
              <button type="button" className="dg-yes" aria-pressed={answers[n] === true} onClick={() => answer(true)}>
                {t.yes}
              </button>
              <button type="button" className="dg-no" aria-pressed={answers[n] === false} onClick={() => answer(false)}>
                {t.no}
              </button>
            </div>

            <div className="dg-steps" lang={lang}>
              <button type="button" disabled={at === 0} onClick={() => setAt(at - 1)}>
                {t.back}
              </button>
              <button type="button" disabled={at === order.length - 1} onClick={() => setAt(at + 1)}>
                {t.skip}
              </button>
            </div>

            <div className="dg-foot">
              <div className="dg-progress" role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answered}>
                <i style={{ transform: `scaleX(${answered / total})` }} />
              </div>
              <p>
                {done ? (chosen.length ? 'All answered. Your results are ready.' : 'All answered. No leaks found.') : `${answered} of ${total} answered`}
              </p>
              <Button variant="lime" disabled={!chosen.length} onClick={reveal}>
                See my results
              </Button>
            </div>
          </div>
        </div>

        {showResult && chosen.length > 0 && (
          <div className="dg-result" ref={resultRef} tabIndex={-1}>
            <Results chosen={ranked} lang={lang} startWith={first[lang]} />
          </div>
        )}
      </div>
    </section>
  );
}
