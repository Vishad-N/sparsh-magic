import type { Metadata } from 'next';
import Image from 'next/image';
import Button from '@/components/Button';
import CtaLinks from '@/components/pbtaas/CtaLinks';
import PainNudge from '@/components/pbtaas/PainNudge';
import RequestSection from '@/components/pbtaas/RequestSection';
import Plans from '@/components/pbtaas/Plans';
import OwnerCheck from '@/components/vchro/OwnerCheck';
import SelfCheck from '@/components/vchro/SelfCheck';
import PeopleBoard from '@/components/vchro/PeopleBoard';
import HowSteps from '@/components/vchro/HowSteps';
import Pillars from '@/components/vchro/Pillars';
import { ChoiceArt, FaqArt, IndustryIcon, PhoneArt, RaceArt } from '@/components/vchro/SectionArt';
import ScrollTilt from '@/components/vchro/ScrollTilt';
import PlanetBackdrop from '@/components/vchro/PlanetBackdrop';
import VideoCard from '@/components/vchro/VideoCard';
import Shifts from '@/components/vchro/Shifts';
import '@/components/vchro/chroxpert.css';
import {
  cxChoices,
  cxFaqs,
  cxIndustries,
  cxProfit,
  vchroLeadProduct,
  vchroPath,
  vchroPillars,
  vchroPlans,
} from '@/lib/vchro';
import type { Plan } from '@/lib/pbtaas';

export const metadata: Metadata = {
  title: 'CHROxpert: Virtual CHRO. Save ₹30 lakh yearly',
  description: 'CHROxpert gives your HR executive auto-triggered systems for manpower planning, compliance and productivity.',
  alternates: { canonical: vchroPath },
  icons: { icon: '/brand/vchro/vchro-tile.png', apple: '/brand/vchro/vchro-tile.png' },
};

/* the form also takes a session booking, from the banners and the popup */
const formPlans: Plan[] = [...vchroPlans, { id: 'session', name: 'Session with our team', price: '', note: '', features: [] }];

/* the popup shows one HR gap at a time, in the words used on this page */
const gaps = vchroPillars.map((p) => ({ id: p.id, name: p.benefit, problems: [{ title: p.name, body: p.challenge, cost: `With CHROxpert: ${p.outcome}` }] }));

