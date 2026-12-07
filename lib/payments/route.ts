/** Shared plumbing for the payment API routes. */
import { NextResponse } from 'next/server';
import { getDb } from './db';
import type { Deps, Result } from './service';

export async function run(handler: (deps: Deps) => Promise<Result>) {
  const db = getDb();
  if (!db) return NextResponse.json({ ok: false, error: 'Online payment is not available yet.' }, { status: 503 });
  try {
    const { status, body } = await handler({ db, env: process.env, fetcher: fetch });
    return NextResponse.json(body, { status });
  } catch (err) {
    console.error('[payment]', err);
    return NextResponse.json({ ok: false, error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
