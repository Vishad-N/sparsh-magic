import type { Metadata } from 'next';
import Image from 'next/image';
import Button from '@/components/Button';
import TrialPopup from '@/components/TrialPopup';
import Finder from '@/components/hrms/Finder';
import GainExplorer from '@/components/hrms/GainExplorer';
import HeroLife from '@/components/hrms/HeroLife';
import HrmsApp from '@/components/hrms/HrmsApp';
import Measures from '@/components/hrms/Measures';
import Roles from '@/components/hrms/Roles';
import Plans from '@/components/pbtaas/Plans';
import RequestSection from '@/components/pbtaas/RequestSection';
import {
  hrmsCompare,
  hrmsFaqs,
  hrmsFullName,
  hrmsHero,
  hrmsJourney,
  hrmsLeadProduct,
  hrmsName,
  hrmsOutcomes,
  hrmsPath,
  hrmsPlans,
  hrmsScale,
  hrmsSlipping,
} from '@/lib/hrms';
import '@/components/hrms/orbit.css';

export const metadata: Metadata = {
  title: `${hrmsName}: Advanced HRMS for growing companies`,
  description: 'HROrbit helps your company grow with the right documentation, confirmations, performance reviews and handovers for every employee at every stage.',
  alternates: { canonical: hrmsPath },
  icons: { icon: '/brand/ahrms/ahrms-tile.png', apple: '/brand/ahrms/ahrms-tile.png' },
};

function Tick() {
  return (
    <>
      <svg className="ho-tick" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M4.5 10.5l3.5 3.5 7.5-8" />
      </svg>
      <span className="sr-only">Yes</span>
    </>
  );
}

function Cell({ tick, text }: { tick: boolean; text?: string }) {
  return (
    <span className="ho-cell">
      {tick && <Tick />}
      {text && <span>{text}</span>}
    </span>
  );
}

export default function HrmsPage() {
  const { head } = hrmsCompare;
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
            Your Business Will Grow. Will Your People Management <span>Take That Forward?</span>
          </h1>
          <p className="pbt-sub">{hrmsHero.sub}</p>
          <div className="btn-row">
            <Button href="#gains" variant="lime">
              See {hrmsName} features
            </Button>
            <Button href="#start" variant="ghost">
              Start free trial
            </Button>
          </div>
          <ul className="ho-proof">
            {[hrmsHero.eyebrow, ...hrmsHero.proof].map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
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
          <h2>{hrmsJourney.title}</h2>
          <p className="pbt-lead">{hrmsJourney.intro}</p>
          <Measures />
          <ol className="ho-stages">
            {hrmsJourney.stages.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="ho-pull ho-stages-pull">{hrmsJourney.pull}</p>
          <p className="ho-bridge">{hrmsJourney.bridge}</p>
        </div>
      </section>

      <section className="pbt-sec" id="roles">
        <div className="wrap">
          <h2>{hrmsScale.title}</h2>
          <p className="pbt-lead">{hrmsScale.intro}</p>
          <Roles />
        </div>
      </section>

      <section className="pbt-sec pbt-band ho-sec" id="problem">
        <div className="wrap ho-split">
          <div>
            <h2>{hrmsSlipping.title}</h2>
            <p className="ho-opening">{hrmsSlipping.opening}</p>
            <p className="pbt-lead">{hrmsSlipping.body}</p>
            <blockquote className="ho-quote" lang="hi-Latn">
              <p>“{hrmsSlipping.quote}”</p>
            </blockquote>
          </div>
          <div className="ho-slip">
            <h3>{hrmsSlipping.listTitle}</h3>
            <ul>
              {hrmsSlipping.items.map((item) => (
                <li key={item}>
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <rect x="1" y="1" width="18" height="18" rx="6" />
                    <path d="M6 10.5l2.800 2.800L14.500 7.500" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <p className="ho-turn">{hrmsSlipping.turn}</p>
          </div>
        </div>
        <div className="wrap">
          <p className="ho-bridge">{hrmsSlipping.bridge}</p>
        </div>
      </section>

      <section className="pbt-sec ho-sec" id="compare">
        <div className="wrap">
          <h2>{hrmsCompare.title}</h2>
          <p className="pbt-lead">{hrmsCompare.intro}</p>
          {/* explicit roles: the table turns into cards below 768px, and display:block drops the implicit ones */}
          <table className="ho-compare" role="table">
            <caption className="sr-only">
              {head.standard} compared with {head.orbit}
            </caption>
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">
                  {head.row}
                </th>
                <th scope="col" role="columnheader">
                  {head.standard}
                  <small>{head.standardNote}</small>
                </th>
                <th scope="col" role="columnheader">
                  {head.orbit}
                  <small>{head.orbitNote}</small>
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {hrmsCompare.rows.map((row) => (
                <tr key={row.label} role="row">
                  <th scope="row" role="rowheader">
                    {row.label}
                  </th>
                  <td role="cell">
                    <span className="ho-col">{head.standard}: </span>
                    <Cell {...row.standard} />
                  </td>
                  <td role="cell">
                    <span className="ho-col">{head.orbit}: </span>
                    <Cell {...row.orbit} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="ho-pull">{hrmsCompare.pull}</p>
        </div>
      </section>

      <section className="pbt-sec pbt-band ho-sec" id="outcomes">
        <div className="wrap">
          <h2>{hrmsOutcomes.title}</h2>
          <ul className="ho-outcomes">
            {hrmsOutcomes.cards.map((c) => (
              <li key={c.name}>
                <h3>{c.name}</h3>
                <p>
                  <small>Outcome</small>
                  <b>{c.outcome}</b>
                </p>
                <p className="ho-change">
                  <small>What changes for the owner</small>
                  {c.change}
                </p>
              </li>
            ))}
          </ul>
          <p className="ho-dash-text">{hrmsOutcomes.dashboard}</p>
          <p className="ho-pull">{hrmsOutcomes.pull}</p>
          <div className="ho-after">
            <Button href="#start" variant="lime">
              {hrmsOutcomes.cta}
            </Button>
          </div>
        </div>
      </section>

      <section className="pbt-sec ho-sec" id="find">
        <div className="wrap">
          <h2>Growing Companies, Managed Right. What Will I Get?</h2>
          <p className="pbt-lead">Find your question and get your answers.</p>
          <Finder />
        </div>
      </section>

      <section className="pbt-sec pbt-band ho-sec" id="faq">
        <div className="wrap ho-faq">
          <h2>{hrmsFaqs.title}</h2>
          <div>
            {hrmsFaqs.items.map((f) => (
              <details key={f.q}>
                <summary>
                  {f.q}
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M5 8l5 5 5-5" />
                  </svg>
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
            <div className="ho-faq-end">
              <p>{hrmsFaqs.bridge}</p>
              <Button href="#start" variant="ghost">
                Start free trial
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Plans product="hrms" plans={hrmsPlans} plain />

      <RequestSection logo="/brand/ahrms/ahrms-tile.png" product={hrmsLeadProduct} plans={hrmsPlans} feedbackHref={`${hrmsPath}/feedback`} />

      <TrialPopup
        product={hrmsName}
        leadProduct={hrmsLeadProduct}
        logo="/brand/ahrms/ahrms-tile.png"
        title="Your Business Will Grow. Will Your People Management Take That Forward?"
        points={hrmsOutcomes.cards.slice(0, 3).map((c) => c.outcome)}
        plans={hrmsPlans}
      />
    </>
  );
}
