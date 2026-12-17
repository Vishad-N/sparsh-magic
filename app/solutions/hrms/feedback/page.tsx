import type { Metadata } from 'next';
import Link from 'next/link';
import PbtForm from '@/components/pbtaas/PbtForm';
import { hrmsLeadProduct, hrmsName, hrmsPath, hrmsPlans } from '@/lib/hrms';

export const metadata: Metadata = {
  title: `${hrmsName} free trial feedback`,
  robots: { index: false },
};

/** Send this link to a customer when their free trial ends. */
export default function HrmsFeedbackPage() {
  return (
    <section className="pbt-sec">
      <div className="wrap pbt-form-grid">
        <div>
          <h1 style={{ fontSize: 'clamp(32px, 4vw, 48px)' }}>How was your {hrmsName} trial?</h1>
          <p className="pbt-lead">Your answers shape what we fix next and which plan we suggest.</p>
          <p className="pbt-lead">
            <Link href={hrmsPath}>Back to {hrmsName}</Link>
          </p>
        </div>
        <PbtForm kind="feedback" product={hrmsLeadProduct} plans={hrmsPlans} />
      </div>
    </section>
  );
}
