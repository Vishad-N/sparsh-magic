import { isPhone } from '@/lib/phone';
import { NextResponse } from 'next/server';
import { tooMany } from '@/lib/rate-limit';
import { getDb } from '@/lib/payments/db';
import { syncLead } from '@/lib/crm-sync';
import { asIndustry } from '@/lib/industry';
import { problemGroups, problems } from '@/lib/pbtaas-problems';
import { solutions } from '@/lib/pbtaas-solutions';
import { cleanUtm } from '@/lib/utm';

/**
 * Serves the PBTaaS diagnostic's solutions.
 *
 *   { preview: [n] }                     → up to PREVIEW solutions, no contact details needed
 *   { name, phone, …, yes: [n, n, …] }   → saves the lead, then returns every solution
 *
 * The lead goes into the `leads` table (DATABASE_URL, see db/schema.sql) and is also forwarded
 * to LEAD_WEBHOOK_URL when set. Nothing unlocks unless at least one of those accepted it.
 */

const PREVIEW = 2;
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const numbers = (v: unknown) =>
  Array.isArray(v) ? [...new Set(v.filter((n): n is number => Number.isInteger(n) && n >= 1 && n <= problems.length))] : [];

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  }

  // a preview stores nothing and the quiz asks for one often, so it has its own, wider limit
  const limited = await tooMany(req, body.preview !== undefined ? 'preview' : 'forms');
  if (limited) return limited;

  if (body.preview !== undefined) {
    const wanted = numbers(body.preview).slice(0, PREVIEW);
    return NextResponse.json({ ok: true, solutions: wanted.map((n) => solutions[n - 1]) });
  }

  // Honeypot: real users never fill the hidden "website" field.
  if (str(body.website, 200)) return NextResponse.json({ ok: true, solutions: [] });

  const name = str(body.name, 100);
  const phone = str(body.phone, 20);
  const email = str(body.email, 120);
  const business = str(body.business, 120);
  const yes = numbers(body.yes);

  const errors: string[] = [];
  if (name.length < 2) errors.push('name');
  if (!isPhone(phone)) errors.push('phone');
  if (email && !/^\S+@\S+\.\S+$/.test(email)) errors.push('email');
  if (!yes.length) errors.push('yes');
  if (errors.length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  const answered = yes.map((n) => ({ n, area: problems[n - 1].en.area, problem: problems[n - 1].en.problem }));
  const inArea = problemGroups.map((g) => g.items.filter((n) => yes.includes(n)).length);
  const startArea = problemGroups[inArea.indexOf(Math.max(...inArea))].en;

  let saved = false;
  let row: unknown;
  const db = getDb();
  if (db) {
    try {
      const { rows } = await db.query(
        'INSERT INTO leads (product, name, phone, email, business, start_area, problems, industry, utm) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
        ['PBTaaS', name, phone, email, business, startArea, JSON.stringify(answered), asIndustry(body.industry), JSON.stringify(cleanUtm(body.utm))],
      );
      saved = true;
      row = rows[0];
    } catch (err) {
      console.error('[diagnostic] database insert failed', err);
    }
  }

  const hook = process.env.LEAD_WEBHOOK_URL;
  if (hook) {
    try {
      const res = await fetch(hook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          type: 'diagnostic',
          product: 'PBTaaS',
          name,
          phone,
          email,
          business,
          message: `Start with: ${startArea}\n${answered.map((a) => `${a.n}. ${a.area}: ${a.problem}`).join('\n')}`,
          _subject: `New TeamXpert diagnostic lead: ${name}${business ? ` (${business})` : ''}`,
        }),
      });
      if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
      saved = true;
    } catch (err) {
      console.error('[diagnostic] webhook delivery failed', err);
    }
  }

  // Local development with nothing configured: log it so the flow can still be tried.
  if (!saved && !db && !hook && process.env.NODE_ENV !== 'production') {
    console.info('[diagnostic] lead (set DATABASE_URL to store it):', { name, phone, email, business, startArea, yes });
    saved = true;
  }

  if (db && row) await syncLead(db, row);

  if (!saved) return NextResponse.json({ ok: false, error: 'Could not save your details' }, { status: 502 });
  return NextResponse.json({ ok: true, solutions });
}
