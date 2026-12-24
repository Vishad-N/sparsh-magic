import { NextResponse } from 'next/server';
import { getDb } from '@/lib/payments/db';
import { sendToCrm } from '@/lib/crm';

/**
 * Receives AURA Scan, contact, career, product trial and trial-feedback submissions.
 *
 * The lead goes into the `leads` table (DATABASE_URL, see db/schema.sql), which feeds
 * /admin/leads, and is forwarded to LEAD_WEBHOOK_URL when set (Formspree, Zapier, a CRM…).
 * With neither configured it is written to the server log during development.
 */

const TYPES = new Set(['aura', 'contact', 'career', 'trial', 'feedback']);
const str = (v: unknown, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(req: Request) {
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
  if (!/^[+\d][\d\s-]{7,15}$/.test(phone)) errors.push('phone');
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
    receivedAt: new Date().toISOString(),
  };

  let saved = false;
  const db = getDb();
  if (db) {
    try {
      const extra = JSON.stringify({ profile: lead.profile, answers: lead.answers, scores: lead.scores, health: lead.health });
      await db.query(
        `INSERT INTO leads (type, product, name, phone, email, business, city, role, plan, rating, message, details)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [type, lead.product ?? '', name, phone, email, lead.business, lead.city, lead.role, lead.plan ?? '', lead.rating ?? '', lead.message,
          // a real scan is a few kilobytes; anything far larger is not one
          extra.length < 20_000 ? extra : '{}'],
      );
      saved = true;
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
      _subject: `New ${lead.product ? `${lead.product} ` : ''}${type.toUpperCase()} lead: ${name}${lead.business ? ` (${lead.business})` : ''}`,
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

  if (
    await sendToCrm({
      name,
      phone,
      email,
      title: `${lead.product ? `${lead.product} ` : ''}${type}`,
      sales: type !== 'career' && type !== 'feedback',
      details: [
        ['Business', lead.business], ['City', lead.city], ['Role', lead.role], ['Plan', lead.plan],
        ['Rating', lead.rating], ['Message', lead.message], ['Health score', lead.health],
        ['Profile', lead.profile], ['Scores', lead.scores],
      ],
    })
  )
    saved = true;

  // Local development with nothing configured: log it so the forms can still be tried.
  if (!saved && !db && !hook && process.env.NODE_ENV !== 'production') {
    console.info('[lead] received (set DATABASE_URL to store it):', JSON.stringify(lead));
    saved = true;
  }
  // The visitor is told it failed only if it reached neither place.
  if (!saved) return NextResponse.json({ ok: false, error: 'Delivery failed' }, { status: 502 });

  return NextResponse.json({ ok: true });
}
