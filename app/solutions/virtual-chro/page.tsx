import type { Metadata } from 'next';
import Link from 'next/link';
import Button from '@/components/Button';
import PbtForm from '@/components/pbtaas/PbtForm';
import Plans from '@/components/pbtaas/Plans';
import PeopleBoard from '@/components/vchro/PeopleBoard';
import Pillars from '@/components/vchro/Pillars';
import PlanetBackdrop from '@/components/vchro/PlanetBackdrop';
import Shifts from '@/components/vchro/Shifts';
import { vchroPath, vchroPlans } from '@/lib/vchro';

export const metadata: Metadata = {
  title: 'Virtual CHRO: senior HR leadership with results you can see',
  description:
    'Virtual CHRO from Sparsh Magic tracks HOD accountability, employee engagement, HR compliance, people cost and succession. Start with a free trial.',
  alternates: { canonical: vchroPath },
};

export default function VirtualChroPage() {
  return (
    <>
      <section className="vc-hero pbt-deep">
        <PlanetBackdrop />
        <div className="wrap vc-hero-in">
          <h1>Virtual CHRO: HR you can finally see</h1>
          <p className="pbt-sub">Senior HR leadership that turns people problems into things you can track</p>
          <div className="btn-row">
            <Button href="#start" variant="lime">
              Start free trial
            </Button>
            <Button href="#plans" variant="ghost">
              See plans
            </Button>
          </div>
          <PeopleBoard />
        </div>
      </section>

      <section className="pbt-sec">
        <div className="wrap">
          <h2>Your people problem, and what changes</h2>
          <Pillars />
        </div>
      </section>

      <section className="pbt-sec pbt-band">
        <div className="wrap">
          <h2>From chasing to tracking</h2>
          <Shifts />
        </div>
      </section>

      <Plans product="virtual-chro" plans={vchroPlans} plain />

      <section className="pbt-sec pbt-deep" id="start">
        <div className="wrap pbt-form-grid">
          <div>
            <h2>Request your free trial</h2>
            <p className="pbt-lead">Leave your details and our team will set it up with you.</p>
            <p className="pbt-lead">
              Finished your trial? <Link href={`${vchroPath}/feedback`}>Share your feedback</Link>
            </p>
          </div>
          <PbtForm kind="trial" product="Virtual CHRO" plans={vchroPlans} />
        </div>
      </section>
    </>
  );
}
