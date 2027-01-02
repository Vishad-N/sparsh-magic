import type { Metadata } from 'next';
import Link from 'next/link';
import Button from '@/components/Button';
import TrialPopup from '@/components/TrialPopup';
import Benefits from '@/components/hiring/Benefits';
import BeforeAfter from '@/components/hiring/BeforeAfter';
import Dashboard from '@/components/hiring/Dashboard';
import HeroDashboard from '@/components/hiring/HeroDashboard';
import Journey from '@/components/hiring/Journey';
import PbtForm from '@/components/pbtaas/PbtForm';
import Plans from '@/components/pbtaas/Plans';
import { hiringBenefits, hiringDashboard, hiringPath, hiringPlans } from '@/lib/hiring';

export const metadata: Metadata = {
  title: 'TalentXpert: PRO-fit hiring intelligence',
  description: 'From CV screening to evidence-based hiring decisions. Hire the right candidate for the right role with TalentXpert from Sparsh Magic.',
  alternates: { canonical: hiringPath },
};

const ticker = hiringDashboard.flatMap((d) => d.measures.slice(0, 3));

export default function HiringPage() {
  return (
    <>
      <section className="hi-hero">
        <div className="wrap hi-hero-in">
          <p className="hi-product">TalentXpert: PRO-fit Hiring Intelligence</p>
          <h1>
            Hire the right candidate for the right role, <span>with clarity and confidence</span>
          </h1>
          <p className="pbt-sub">From CV screening to evidence-based hiring decisions.</p>
          <div className="btn-row">
            <Button href="#start" variant="lime">
              Start free trial
            </Button>
            <Button href="#journey" variant="ghost">
              See how it works
            </Button>
          </div>
          <div className="hi-frame">
            <p className="hi-float one" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M12 4a4 4 0 100 8 4 4 0 000-8zM4 20c1-4 4-6 8-6s7 2 8 6" />
              </svg>
              Role profile approved
            </p>
            <p className="hi-float two" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
              Scorecard complete
            </p>
            <HeroDashboard />
          </div>
        </div>
      </section>

      <div className="hi-ticker" aria-hidden="true">
        <div>
          {[...ticker, ...ticker].map((m, i) => (
            <span key={i}>{m}</span>
          ))}
        </div>
      </div>

      <section className="pbt-sec">
        <div className="wrap">
          <h2>Four things your hiring gains</h2>
          <Benefits />
        </div>
      </section>

      <section className="pbt-sec pbt-band hi-journey-sec" id="journey">
        <div className="wrap">
          <h2>One connected hiring journey</h2>
          <p className="pbt-lead">Five stages, from your employer message to the recorded decision.</p>
          <Journey />
        </div>
      </section>

      <section className="pbt-sec">
        <div className="wrap">
          <h2>What you can see on your dashboard</h2>
          <Dashboard />
        </div>
      </section>

      <section className="pbt-sec pbt-band" id="changes">
        <div className="wrap">
          <h2>What changes in your hiring</h2>
          <BeforeAfter />
        </div>
      </section>

      <Plans product="hiring-intelligence" plans={hiringPlans} plain />

      <section className="pbt-sec" id="start">
        <div className="wrap pbt-form-grid">
          <div>
            <h2>Request your free trial</h2>
            <p className="pbt-lead">Leave your details and our team will set it up with you.</p>
            <p className="pbt-lead">
              Finished your trial? <Link href={`${hiringPath}/feedback`}>Share your feedback</Link>
            </p>
          </div>
          <PbtForm kind="trial" product="E-Recruiter" plans={hiringPlans} />
        </div>
      </section>

      <TrialPopup
        product="TalentXpert"
        leadProduct="E-Recruiter"
        logo="/brand/erecruiter/erecruiter-tile.svg"
        title="Hire the right candidate for the right role, with clarity and confidence"
        points={hiringBenefits.slice(0, 3).map((b) => b.title)}
        plans={hiringPlans}
      />
    </>
  );
}
