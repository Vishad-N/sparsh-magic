'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import IndustrySelect from '@/components/IndustrySelect';
import PhoneField from '@/components/PhoneField';
import { attribution } from '@/lib/attribution';
import { waLink } from '@/lib/data';
import { isPhone, phoneError } from '@/lib/phone';
import { reveal, sendLead } from '@/lib/send-lead';

/** What can be asked for from the popup, and the one extra question each needs. */
export const INTENTS = {
  trial: {
    tab: 'Free trial',
    title: 'Start your free trial',
    lead: 'Our team sets it up with you.',
    ask: 'Team size',
    options: ['1 to 10', '11 to 50', '51 to 200', 'More than 200'],
    send: 'Request free trial',
    done: 'Our team will contact you to set up your trial.',
  },
  expert: {
    tab: 'Tool expert',
    title: 'Book a tool expert',
    lead: 'Ask your questions and see how the tool fits your business.',
    ask: 'Best time to call',
    options: ['Morning (10 to 1)', 'Afternoon (1 to 4)', 'Evening (4 to 7)'],
    send: 'Book my expert call',
    done: 'Our tool expert will call you to confirm a time.',
  },
  training: {
    tab: 'Free training',
    title: 'Book free tool training',
    lead: 'We show you and your team how to use it.',
    ask: 'People to be trained',
    options: ['Just me', '2 to 5', '6 to 20', 'More than 20'],
    send: 'Book free training',
    done: 'Our team will contact you to fix the training date.',
  },
} as const;

export type Intent = keyof typeof INTENTS;

const empty = { name: '', phone: '', email: '', business: '', industry: '', detail: '', website: '' };
type Key = keyof typeof empty;

/** The short request form inside the popup. Posts to /api/lead like the page forms. */
export default function TrialPopupForm({
  product,
  intent,
  onIntent,
  onBack,
  onClose,
}: {
  product: string;
  intent: Intent;
  onIntent: (i: Intent) => void;
  onBack: () => void;
  onClose: () => void;
}) {
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [failure, setFailure] = useState('');
  const [height, setHeight] = useState<number>();
  const heading = useRef<HTMLHeadingElement>(null);
  const want = INTENTS[intent];
  const sent = status === 'sending' || status === 'done';
  const set = (k: Key, value: string) => setV((s) => ({ ...s, [k]: value }));

  // the heading takes focus, not a field: a phone keyboard should not cover what was just opened
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [sent]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const next: typeof errors = {};
    if (v.name.trim().length < 2) next.name = 'Enter your name.';
    if (!isPhone(v.phone)) next.phone = phoneError(v.phone);
    if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) next.email = 'Check the email address.';
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    // say thank you at once; if the request fails, the form comes back as it was
    const dialog = form.closest('dialog');
    setHeight(form.offsetHeight);
    setStatus('sending');
    const { detail, ...person } = v;
    const failed = await sendLead({
      ...person,
      type: intent === 'trial' ? 'trial' : 'contact',
      product,
      plan: intent,
      fields: { Request: want.title, [want.ask]: detail },
      utm: attribution(),
    });
    setFailure(failed);
    setStatus(failed ? 'error' : 'done');
    // closed while it was still sending: open it again so the failure is not lost
    if (failed && dialog?.isConnected && !dialog.open) dialog.showModal();
  };

  if (sent) {
    return (
      <div className="trial-pop-body" role="status" style={{ minHeight: height }}>
        <h2 ref={heading} tabIndex={-1}>
          Thank you, {v.name.trim().split(' ')[0]}
        </h2>
        <p>{want.done}</p>
        {status === 'sending' && <p className="sending-note">Sending your details…</p>}
        <button type="button" className="btn btn-lime" onClick={onClose}>
          Done
        </button>
      </div>
    );
  }

  const field = (k: Key, label: string, type: string, auto: string) => (
    <div className="field">
      <label htmlFor={`tp-${k}`}>{label}</label>
      <input
        id={`tp-${k}`}
        className="input"
        type={type}
        autoComplete={auto}
        value={v[k]}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `tp-${k}-err` : undefined}
        onChange={(e) => set(k, e.target.value)}
      />
      {errors[k] && (
        <span className="field-err" id={`tp-${k}-err`}>
          {errors[k]}
        </span>
      )}
    </div>
  );

  return (
    <form className="trial-pop-body trial-pop-form" onSubmit={submit} noValidate>
      <button type="button" className="trial-pop-back" onClick={onBack}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M12 5l-5 5 5 5" />
        </svg>
        Back
      </button>
      <fieldset className="trial-pop-tabs">
        <legend className="hp">What would you like?</legend>
        {(Object.keys(INTENTS) as Intent[]).map((i) => (
          <label key={i}>
            <input
              type="radio"
              name="tp-intent"
              checked={intent === i}
              onChange={() => {
                set('detail', '');
                onIntent(i);
              }}
            />
            <span>{INTENTS[i].tab}</span>
          </label>
        ))}
      </fieldset>
      <div>
        <h2 ref={heading} tabIndex={-1}>
          {want.title}
        </h2>
        <p>{want.lead}</p>
      </div>
      {field('name', 'Your name', 'text', 'name')}
      <PhoneField id="tp-phone" label="Phone or WhatsApp" value={v.phone} error={errors.phone} onChange={(phone) => set('phone', phone)} />
      {field('email', 'Email (optional)', 'email', 'email')}
      {field('business', 'Business name (optional)', 'text', 'organization')}
      <IndustrySelect value={v.industry} onChange={(e) => set('industry', e.target.value)} />
      <div className="field">
        <label htmlFor="tp-detail">{want.ask} (optional)</label>
        <select id="tp-detail" className="select" value={v.detail} onChange={(e) => set('detail', e.target.value)}>
          <option value="">Choose one</option>
          {want.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor="tp-website">Website</label>
        <input id="tp-website" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set('website', e.target.value)} />
      </div>
      {status === 'error' && (
        <p role="alert" ref={reveal}>
          {failure}, or <a href={waLink()}>message us on WhatsApp</a>.
        </p>
      )}
      <button type="submit" className="btn btn-lime">
        {want.send}
      </button>
      <p className="trial-pop-note">
        We use these details only to contact you. <Link href="/privacy">Privacy policy</Link>
      </p>
    </form>
  );
}
