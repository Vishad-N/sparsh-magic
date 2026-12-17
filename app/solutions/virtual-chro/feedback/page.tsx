import type { Metadata } from 'next';
import Link from 'next/link';
import PbtForm from '@/components/pbtaas/PbtForm';
import { vchroLeadProduct, vchroName, vchroPath, vchroPlans } from '@/lib/vchro';

export const metadata: Metadata = {
  title: `${vchroName} free trial feedback`,
  robots: { index: false },
};

/** Send this link to a customer when their free trial ends. */
export default function VchroFeedbackPage() {
  return (
    <section className="pbt-sec">
      <div className="wrap pbt-form-grid">
        <div>
          <h1 style={{ fontSize: 'clamp(32px, 4vw, 48px)' }}>How was your {vchroName} trial?</h1>
          <p className="pbt-lead">Your answers shape what we fix next and which plan we suggest.</p>
          <p className="pbt-lead">
            <Link href={vchroPath}>Back to {vchroName}</Link>
          </p>
        </div>
        <PbtForm kind="feedback" product={vchroLeadProduct} plans={vchroPlans} />
      </div>
    </section>
  );
}
