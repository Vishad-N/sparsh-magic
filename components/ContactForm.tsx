'use client';

import { useState } from 'react';
import { attribution } from '@/lib/attribution';
import { waLink } from '@/lib/data';
import Button from './Button';
import PhoneField from '@/components/PhoneField';
import { isPhone, phoneError } from '@/lib/phone';
import IndustrySelect from './IndustrySelect';
import { reveal, sendLead } from '@/lib/send-lead';

type Kind = 'contact' | 'career';

const empty = { name: '', phone: '', email: '', business: '', role: '', industry: '', message: '', website: '' };

/** Contact / career application form. Posts to /api/lead. */
export default function ContactForm({ kind = 'contact', roles = [] }: { kind?: Kind; roles?: string[] }) {
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof empty, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [failure, setFailure] = useState('');
  const [height, setHeight] = useState<number>();
  const id = (k: string) => `${kind}-${k}`;

  const validate = () => {
    const e: typeof errors = {};
    if (v.name.trim().length < 2) e.name = 'Please enter your name.';
    if (!isPhone(v.phone)) e.phone = phoneError(v.phone);
    if (kind === 'career' ? !/^\S+@\S+\.\S+$/.test(v.email) : v.email && !/^\S+@\S+\.\S+$/.test(v.email)) e.email = 'Please enter a valid email.';
    if (v.message.trim().length < 10) e.message = kind === 'career' ? 'Tell us a little about yourself.' : 'Tell us a little about what you need.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    // say thank you at once; if the request fails, the form comes back as it was
    setHeight((ev.currentTarget as HTMLElement).offsetHeight);
    setStatus('sending');
    const failed = await sendLead({ type: kind, ...v, utm: attribution() });
    setFailure(failed);
    setStatus(failed ? 'error' : 'done');
  };

  if (status === 'sending' || status === 'done') {
    return (
      <div className="form-done" role="status" style={{ minHeight: height }}>
        <span className="state ok">{status === 'done' ? 'RECEIVED' : 'SENDING'}</span>
        <h3>Thank you, {v.name.split(' ')[0]}.</h3>
        <p>{kind === 'career' ? 'We read every application and reply within a week.' : 'We’ll get back to you within one working day.'}</p>
      </div>
    );
  }

  const input = (k: keyof typeof empty, label: string, o: { type?: string; optional?: boolean; auto?: string } = {}) => (
    <div className="field">
      <label htmlFor={id(k)}>
        {label} {o.optional && <span className="opt">(optional)</span>}
      </label>
      <input
        id={id(k)}
        className="input"
        type={o.type ?? 'text'}
        autoComplete={o.auto}
        value={v[k]}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `${id(k)}-err` : undefined}
        onChange={(e) => setV((s) => ({ ...s, [k]: e.target.value }))}
      />
      {errors[k] && (
        <span className="field-err" id={`${id(k)}-err`}>
          {errors[k]}
        </span>
      )}
    </div>
  );

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="form-row">
        {input('name', 'Your name', { auto: 'name' })}
        <PhoneField id={id('phone')} label="Phone / WhatsApp" value={v.phone} error={errors.phone} onChange={(phone) => setV((s) => ({ ...s, phone }))} />
      </div>
      <div className="form-row">
        {input('email', 'Email', { type: 'email', optional: kind !== 'career', auto: 'email' })}
        {kind === 'career' ? (
          <div className="field">
            <label htmlFor={id('role')}>Area of interest</label>
            <select id={id('role')} className="select" value={v.role} onChange={(e) => setV((s) => ({ ...s, role: e.target.value }))}>
              <option value="">Any / not sure</option>
              {roles.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </div>
        ) : (
          input('business', 'Business name', { optional: true, auto: 'organization' })
        )}
      </div>
      {kind === 'contact' && (
        <IndustrySelect
          label={
            <>
              Industry <span className="opt">(optional)</span>
            </>
          }
          value={v.industry}
          onChange={(e) => setV((s) => ({ ...s, industry: e.target.value }))}
        />
      )}
      <div className="field">
        <label htmlFor={id('message')}>{kind === 'career' ? 'Why Sparsh Magic? (and a link to your CV or LinkedIn)' : 'How can we help?'}</label>
        <textarea
          id={id('message')}
          className="textarea"
          value={v.message}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${id('message')}-err` : undefined}
          onChange={(e) => setV((s) => ({ ...s, message: e.target.value }))}
        />
        {errors.message && (
          <span className="field-err" id={`${id('message')}-err`}>
            {errors.message}
          </span>
        )}
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor={id('website')}>Website</label>
        <input id={id('website')} tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => setV((s) => ({ ...s, website: e.target.value }))} />
      </div>
      {status === 'error' && (
        <p className="form-status err" role="alert" ref={reveal}>
          {failure}, or{' '}
          <a className="text-link" href={waLink()}>
            message us on WhatsApp
          </a>
          .
        </p>
      )}
      <div>
        <Button type="submit" variant="lime" arrow>
          {kind === 'career' ? 'Send application' : 'Send message'}
        </Button>
      </div>
    </form>
  );
}
