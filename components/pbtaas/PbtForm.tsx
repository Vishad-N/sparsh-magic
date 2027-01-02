'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Button from '@/components/Button';
import PhoneField from '@/components/PhoneField';
import { isPhone, phoneError } from '@/lib/phone';
import IndustrySelect from '@/components/IndustrySelect';
import { attribution } from '@/lib/attribution';
import { waLink } from '@/lib/data';
import { reveal, sendLead } from '@/lib/send-lead';
import type { Plan } from '@/lib/pbtaas';
import { Face } from './art';

const empty = { name: '', phone: '', email: '', business: '', industry: '', plan: 'trial', rating: '', message: '', website: '' };
type Key = keyof typeof empty;

/** Trial / plan request, or end-of-trial feedback. Both post to /api/lead. */
export default function PbtForm({ kind, product, plans }: { kind: 'trial' | 'feedback'; product: string; plans: Plan[] }) {
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [failure, setFailure] = useState('');
  const [height, setHeight] = useState<number>();
  const feedback = kind === 'feedback';
  const set = (k: Key, value: string) => setV((s) => ({ ...s, [k]: value }));

  // Plan cards carry data-pick-plan, so choosing one preselects it here.
  useEffect(() => {
    const pick = (e: MouseEvent) => {
      const { pickPlan: plan, pickNote: note } = (e.target as Element).closest<HTMLElement>('[data-pick-plan]')?.dataset ?? {};
      // the note never overwrites something the visitor has typed
      if (plan) setV((s) => ({ ...s, plan, message: s.message || note || '' }));
    };
    document.addEventListener('click', pick);
    return () => document.removeEventListener('click', pick);
  }, []);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (v.name.trim().length < 2) next.name = 'Enter your name.';
    if (!isPhone(v.phone)) next.phone = phoneError(v.phone);
    if (v.email && !/^\S+@\S+\.\S+$/.test(v.email)) next.email = 'Check the email address.';
    if (feedback && !v.rating) next.rating = 'Pick a rating from 1 to 5.';
    if (feedback && v.message.trim().length < 5) next.message = 'Tell us a little about your experience.';
    setErrors(next);
    if (Object.keys(next).length) return;
    // say thank you at once; if the request fails, the form comes back as it was
    setHeight((e.target as HTMLElement).offsetHeight);
    setStatus('sending');
    const failed = await sendLead({ ...v, type: kind, product, utm: attribution() });
    setFailure(failed);
    setStatus(failed ? 'error' : 'done');
  };

  if (status === 'sending' || status === 'done') {
    return (
      <div className="pbt-done" role="status" style={{ minHeight: height }}>
        <h3>Thank you, {v.name.trim().split(' ')[0]}</h3>
        <p className="pbt-lead">{feedback ? 'Your feedback has reached our team.' : 'Our team will contact you to set up the next step.'}</p>
        {status === 'sending' && <p className="sending-note">Sending your details…</p>}
      </div>
    );
  }

  const field = (k: Key, label: string, type = 'text', auto?: string) => (
    <div className="field">
      <label htmlFor={`${kind}-${k}`}>{label}</label>
      <input
        id={`${kind}-${k}`}
        className="input"
        type={type}
        autoComplete={auto}
        value={v[k]}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `${kind}-${k}-err` : undefined}
        onChange={(e) => set(k, e.target.value)}
      />
      {errors[k] && (
        <span className="field-err" id={`${kind}-${k}-err`}>
          {errors[k]}
        </span>
      )}
    </div>
  );

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="form-row">
        {field('name', 'Your name', 'text', 'name')}
        <PhoneField id={`${kind}-phone`} label="Phone or WhatsApp" value={v.phone} error={errors.phone} onChange={(phone) => set('phone', phone)} />
      </div>
      <div className="form-row">
        {field('email', 'Email (optional)', 'email', 'email')}
        {field('business', 'Business name (optional)', 'text', 'organization')}
      </div>
      <div className={feedback ? undefined : 'form-row'}>
        <div className="field">
          <label htmlFor={`${kind}-plan`}>{feedback ? 'Plan you are interested in' : 'Plan'}</label>
          <select id={`${kind}-plan`} className="select" value={v.plan} onChange={(e) => set('plan', e.target.value)}>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        {!feedback && <IndustrySelect value={v.industry} onChange={(e) => set('industry', e.target.value)} />}
      </div>
      {feedback && (
        <fieldset aria-describedby={errors.rating ? 'rating-err' : undefined}>
          <legend>How was your free trial?</legend>
          <div className="pbt-rating">
            {['Poor', 'Weak', 'Okay', 'Good', 'Great'].map((word, i) => (
              <label key={word}>
                <input type="radio" name="rating" value={i + 1} checked={v.rating === String(i + 1)} onChange={() => set('rating', String(i + 1))} />
                <span>
                  <Face level={i} />
                  {word}
                </span>
              </label>
            ))}
          </div>
          {errors.rating && (
            <span className="field-err" id="rating-err">
              {errors.rating}
            </span>
          )}
        </fieldset>
      )}
      <div className="field">
        <label htmlFor={`${kind}-message`}>{feedback ? 'What worked, and what should change?' : 'What do you want to fix first? (optional)'}</label>
        <textarea
          id={`${kind}-message`}
          className="textarea"
          value={v.message}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${kind}-message-err` : undefined}
          onChange={(e) => set('message', e.target.value)}
        />
        {errors.message && (
          <span className="field-err" id={`${kind}-message-err`}>
            {errors.message}
          </span>
        )}
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor={`${kind}-website`}>Website</label>
        <input id={`${kind}-website`} tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set('website', e.target.value)} />
      </div>
      {status === 'error' && (
        <p role="alert" ref={reveal}>
          {failure}, or <a href={waLink()}>message us on WhatsApp</a>.
        </p>
      )}
      <div>
        <Button type="submit" variant="lime">
          {feedback ? 'Send feedback' : 'Send request'}
        </Button>
      </div>
    </form>
  );
}
