import type { Metadata } from 'next';
import TrialPopup from '@/components/TrialPopup';
import PbtDashboard from '@/components/pbtaas/PbtDashboard';
import PbtHero from '@/components/pbtaas/PbtHero';
import Plans from '@/components/pbtaas/Plans';
import ShiftCards from '@/components/pbtaas/ShiftCards';
import RequestSection from '@/components/pbtaas/RequestSection';
import ProblemSolver from '@/components/pbtaas/ProblemSolver';
import FieldGuide from '@/components/pbtaas/FieldGuide';
import Diagnostic from '@/components/pbtaas/Diagnostic';
import CtaLinks from '@/components/pbtaas/CtaLinks';
import { Doubts, ProfitCentre, ProfitProof, ProfitShift } from '@/components/pbtaas/ProfitSections';
import { industries } from '@/lib/data';
import { pbtaasPath, pbtaasPillars, pbtaasPlans, pbtaasRoles, pbtaasShifts, type Plan } from '@/lib/pbtaas';

export const metadata: Metadata = {
  title: 'TeamXpert: run your business without being in the middle of it',
  description:
    'TeamXpert from Sparsh Magic builds ownership, accountability, visibility, productivity and leadership into your business. Start with a free trial.',
  alternates: { canonical: pbtaasPath },
  icons: { icon: '/brand/pbtaas/pbtaas-tile.png', apple: '/brand/pbtaas/pbtaas-tile.png' },
};

const byIndustry = industries.map((i) => ({
  id: i.slug,
  name: i.title,
  problems: i.pains,
  uses: i.applications,
  measures: i.kpis,
  href: `/industries/${i.slug}`,
}));
const formPlans: Plan[] = [...pbtaasPlans, { id: 'session', name: 'Session with our team', price: '', note: '', features: [] }];
const byRole = pbtaasRoles.map((r) => ({ ...r, problems: r.problems.map((title) => ({ title, body: '' })) }));

export default function PbtaasPage() {
  return (
    <>
      <PbtHero />

      <Diagnostic />

      <ProfitCentre />

      <ProfitProof />

      <section className="pbt-sec pb-console">
        <div className="wrap">
          <h2>See your desk clear</h2>
          <PbtDashboard />
        </div>
      </section>

      <section className="pbt-sec">
        <div className="wrap">
          <h2>Your problem, and how TeamXpert solves it</h2>
          <p className="pbt-lead">Tap the one that sounds like you.</p>
          <ProblemSolver pillars={pbtaasPillars} />
          <CtaLinks line="Recognise yours? Let’s work on it together." />
        </div>
      </section>

      <ProfitShift />

      <section className="pbt-sec pbt-fieldsec">
        <div className="wrap">
          <h2>See it in your line of work</h2>
          <FieldGuide industry={byIndustry} role={byRole} />
          <CtaLinks line="Seen your problem? Try TeamXpert on it." />
        </div>
      </section>

      <section className="pbt-sec pbt-band">
        <div className="wrap">
          <h2>Six habits we help you swap</h2>
          <p className="pbt-lead">Tap a card to see the swap.</p>
          <ShiftCards shifts={pbtaasShifts} product="TeamXpert" />
        </div>
      </section>

      <Doubts />

      <Plans product="pbtaas" plans={pbtaasPlans} plain />

      <RequestSection logo="/brand/pbtaas/pbtaas-tile.png" product="PBTaaS" plans={formPlans} feedbackHref={`${pbtaasPath}/feedback`} />

      <TrialPopup
        product="TeamXpert"
        leadProduct="PBTaaS"
        logo="/brand/pbtaas/pbtaas-tile.png"
        title="Run your business without being in the middle of it"
        points={pbtaasPillars.slice(0, 3).map((p) => p.outcome)}
        plans={pbtaasPlans}
      />
    </>
  );
}
