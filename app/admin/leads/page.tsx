import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { isAdmin } from '@/lib/admin-auth';
import { getLeads } from '@/lib/leads';
import type { Lead } from '@/lib/lead-filter';
import Dashboard from './Dashboard';
import './leads.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Leads',
  robots: { index: false, follow: false, nocache: true },
  alternates: { canonical: null },
};

export default async function LeadsPage() {
  if (!isAdmin(headers().get('authorization'))) notFound();

  let leads: Lead[] | null = null;
  let failed = false;
  try {
    leads = await getLeads();
  } catch (err) {
    console.error('[admin] could not read leads', err);
    failed = true;
  }

  if (leads) return <Dashboard leads={leads} now={Date.now()} />;

  return (
    <div className="ld">
      <div className="wrap">
        <h1>Leads</h1>
        <p className="ld-note" role="alert">
          {failed ? (
            <>
              The leads could not be read from the database. Check <code>DATABASE_URL</code>, then run <code>npm run db:setup</code> to create or update the tables.
            </>
          ) : (
            <>
              No database is connected yet. Set <code>DATABASE_URL</code>, run <code>npm run db:setup</code>, then restart the site.
            </>
          )}
        </p>
      </div>
    </div>
  );
}
