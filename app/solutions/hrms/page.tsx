import type { Metadata } from 'next';
import Image from 'next/image';
import Button from '@/components/Button';
import GainExplorer from '@/components/hrms/GainExplorer';
import HeroLife from '@/components/hrms/HeroLife';
import HrmsApp from '@/components/hrms/HrmsApp';
import Measures from '@/components/hrms/Measures';
import Roles from '@/components/hrms/Roles';
import Plans from '@/components/pbtaas/Plans';
import RequestSection from '@/components/pbtaas/RequestSection';
import { hrmsFullName, hrmsName, hrmsPath, hrmsPlans } from '@/lib/hrms';

export const metadata: Metadata = {
  title: `${hrmsName}: ${hrmsFullName}`,
  description: 'AHRMS from Sparsh Magic gives you workforce visibility, faster HR operations and measurable management control. Start with a free trial.',
  alternates: { canonical: hrmsPath },
  icons: { icon: '/brand/ahrms/ahrms-tile.png', apple: '/brand/ahrms/ahrms-tile.png' },
};

export default function HrmsPage() {
  return (
    <>
      <section className="hm-hero">
        <picture className="hm-bg">
          <source media="(max-width: 767px)" srcSet="/hrms/hero-mobile.webp" />
          <source media="(max-width: 1199px)" srcSet="/hrms/hero-tablet.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/hrms/hero-desktop.webp" alt="" fetchPriority="high" decoding="async" />
        </picture>
        <HeroLife />
        <div className="wrap hm-center">
          <p className="hm-product">
            <Image src="/brand/ahrms/ahrms-tile.png" alt="" width={44} height={44} priority />
            <span className="hm-txt">
              <span>
                <b>{hrmsName}</b>, {hrmsFullName}
              </span>
            </span>
            <svg className="hm-cursor" aria-hidden="true" viewBox="0 0 24 24" width="26" height="26">
              <path d="M4 2l15 9-6.5 1.6L9.6 19z" />
            </svg>
            <i className="hm-click" aria-hidden="true" />
          </p>
          <h1>
            Move from manual HR management to <span>measurable workforce control.</span>
          </h1>
          <p className="pbt-sub">One system for your people data, HR operations and management reviews.</p>
          <div className="btn-row">
            <Button href="#start" variant="lime">
              Start free trial
            </Button>
            <Button href="#gains" variant="ghost">
              See what you gain
            </Button>
          </div>
        </div>
      </section>

      <div className="wrap hm-stage">
        <div className="hm-app">
          <HrmsApp />
        </div>
      </div>

      <section className="pbt-sec" id="gains">
        <div className="wrap">
          <h2>What your business gains with {hrmsName}</h2>
          <GainExplorer />
        </div>
      </section>

      <section className="pbt-sec pbt-band" id="measures">
        <div className="wrap">
          <h2>Nine things you can track from day one</h2>
          <p className="pbt-lead">Each gain comes down to measures you can see and act on.</p>
          <Measures />
        </div>
      </section>

      <section className="pbt-sec" id="roles">
        <div className="wrap">
          <h2>Built for everyone who touches HR</h2>
          <p className="pbt-lead">The same system, with a different view for each role.</p>
          <Roles />
        </div>
      </section>

      <Plans product="hrms" plans={hrmsPlans} plain />

      <RequestSection logo="/brand/ahrms/ahrms-tile.png" product={hrmsName} plans={hrmsPlans} feedbackHref={`${hrmsPath}/feedback`} />
    </>
  );
}