export default function VirtualChroPage() {
  return (
    <>
      <section className="vc-hero pbt-deep">
        <PlanetBackdrop />
        <div className="wrap vc-hero-in">
          <h1>
            <Image className="vc-logo" src="/brand/vchro/vchro-tile.png" alt="" width={96} height={96} priority />
            Save ₹30 Lakh Yearly. Add It to Profit. Run Like an MNC.
          </h1>
          <p className="pbt-sub">
            An experienced HR head costs around ₹2.5 lakh every month. CHROxpert gives your HR executive auto-triggered systems for manpower planning,
            compliance and productivity. You get corporate-grade HR, and that salary goes to your bottom line.
          </p>
          <div className="btn-row">
            <Button href="#start" variant="lime">
              See My ₹30 Lakh Savings Plan
            </Button>
            <Button href="#plans" variant="ghost">
              See plans
            </Button>
          </div>
          <div className="vc-proof">
            <p>Walkthrough · No obligation · See exactly what you save</p>
            <p>
              <b>₹30 lakh+</b> yearly cost of an experienced HR head, avoided
            </p>
          </div>
          <ScrollTilt>
            <PeopleBoard />
          </ScrollTilt>
        </div>
      </section>

      <VideoCard id="gTYAj9jlslY" title="HR is Profit Centre. Why HR is MUST for any Business" length="2:57" />

      <section className="pbt-sec" id="problem">
        <div className="wrap">
          <h2>Who Is Really Running HR in Your Company Today? Owner as a HR Head, CHRO.</h2>
          <div className="cx-problem">
            <div className="cx-call">
              <PhoneArt />
              <p className="cx-open">Be honest. When a key person resigns, a salary dispute comes up, or a compliance notice arrives, whose phone rings?</p>
              <p className="cx-body">
                In most SMEs, the owner is the real HR head. The HR executive handles attendance, payroll and joining forms. Everything that needs judgement
                still lands on your desk.
              </p>
              <blockquote className="cx-quote" lang="hi-Latn">
                “HR department hai. Par HR ka system nahi hai.”
              </blockquote>
            </div>
            <OwnerCheck />
          </div>
          <p className="cx-bridge">So why haven’t you fixed it yet? Because both obvious fixes hurt.</p>
          <CtaLinks line="Still the one whose phone rings? Give HR a system." note="HR runs on the owner" />
        </div>
      </section>

      <section className="pbt-sec pbt-band" id="choices">
        <div className="wrap">
          <h2>Two Bad Choices: Pay ₹30 Lakh, or Run HR Without a System.</h2>
          <p className="cx-intro">Every growing SME hits this wall.</p>
          <div className="cx-table">
            <table>
              <caption className="sr-only">Three ways to run HR, compared</caption>
              <thead>
                <tr>
                  <td />
                  {cxChoices.columns.map((c, i) => (
                    <th key={c.n} scope="col">
                      <ChoiceArt index={i} />
                      <span>{c.n}</span>
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cxChoices.rows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">{r.label}</th>
                    {r.cells.map((cell, i) => (
                      <td key={cxChoices.columns[i].n}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="cx-choice-cards">
            {cxChoices.columns.map((c, i) => (
              <article key={c.n}>
                <ChoiceArt index={i} />
                <h3>
                  <span>{c.n}</span>
                  {c.name}
                </h3>
                <dl>
                  {cxChoices.rows.map((r) => (
                    <div key={r.label}>
                      <dt>{r.label}</dt>
                      <dd>{r.cells[i]}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
          <p className="cx-pull">Choice 1 eats your profit. Choice 2 eats your growth. Choice 3 is why this page exists.</p>
          <p className="cx-bridge">What if you could get Choice 1’s results at Choice 2’s cost?</p>
          <CtaLinks line="Want Choice 3? Put CHROxpert to work." note="Interested in HR executive + CHROxpert" />
        </div>
      </section>

      <section className="pbt-sec" id="solution">
        <div className="wrap">
          <h2>Meet Your CHROxpert.</h2>
          <p className="cx-intro">
            CHROxpert does the job of a Chief Human Resources Officer without being a person on your payroll. It is a complete HR system with every input
            already built in. It runs on auto-triggers, and your own HR executive operates it after training.
          </p>
          <Pillars />
          <p className="cx-pull">Everything a ₹30 lakh HR head would set up, ready on day one.</p>
          <p className="cx-bridge">“But who will actually run it?” Your HR executive, and here is how.</p>
        </div>
      </section>

      <section className="pbt-sec" id="how">
        <div className="wrap">
          <h2>Your HR Executive. Our System. CHRO-Level Results.</h2>
          <p className="cx-intro">You don’t hire anyone new. You don’t change your team. You give your HR executive a system that thinks like a CHRO.</p>
          <HowSteps />
        </div>
      </section>

      <section className="pbt-sec pbt-band" id="savings">
        <div className="wrap">
          <h2>Where Your ₹30 Lakh Goes Instead.</h2>
          <ul className="cx-profit">
            {cxProfit.map((p) => (
              <li key={p.number}>
                <b>{p.number}</b>
                <span>{p.line}</span>
              </li>
            ))}
          </ul>
          <p className="cx-decision">Selling ₹3 crore more is hard work. Saving ₹30 lakh is a decision.</p>
          <Shifts />
          <p className="cx-pull">MNCs don’t grow because they spend more on HR. They grow because their HR runs on systems. Now yours can too.</p>
          <CtaLinks line="Move that ₹30 lakh back into your profit." note="Wants to save the HR head salary" />
        </div>
      </section>

      <section className="pbt-sec" id="proof">
        <div className="wrap cx-proof">
          <h2>SMEs Already Running HR Like Corporates.</h2>
          <p className="cx-trust">Built by Sparsh, the team behind MAP-49 and the One Page Business Dashboard, led by Rupak Aich, India’s Team Productivity Expert.</p>
          <ul aria-label="Industries">
            {cxIndustries.map((name) => (
              <li key={name}>
                <IndustryIcon name={name} />
                {name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="pbt-sec" id="faq">
        <div className="wrap cx-faq-grid">
          <div className="cx-faq-panel">
            <h2>Questions Owners Ask Before Switching.</h2>
            <FaqArt />
            <p className="cx-bridge">The only number that matters is what you will save. Find out in one walkthrough.</p>
          </div>
          <div className="cx-faq">
            {cxFaqs.map((f) => (
              <details key={f.q}>
                <summary>
                  {f.q}
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="pbt-sec pbt-band" id="qa">
        <div className="wrap cx-qa-grid">
          <div className="cx-qa-side">
            <div className="cx-qa-panel">
              <p className="cx-qa-tag">Q&amp;A</p>
              <h2>Your Competitors Will Run Like MNCs. Will You?</h2>
              <h3 className="cx-qa-head">See what is getting solved? Ask yourself, let us help you.</h3>
              <RaceArt />
            </div>
          </div>
          <SelfCheck />
        </div>
      </section>

      <Plans product="virtual-chro" plans={vchroPlans} plain />

      <RequestSection logo="/brand/vchro/vchro-tile.png" product={vchroLeadProduct} plans={formPlans} feedbackHref={`${vchroPath}/feedback`} />
      <PainNudge industries={gaps} label="HR gap" />
    </>
  );
}
