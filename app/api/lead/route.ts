import { isPhone } from '@/lib/phone';
import { NextResponse } from 'next/server';
import { tooMany } from '@/lib/rate-limit';
import { getDb } from '@/lib/payments/db';
import { syncLead } from '@/lib/crm-sync';
import { asIndustry } from '@/lib/industry';
import { cleanUtm } from '@/lib/utm';
import { SOLUTION_LABELS, type Solution } from '@/lib/lead-filter';

/**
 * Receives AURA Scan, contact, career, product trial and trial-feedback submissions.
 *
 * The lead goes into the `leads` table (DATABASE_URL, see db/schema.sql), which feeds
 * /admin/leads, and is forwarded to LEAD_WEBHOOK_URL when set (Formspree, Zapier, a CRM…).
 * With neither configured it is written to the server log during development.
 */

const TYPES = new Set(['aura', 'contact', 'career', 'trial', 'feedback']);
const str = (v: unknown, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** Questions only one form asks: { "Team size": "20", … }. Shown on the lead without any change here. */
function extraFields(v: unknown): Record<string, string> | undefined {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
  const kept = Object.entries(v).slice(0, 20).map(([k, x]) => [str(k, 60), str(String(x ?? ''), 500)]).filter(([k, x]) => k && x);
  return kept.length ? Object.fromEntries(kept) : undefined;
}

export async function POST(req: Request) {
  const limited = await tooMany(req, 'forms');
  if (limited) return limited;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  }

  // Honeypot: real users never fill the hidden "website" field.
  if (str(body.website)) return NextResponse.json({ ok: true });

  const type = str(body.type, 20);
  const name = str(body.name, 100);
  const phone = str(body.phone, 20);
  const email = str(body.email, 120);

  const errors: string[] = [];
  if (!TYPES.has(type)) errors.push('type');
  if (name.length < 2) errors.push('name');
  if (!isPhone(phone)) errors.push('phone');
  if (email && !/^\S+@\S+\.\S+$/.test(email)) errors.push('email');
  const rating = str(body.rating, 1);
  if (type === 'feedback' && !/^[1-5]$/.test(rating)) errors.push('rating');
  if (errors.length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  const lead = {
    type,
    name,
    phone,
    email,
    business: str(body.business, 120),
    city: str(body.city, 80),
    role: str(body.role, 80),
    product: str(body.product, 40) || undefined,
    plan: str(body.plan, 20) || undefined,
    rating: type === 'feedback' ? rating : undefined,
    message: str(body.message, 4000),
    profile: type === 'aura' ? body.profile : undefined,
    answers: type === 'aura' ? body.answers : undefined,
    scores: type === 'aura' ? body.scores : undefined,
    health: type === 'aura' && typeof body.health === 'number' ? body.health : undefined,
    fields: extraFields(body.fields),
    receivedAt: new Date().toISOString(),
  };

  let saved = false;
  let row: unknown;
  const db = getDb();
  if (db) {
    try {
      const extra = JSON.stringify({ profile: lead.profile, answers: lead.answers, scores: lead.scores, health: lead.health, fields: lead.fields });
      // the scan asks for the industry in its profile step
      const industry = asIndustry(body.industry) || asIndustry((lead.profile as { industry?: unknown } | undefined)?.industry);
      const { rows } = await db.query(
        `INSERT INTO leads (type, product, name, phone, email, business, city, role, plan, rating, message, details, industry, utm)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
         RETURNING *`,
        [type, lead.product ?? '', name, phone, email, lead.business, lead.city, lead.role, lead.plan ?? '', lead.rating ?? '', lead.message,
          // a real scan is a few kilobytes; anything far larger is not one
          extra.length < 20_000 ? extra : '{}', industry, JSON.stringify(cleanUtm(body.utm))],
      );
      saved = true;
      row = rows[0];
    } catch (err) {
      console.error('[lead] database insert failed', err);
    }
  }

  const hook = process.env.LEAD_WEBHOOK_URL;
  if (hook) {
    // Formspree (https://formspree.io/f/<id>) shows nested objects poorly in its
    // dashboard and emails, so AURA answers/scores are sent as JSON strings.
    // `_subject` becomes the notification email's subject line.
    const payload = {
      ...lead,
      profile: lead.profile === undefined ? undefined : JSON.stringify(lead.profile),
      answers: lead.answers === undefined ? undefined : JSON.stringify(lead.answers),
      scores: lead.scores === undefined ? undefined : JSON.stringify(lead.scores),
      fields: lead.fields && JSON.stringify(lead.fields),
      _subject: `New ${lead.product ? `${SOLUTION_LABELS[lead.product as Solution] ?? lead.product} ` : ''}${type.toUpperCase()} lead: ${name}${lead.business ? ` (${lead.business})` : ''}`,
    };
    try {
      const res = await fetch(hook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
      saved = true;
    } catch (err) {
      console.error('[lead] webhook delivery failed', err);
    }
  }

  // Local development with nothing configured: log it so the forms can still be tried.
  if (!saved && !db && !hook && process.env.NODE_ENV !== 'production') {
    console.info('[lead] received (set DATABASE_URL to store it):', JSON.stringify(lead));
    saved = true;
  }
  if (db && row) await syncLead(db, row);

  // The visitor is told it failed only if it reached neither place.
  if (!saved) return NextResponse.json({ ok: false, error: 'Delivery failed' }, { status: 502 });

  return NextResponse.json({ ok: true });
}
