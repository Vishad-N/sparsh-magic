import type { Metadata } from 'next';
import Link from 'next/link';
import Button from '@/components/Button';
import HeroBackdrop from '@/components/pbtaas/HeroBackdrop';
import HeroScene from '@/components/pbtaas/HeroScene';
import Plans from '@/components/pbtaas/Plans';
import ShiftCards from '@/components/pbtaas/ShiftCards';
import { PaperPlane, pillarScenes } from '@/components/pbtaas/art';
import PbtForm from '@/components/pbtaas/PbtForm';
import ProblemSolver from '@/components/pbtaas/ProblemSolver';
import FieldGuide from '@/components/pbtaas/FieldGuide';
import { industries } from '@/lib/data';
import { pbtaasPath, pbtaasPillars, pbtaasPlans, pbtaasRoles, pbtaasShifts } from '@/lib/pbtaas';

export const metadata: Metadata = {
  title: 'PBTaaS: run your business without being in the middle of it',
  description:
    'PBTaaS from Sparsh Magic builds ownership, accountability, visibility, productivity and leadership into your business. Start with a free trial.',
  alternates: { canonical: pbtaasPath },
};

const byIndustry = industries.map((i) => ({
  id: i.slug,
  name: i.title,
  problems: i.pains,
  uses: i.applications,
  measures: i.kpis,
  href: `/industries/${i.slug}`,
}));
const byRole = pbtaasRoles.map((r) => ({ ...r, problems: r.problems.map((title) => ({ title, body: '' })) }));

export default function PbtaasPage() {
  return (
    <>
      <section className="pbt-hero pbt-deep">
        <HeroBackdrop />
        <div className="wrap pbt-hero-grid">
          <div>
            <h1>PBTaaS: your business, minus the bottleneck</h1>
            <p className="pbt-sub">Hand decisions to your team and still see the whole business.</p>
            <div className="btn-row">
              <Button href="#start" variant="lime">
                Start free trial
              </Button>
              <Button href="#plans" variant="ghost">
                See plans
              </Button>
            </div>
            <ul className="pbt-features" aria-label="What PBTaaS builds">
              {pbtaasPillars.map((p) => (
                <li key={p.id} style={{ ['--tint' as string]: `var(--p-${p.tint})` }}>
                  <a href={`#${p.id}`}>{p.benefit}</a>
                </li>
              ))}
            </ul>
          </div>
          <HeroScene />
        </div>
      </section>

      <section className="pbt-sec">
        <div className="wrap">
          <h2>Your problem, and how PBTaaS solves it</h2>
          <p className="pbt-lead">Tap the one that sounds like you.</p>
          <ProblemSolver pillars={pbtaasPillars} art={pillarScenes.map((Art, i) => <Art key={i} />)} />
        </div>
      </section>

      <section className="pbt-sec pbt-fieldsec">
        <div className="wrap">
          <h2>See it in your line of work</h2>
          <FieldGuide industry={byIndustry} role={byRole} />
        </div>
      </section>

      <section className="pbt-sec pbt-band">
        <div className="wrap">
          <h2>Six habits we help you swap</h2>
          <p className="pbt-lead">Tap a card to untangle it.</p>
          <ShiftCards shifts={pbtaasShifts} product="PBTaaS" />
        </div>
      </section>

      <Plans product="pbtaas" plans={pbtaasPlans} />

      <section className="pbt-sec pbt-deep" id="start">
        <div className="wrap pbt-form-grid">
          <div>
            <h2>Request your free trial</h2>
            <p className="pbt-lead">Leave your details and our team will set it up with you.</p>
            <p className="pbt-lead">
              Finished your trial? <Link href={`${pbtaasPath}/feedback`}>Share your feedback</Link>
            </p>
            <PaperPlane />
          </div>
          <PbtForm kind="trial" product="PBTaaS" plans={pbtaasPlans} />
        </div>
      </section>
    </>
  );
}
