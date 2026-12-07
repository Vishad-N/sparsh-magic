import type { Metadata } from 'next';
import Link from 'next/link';
import Button from '@/components/Button';
import BeforeAfter from '@/components/hiring/BeforeAfter';
import Dashboard from '@/components/hiring/Dashboard';
import Journey from '@/components/hiring/Journey';
import Pipeline from '@/components/hiring/Pipeline';
import WaveField from '@/components/hiring/WaveField';
import PbtForm from '@/components/pbtaas/PbtForm';
import Plans from '@/components/pbtaas/Plans';
import { hiringBenefits, hiringDashboard, hiringPath, hiringPlans } from '@/lib/hiring';

export const metadata: Metadata = {
  title: 'E-Recruiter: PRO-fit hiring intelligence',
  description: 'From CV screening to evidence-based hiring decisions. Hire the right candidate for the right role with E-Recruiter from Sparsh Magic.',
  alternates: { canonical: hiringPath },
};

const ticker = hiringDashboard.flatMap((d) => d.measures.slice(0, 3));

export default function HiringPage() {
  return (
    <>
      <section className="hi-hero pbt-deep">
        <WaveField />
        <div className="wrap hi-hero-in">
          <p className="hi-product">E-Recruiter: PRO-fit Hiring Intelligence</p>
          <h1>Hire the right candidate for the right role, with clarity and confidence</h1>
          <p className="pbt-sub">From CV screening to evidence-based hiring decisions.</p>
          <div className="btn-row">
            <Button href="#start" variant="lime">
              Start free trial
            </Button>
            <Button href="#journey" variant="ghost">
              See how it works
            </Button>
          </div>
          <Pipeline />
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
          <ul className="hi-bento">
            {hiringBenefits.map((b) => (
              <li key={b.id} className={`b-${b.id}`}>
                <div className="hi-mini" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </div>
                <h3>{b.title}</h3>
                <p>{b.body}</p>
              </li>
            ))}
          </ul>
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

      <section className="pbt-sec pbt-band">
        <div className="wrap">
          <h2>What changes in your hiring</h2>
          <BeforeAfter />
        </div>
      </section>

      <Plans product="hiring-intelligence" plans={hiringPlans} plain />

      <section className="pbt-sec pbt-deep" id="start">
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
    </>
  );
}
