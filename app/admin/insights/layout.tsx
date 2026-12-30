import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';
import Nav from '@/components/insights/Nav';
import { EMBED_HEADER, isAdmin, isEmbedKey } from '@/lib/admin-auth';
import { istDateTime } from '@/lib/insights/clock';
import { readMirror } from '@/lib/insights/data';
import './insights.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Insights',
  robots: { index: false, follow: false, nocache: true },
  alternates: { canonical: null },
};

export default async function InsightsLayout({ children }: { children: ReactNode }) {
  // Framed in the CRM with the read-only key: no nav, no CRM data, only the page itself (which checks the key too)
  if (isEmbedKey(headers().get(EMBED_HEADER))) {
    return (
      <div className="in">
        <div className="wrap">{children}</div>
      </div>
    );
  }
  if (!isAdmin(headers().get('authorization'))) notFound();
  const { syncedAt, stale, error, warnings } = await readMirror();
  return (
    <div className="in">
      <div className="wrap">
        <div className="in-top">
          <Suspense>
            <Nav />
          </Suspense>
          <p className="in-asof">{syncedAt === null ? 'CRM data time unknown' : `CRM data as of ${istDateTime(syncedAt)} IST`}</p>
        </div>
        {stale && (
          <p className="in-notice is-amber" role="status">
            <b>These figures are old.</b> {syncedAt === null ? 'The CRM has never been copied completely.' : 'The CRM has not been copied for over 30 minutes.'} Check that the CRM is running and the sync job is scheduled.
          </p>
        )}
        {error && (
          <p className="in-notice is-amber" role="status">
            <b>The last copy from the CRM did not finish.</b> {error}
          </p>
        )}
        {warnings.map((w) => (
          <p key={w} className="in-notice is-amber">
            {w}
          </p>
        ))}
        {children}
      </div>
    </div>
  );
}
