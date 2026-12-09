import type { Metadata } from 'next';
import Image from 'next/image';
import Button from '@/components/Button';
import RequestSection from '@/components/pbtaas/RequestSection';
import Plans from '@/components/pbtaas/Plans';
import PeopleBoard from '@/components/vchro/PeopleBoard';
import Pillars from '@/components/vchro/Pillars';
import ScrollTilt from '@/components/vchro/ScrollTilt';
import PlanetBackdrop from '@/components/vchro/PlanetBackdrop';
import Shifts from '@/components/vchro/Shifts';
import { vchroPath, vchroPlans } from '@/lib/vchro';

export const metadata: Metadata = {
  title: 'Virtual CHRO: senior HR leadership with results you can see',
  description:
    'Virtual CHRO from Sparsh Magic tracks HOD accountability, employee engagement, HR compliance, people cost and succession. Start with a free trial.',
  alternates: { canonical: vchroPath },
  icons: { icon: '/brand/vchro/vchro-tile.png', apple: '/brand/vchro/vchro-tile.png' },
};

export default function VirtualChroPage() {
  return (
    <>
      <section className="vc-hero pbt-deep">
        <PlanetBackdrop />
        <div className="wrap vc-hero-in">
          <h1>
            <Image className="vc-logo" src="/brand/vchro/vchro-tile.png" alt="" width={96} height={96} priority />
            Virtual CHRO: HR you can finally see
          </h1>
          <p className="pbt-sub">Senior HR leadership that turns people problems into things you can track</p>
          <div className="btn-row">
            <Button href="#start" variant="lime">
              Start free trial
            </Button>
            <Button href="#plans" variant="ghost">
              See plans
            </Button>
          </div>
          <ScrollTilt>
            <PeopleBoard />
          </ScrollTilt>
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

      <RequestSection logo="/brand/vchro/vchro-tile.png" product="Virtual CHRO" plans={vchroPlans} feedbackHref={`${vchroPath}/feedback`} />
    </>
  );
}
