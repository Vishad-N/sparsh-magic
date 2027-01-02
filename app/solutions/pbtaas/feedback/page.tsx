import type { Metadata } from 'next';
import Link from 'next/link';
import PbtForm from '@/components/pbtaas/PbtForm';
import { pbtaasPath, pbtaasPlans } from '@/lib/pbtaas';

export const metadata: Metadata = {
  title: 'TeamXpert free trial feedback',
  robots: { index: false },
};

/** Send this link to a customer when their free trial ends. */
export default function PbtaasFeedbackPage() {
  return (
    <section className="pbt-sec">
      <div className="wrap pbt-form-grid">
        <div>
          <h1 style={{ fontSize: 'clamp(32px, 4vw, 48px)' }}>How was your TeamXpert trial?</h1>
          <p className="pbt-lead">Your answers shape what we fix next and which plan we suggest.</p>
          <p className="pbt-lead">
            <Link href={pbtaasPath}>Back to TeamXpert</Link>
          </p>
        </div>
        <PbtForm kind="feedback" product="PBTaaS" plans={pbtaasPlans} />
      </div>
    </section>
  );
}
