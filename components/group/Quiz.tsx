'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import Button from '@/components/Button';
import PhoneField from '@/components/PhoneField';
import { isPhone, phoneError } from '@/lib/phone';
import IndustrySelect from '@/components/IndustrySelect';
import { attribution } from '@/lib/attribution';
import { waLink } from '@/lib/data';
import { quiz, toolIds, toolLogos, tools } from '@/lib/group';
import { reveal, sendLead } from '@/lib/send-lead';
import './quiz.css';

const questions = [
  { legend: 'How many people work in your company?', short: 'Team size', options: quiz.sizes },
  { legend: 'What hurts most right now?', short: 'Biggest problem', options: quiz.pains.map((p) => p.label) },
  { legend: 'What do you want in the next 12 months?', short: '12-month goal', options: quiz.goals },
];

const emptyAnswers: (number | null)[] = [null, null, null];
const emptyFields = { name: '', phone: '', email: '', industry: '', website: '' };
type Field = keyof typeof emptyFields;

/** Three questions, then the matching tool and a short lead form. */
export default function Quiz({ intro }: { intro: ReactNode }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(emptyAnswers);
  const [v, setV] = useState(emptyFields);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [failure, setFailure] = useState('');
  const [height, setHeight] = useState<number>();

  const sent = status === 'sending' || status === 'done';

  const root = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const pointer = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  // After the visitor moves between screens, put focus on the new screen's heading.
  useEffect(() => {
    if (!moved.current) return;
    root.current?.querySelector<HTMLElement>('[data-focus]')?.focus();
  }, [step, sent]);

  const go = (to: number) => {
    clearTimeout(timer.current);
    moved.current = true;
    pointer.current = false;
    setStep(to);
  };

  const reset = () => {
    go(0);
    setAnswers(emptyAnswers);
    setV(emptyFields);
    setErrors({});
    setStatus('idle');
  };

  const choose = (i: number) => setAnswers((a) => a.map((old, k) => (k === step ? i : old)));

  // Pointer choices advance by themselves. Arrow keys also select radios, so
  // keyboard users advance with Enter or the Next button instead.
  const advanceFromPointer = () => {
    if (!pointer.current) return;
    clearTimeout(timer.current);
    const to = step + 1;
    timer.current = setTimeout(() => go(to), 150);
  };

  const set = (k: Field, value: string) => setV((s) => ({ ...s, [k]: value }));

  const pain = quiz.pains[answers[1] ?? 0];
  const tool = tools[pain.tool];

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sent) return;
    const next: typeof errors = {};
    if (v.name.trim().length < 2) next.name = 'Enter your name.';
    if (!isPhone(v.phone)) next.phone = phoneError(v.phone);
    if (v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim())) next.email = 'Check the email address.';
    setErrors(next);
    const first = (Object.keys(next) as Field[])[0];
    if (first) {
      root.current?.querySelector<HTMLElement>(`#sg-quiz-${first}`)?.focus();
      return;
    }
    // say thank you at once; if the request fails, the form comes back as it was
    setHeight(root.current?.offsetHeight);
    moved.current = true;
    setStatus('sending');
    const failed = await sendLead({
        type: 'contact',
        name: v.name,
        phone: v.phone,
        email: v.email.trim(),
        website: v.website,
        industry: v.industry,
        utm: attribution(),
        product: tool.leadKey,
        message: `Home quiz. Team size: ${quiz.sizes[answers[0] ?? 0]}. Hurts most: ${pain.label}. Next 12 months: ${quiz.goals[answers[2] ?? 0]}. Suggested tool: ${tool.name}.`,
      });
    setFailure(failed);
    setStatus(failed ? 'error' : 'done');
  };

  const field = (k: Field, label: string, type: string, auto: string, required: boolean) => (
    <div className="field">
      <label htmlFor={`sg-quiz-${k}`}>{label}</label>
      <input
        id={`sg-quiz-${k}`}
        className="input"
        type={type}
        autoComplete={auto}
        required={required}
        value={v[k]}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `sg-quiz-${k}-err` : undefined}
        onChange={(e) => set(k, e.target.value)}
      />
      {errors[k] && (
        <span className="field-err" id={`sg-quiz-${k}-err`}>
          {errors[k]}
        </span>
      )}
    </div>
  );

  const match = answers[1] === null ? null : pain.tool;
  const shell = (className: string, body: ReactNode) => (
    <div className="sg-qbox" ref={root} style={{ minHeight: sent ? height : undefined }}>
      <aside className="sg-qside">
        {intro}
        <ol className="sg-qsteps">
          {questions.map((item, i) => {
            const answer = answers[i];
            return (
              <li key={item.short} data-state={i === step ? 'now' : answer !== null ? 'done' : 'todo'}>
                <i aria-hidden="true">{answer !== null && i !== step ? '✓' : i + 1}</i>
                <span>
                  {item.short}
                  {answer !== null && <small>{item.options[answer]}</small>}
                </span>
              </li>
            );
          })}
        </ol>
        <div className="sg-qtools" data-matched={match ? '' : undefined}>
          <p>{match ? 'Your answer points to' : 'Your answer points to one of these'}</p>
          <ul>
            {toolIds.map((id) => (
              <li key={id} data-on={id === match ? '' : undefined}>
                <img src={toolLogos[id]} width={48} height={48} alt="" loading="lazy" decoding="async" />
                <span>{tools[id].name}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
      <div className={className}>{body}</div>
    </div>
  );

  if (sent) {
    return shell(
      'sg-quiz sg-quiz-done',
      <>
        <h3 data-focus tabIndex={-1}>
          Thank you, {v.name.trim().split(/\s+/)[0]}. Our team will reach you on WhatsApp.
        </h3>
        {status === 'sending' && <p className="sending-note">Sending your details…</p>}
        <div className="sg-quiz-actions">
          <Button href={`${tool.href}#start`} variant="lime">
            Start your {tool.name} free trial
          </Button>
          <button type="button" className="sg-quiz-quiet" onClick={reset} disabled={status === 'sending'}>
            Start over
          </button>
        </div>
      </>,
    );
  }

  const q = questions[step];

  return shell(
    'sg-quiz',
    <>
      {q ? (
        <>
          <div className="sg-quiz-head">
            <p>
              Question {step + 1} of {questions.length}
            </p>
            <div className="sg-quiz-bar" aria-hidden="true">
              <i style={{ transform: `scaleX(${(step + 1) / questions.length})` }} />
            </div>
          </div>
          <fieldset key={step}>
            <legend data-focus tabIndex={-1}>
              {q.legend}
            </legend>
            <div className="sg-quiz-options">
              {q.options.map((label, i) => (
                <label
                  key={label}
                  onPointerDown={() => {
                    pointer.current = true;
                  }}
                  onClick={advanceFromPointer}
                >
                  <input
                    type="radio"
                    name={`sg-quiz-q${step}`}
                    checked={answers[step] === i}
                    onChange={() => choose(i)}
                    onKeyDown={(e) => {
                      pointer.current = false;
                      if (e.key === 'Enter' && answers[step] !== null) {
                        e.preventDefault();
                        go(step + 1);
                      }
                    }}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="sg-quiz-nav">
            {step > 0 ? (
              <button type="button" className="sg-quiz-quiet" onClick={() => go(step - 1)}>
                Previous
              </button>
            ) : (
              <span />
            )}
            <Button size="sm" disabled={answers[step] === null} onClick={() => go(step + 1)}>
              {step === questions.length - 1 ? 'See my result' : 'Next'}
            </Button>
          </div>
        </>
      ) : (
        <div className="sg-quiz-result">
          <div className="sg-quiz-match">
            <h3 data-focus tabIndex={-1}>
              Your starting point is {tool.name}.
            </h3>
            <p>{tool.does}</p>
            <p className="sg-quiz-key">{tool.keyNumber}</p>
            <Link href={tool.href} className="sg-quiz-link">
              See {tool.name} first
            </Link>
          </div>
          <form className="form" onSubmit={submit} noValidate>
            {field('name', 'Your name', 'text', 'name', true)}
            <PhoneField id="sg-quiz-phone" label="WhatsApp number" required value={v.phone} error={errors.phone} onChange={(phone) => set('phone', phone)} />
            {field('email', 'Email (optional)', 'email', 'email', false)}
            <IndustrySelect value={v.industry} onChange={(e) => set('industry', e.target.value)} />
            <div className="sg-hp" aria-hidden="true">
              <label htmlFor="sg-quiz-website">Website</label>
              <input id="sg-quiz-website" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set('website', e.target.value)} />
            </div>
            {status === 'error' && (
              <p className="form-status err" role="alert" ref={reveal}>
                {failure}, or{' '}
                <a href={waLink()} target="_blank" rel="noopener noreferrer">
                  message us on WhatsApp
                </a>
              </p>
            )}
            <Button type="submit" variant="lime" block>
              Start Free
            </Button>
            <div className="sg-quiz-nav">
              <button type="button" className="sg-quiz-quiet" onClick={() => go(2)}>
                Previous
              </button>
              <button type="button" className="sg-quiz-quiet" onClick={reset}>
                Start over
              </button>
            </div>
          </form>
        </div>
      )}
    </>,
  );
}
