// Creates the payment and lead tables. Safe to run again.  npm run db:setup
import { readFileSync } from 'node:fs';
import pg from 'pg';

try {
  process.loadEnvFile('.env.local');
} catch {
  // no .env.local: rely on the environment
}

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set (add it to .env.local).');
  process.exit(1);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
await client.end();
console.log('payment_orders, leads and rate_limits are ready.');
