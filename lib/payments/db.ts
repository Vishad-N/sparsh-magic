/** Postgres connection (Neon, Supabase, Railway… anything with DATABASE_URL). */
import { Pool } from 'pg';
import type { Db } from './store';

const globalForDb = globalThis as unknown as { paymentsPool?: Pool };

export function getDb(): Db | null {
  if (!process.env.DATABASE_URL) return null;
  globalForDb.paymentsPool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
  return globalForDb.paymentsPool;
}
