'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Button from '@/components/Button';
import PhoneField from '@/components/PhoneField';
import { isPhone, phoneError } from '@/lib/phone';
import IndustrySelect from '@/components/IndustrySelect';
import { attribution } from '@/lib/attribution';
import CtaLinks from './CtaLinks';
import { waLink } from '@/lib/data';
import type { Problem } from '@/lib/pbtaas-problems';
// type only: the solutions themselves stay on the server until the API sends them
import type { Solution } from '@/lib/pbtaas-solutions';
import './results.css';

type Lang = 'en' | 'hi';
type Props = { chosen: Problem[]; lang: Lang; startWith: string };

const post = async (body: unknown) => {
  const res = await fetch('/api/diagnostic', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(String(res.status));
  return ((await res.json()) as { solutions: Solution[] }).solutions;
};

/** One or two solutions are open; submitting contact details unlocks the rest. */
export default function Results({ chosen, lang, startWith }: Props) {
  const openCount = chosen.length > 2 ? 2 : 1;
  const [preview, setPreview] = useState<Solution[]>([]);
  const [all, setAll] = useState<Solution[] | null>(null);
  const [failed, setFailed] = useState(false);
  const wanted = chosen.slice(0, openCount).map((p) => p.n).join(',');

  useEffect(() => {
    if (all) return;
    let live = true;
    setFailed(false);
    post({ preview: wanted.split(',').map(Number) })
      .then((s) => live && setPreview(s))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [wanted, all]);

  const solutionFor = (n: number) => (all ?? preview).find((s) => s.n === n);
  const open = all ? chosen : chosen.slice(0, openCount);
  const locked = all ? [] : chosen.slice(openCount);

  return (
    <>
      <h3>
        {chosen.length} {chosen.length === 1 ? 'profit leak' : 'profit leaks'} found
      </h3>
      <p className="rs-lead">
        Start with <b lang={lang}>{startWith}</b>.{' '}
        {all ? 'All your solutions are open.' : locked.length ? `Here ${openCount === 1 ? 'is 1 solution' : `are ${openCount} solutions`}. ${locked.length} more ${locked.length === 1 ? 'is' : 'are'} waiting.` : ''}
      </p>

      {failed && <p role="alert">The solutions did not load. Check your connection and try again.</p>}

      <ol className="rs-open">
        {open.map((p) => {
          const s = solutionFor(p.n);
          return (
            <li key={p.n}>
              <Walkthrough video={s?.video ?? null} title={p.en.area} />
              <div>
                <h4 lang={lang}>{p[lang].problem}</h4>
                {s && (
                  <>
                    <p>
                      <strong>What it costs you:</strong> {s.impact}
                    </p>
                    <ul aria-label="PBTaaS modules that solve this">
                      {s.modules.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {locked.length > 0 && (
        <ol className="rs-locked" start={openCount + 1}>
          {locked.map((p) => (
            <li key={p.n}>
              <Lock />
              <span lang={lang}>{p[lang].problem}</span>
              <small>Locked</small>
            </li>
          ))}
        </ol>
      )}

      {!all && <UnlockForm yes={chosen.map((p) => p.n)} more={locked.length} onUnlock={setAll} />}
      {all && (
        <p className="rs-done" role="status">
          Thank you. Our team will contact you to explain each problem and how PBTaaS solves it.
        </p>
      )}

      <CtaLinks
        line={`Want help fixing ${chosen.length === 1 ? 'this leak' : `these ${chosen.length} leaks`}?`}
        note={`Quiz: ${chosen.length} profit leak(s), start with ${startWith}`}
      />
    </>
  );
}

/** The panel recording for one problem, or its placeholder until the client delivers it. */
function Walkthrough({ video, title }: { video: string | null; title: string }) {
  const youtube = video?.match(/(?:youtu\.be\/|[?&]v=|embed\/)([\w-]{11})/)?.[1];
  return (
    <figure className="rs-video">
      {youtube ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtube}`}
          title={`PBTaaS walkthrough: ${title}`}
          allow="encrypted-media; picture-in-picture; fullscreen"
          loading="lazy"
        />
      ) : video ? (
        <video src={video} controls playsInline preload="metadata" aria-label={`PBTaaS walkthrough: ${title}`} />
      ) : (
        <div className="rs-soon">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M8 5.5v13l11-6.5z" />
          </svg>
          <span>Panel walkthrough coming soon</span>
        </div>
      )}
      <figcaption>How the PBTaaS panel solves {title.toLowerCase()}</figcaption>
    </figure>
  );
}

function Lock() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </svg>
  );
}

const empty = { name: '', phone: '', email: '', business: '', industry: '', website: '' };
type Key = keyof typeof empty;

function UnlockForm({ yes, more, onUnlock }: { yes: number[]; more: number; onUnlock: (s: Solution[]) => void }) {
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (v.name.trim().length < 2) next.name = 'Enter your name.';
    if (!isPhone(v.phone)) next.phone = phoneError(v.phone);
    if (v.email && !/^\S+@\S+\.\S+$/.test(v.email.trim())) next.email = 'Check the email address.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setStatus('sending');
    try {
      onUnlock(await post({ ...v, yes, utm: attribution() }));
    } catch {
      setStatus('error');
    }
  };

  const field = (k: Key, label: string, type: string, auto: string) => (
    <div className="field">
      <label htmlFor={`rs-${k}`}>{label}</label>
      <input
        id={`rs-${k}`}
        className="input"
        type={type}
        autoComplete={auto}
        value={v[k]}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `rs-${k}-err` : undefined}
        onChange={(e) => setV((s) => ({ ...s, [k]: e.target.value }))}
      />
      {errors[k] && (
        <span className="field-err" id={`rs-${k}-err`}>
          {errors[k]}
        </span>
      )}
    </div>
  );

  return (
    <form className="rs-form" onSubmit={submit} noValidate>
      <h4>{more ? `Unlock the other ${more === 1 ? 'solution' : `${more} solutions`}` : 'Get these explained to you'}</h4>
      <p>Leave your details. Our team will walk you through each problem and its solution.</p>
      <div className="rs-fields">
        {field('name', 'Your name', 'text', 'name')}
        <PhoneField id="rs-phone" label="Phone or WhatsApp" value={v.phone} error={errors.phone} onChange={(phone) => setV((s) => ({ ...s, phone }))} />
        {field('email', 'Email (optional)', 'email', 'email')}
        {field('business', 'Business name (optional)', 'text', 'organization')}
        <IndustrySelect value={v.industry} onChange={(e) => setV((s) => ({ ...s, industry: e.target.value }))} />
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor="rs-website">Website</label>
        <input id="rs-website" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => setV((s) => ({ ...s, website: e.target.value }))} />
      </div>
      {status === 'error' && (
        <p role="alert">
          That did not send. Try again, or <a href={waLink()}>message us on WhatsApp</a>.
        </p>
      )}
      <div>
        <Button type="submit" variant="lime" disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending' : more ? 'Unlock my solutions' : 'Send my details'}
        </Button>
      </div>
    </form>
  );
}
