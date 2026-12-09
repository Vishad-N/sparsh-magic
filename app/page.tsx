import { Inter } from 'next/font/google';
import Link from 'next/link';
import Button from '@/components/Button';
import CountUp from '@/components/CountUp';
import Icon from '@/components/Icon';
import Floors from '@/components/home/Floors';
import HeroLines from '@/components/home/HeroLines';
import HeroStage from '@/components/home/HeroStage';
import Matrix from '@/components/home/Matrix';
import ProfitWord from '@/components/home/ProfitWord';
import { clients } from '@/lib/clients';
import { caseStudies, founder, howSteps, stats, waLink } from '@/lib/data';
import '@/styles/home.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-home', display: 'swap' });

const CTA = 'Start free 5-min AURA Scan';

const CHASE = [
  ['09:12', 'Dispatch for Sharma order gone?', false],
  ['10:47', 'Sir, checking', true],
  ['11:30', 'Please share today’s sales update', false],
  ['16:02', 'Reminder again: stock count by 5', false],
  ['18:55', 'Who is handling the complaint??', false],
] as const;

const CALM = [
  ['09:10', 'Dispatch: Sharma order out'],
  ['09:30', 'Huddle done, run by Priya'],
  ['10:00', 'One-page monitor updated'],
  ['14:20', 'Complaint closed by its owner'],
  ['17:00', 'Stock count posted'],
] as const;

const STEP_DATA = [
  { icon: 'chart' as const, fact: 'Shows where accountability leaks' },
  { icon: 'people' as const, fact: '7 pillars, every role plotted' },
  { icon: 'pulse' as const, fact: 'Owners, scorecards and rhythms go live' },
  { icon: 'clock' as const, fact: 'You review one page' },
];

export default function Home() {
  const star = caseStudies[0];
  const logos = (list: typeof clients) =>
    list.map((c) => (
      <li key={c.file}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/brand/clients/${c.file}.webp`} width={c.w} height={c.h} alt={c.name} loading="lazy" decoding="async" />
      </li>
    ));

  return (
    <div className={`hm ${inter.variable}`}>
      {/* hero */}
      <section className="hm-hero">
        <HeroLines />
        <div className="hm-wrap hm-hero-grid">
          <div>
            <h1>
              Stop chasing your team. Start measuring <ProfitWord />
            </h1>
            <p className="hm-sub">The Sparsh Magic System gives every result one owner, one number, one rhythm.</p>
            <div className="hm-actions">
              <Button href="/aura" variant="lime">
                {CTA}
              </Button>
              <a className="hm-link" href="#matrix">
                Explore the pillars
              </a>
            </div>
            <div className="hm-trust">
              <p>
                <b>Trusted by {stats.msmes}+ Indian MSMEs</b>
                <span>
                  <strong>{stats.profit}%</strong> average profit increase
                </span>
              </p>
              <ul>{logos(clients.slice(0, 5))}</ul>
            </div>
          </div>
          <HeroStage />
        </div>
      </section>

      {/* problem */}
      <section className="hm-sec" aria-labelledby="stuck-h">
        <div className="hm-wrap">
          <h2 id="stuck-h">The business runs on your phone</h2>
          <div className="hm-two">
            <div className="hm-glass hm-day chaos">
              <h3>Today</h3>
              <ul>
                {CHASE.map(([time, text, reply], i) => (
                  <li key={time} className={reply ? 'reply rv' : 'rv'} style={{ ['--rd' as string]: `${i * 0.12}s` }}>
                    <time>{time}</time>
                    {text}
                  </li>
                ))}
              </ul>
              <p className="hm-cost">
                <b>
                  <CountUp to={4} />+
                </b>
                founder hours a day spent chasing
              </p>
            </div>
            <div className="hm-glass hm-day calm">
              <h3>Self-driven</h3>
              <ul>
                {CALM.map(([time, text], i) => (
                  <li key={time} className="rv" style={{ ['--rd' as string]: `${i * 0.12}s` }}>
                    <time>{time}</time>
                    {text}
                  </li>
                ))}
              </ul>
              <p className="hm-cost">
                <b>
                  1
                </b>
                page you review
              </p>
            </div>
          </div>
          <div className="hm-glass hm-hours rv">
            <h3>Founder hours spent chasing, per day</h3>
            <p>
              <span>Today</span>
              <i className="bad" style={{ ['--v' as string]: 1 }} />
              <b>4+ hrs</b>
            </p>
            <p>
              <span>With the system</span>
              <i className="good" style={{ ['--v' as string]: 0 }} />
              <b>One page</b>
            </p>
            <small>With the system you review one page; time returned depends on implementation</small>
          </div>
        </div>
      </section>

      {/* framework */}
      <section className="hm-sec" id="matrix" aria-labelledby="matrix-h">
        <div className="hm-wrap">
          <h2 id="matrix-h">7 pillars, 7 levels, one climb</h2>
          <p className="hm-lead">Pick a pillar, then a level, to see what it asks of your team</p>
          <Matrix />
          <p className="hm-more">
            <Link className="hm-link" href="/framework">
              Read the full framework
            </Link>
          </p>
        </div>
      </section>

      {/* results */}
      <section className="hm-sec" aria-labelledby="results-h">
        <div className="hm-wrap">
          <h2 id="results-h">What changes on the P&amp;L</h2>
          <div className="hm-results">
            <div className="hm-glass hm-metric wide rv">
              <b>
                +<CountUp to={stats.profit} />%
              </b>
              <span>Average profit increase</span>
              <svg viewBox="0 0 400 120" role="img" aria-label="Profit index rising from 100 to 121">
                <path className="grid" d="M0 30H400M0 70H400M0 110H400" />
                <path className="area" d="M0 100C80 98 120 86 180 74S300 42 400 18V120H0z" />
                <path className="line" pathLength={1} d="M0 100C80 98 120 86 180 74S300 42 400 18" />
              </svg>
              <p className="hm-axis">
                <span>Before: index 100</span>
                <span>After: 121</span>
              </p>
            </div>
            <div className="hm-glass hm-metric rv">
              <b>{stats.cost}%</b>
              <span>Annual cost reduction</span>
              <div className="hm-bars" role="img" aria-label="Cost index falling from 100 to between 85 and 91">
                <i style={{ ['--v' as string]: 1 }}>
                  <em>100</em>
                </i>
                <i className="good" style={{ ['--v' as string]: 0.91 }}>
                  <em>91</em>
                </i>
                <i className="good" style={{ ['--v' as string]: 0.85 }}>
                  <em>85</em>
                </i>
              </div>
              <p className="hm-axis">
                <span>Before</span>
                <span>After, range</span>
              </p>
            </div>
            <div className="hm-glass hm-metric rv">
              <b>
                <CountUp to={stats.productivity} />%
              </b>
              <span>Higher productivity</span>
            </div>
            <div className="hm-glass hm-metric rv">
              <b>
                <CountUp to={stats.salaryRoi} />%
              </b>
              <span>Higher salary ROI</span>
            </div>
          </div>
          <p className="hm-note">Figures are Sparsh Magic’s reported client averages. Individual results depend on implementation.</p>
        </div>
      </section>

      {/* how it works */}
      <section className="hm-sec" aria-labelledby="how-h">
        <div className="hm-wrap">
          <h2 id="how-h">From scan to self-driven</h2>
          <ol className="hm-steps">
            {howSteps.map((s, i) => (
              <li key={s.n} className="hm-glass rv" style={{ ['--rd' as string]: `${i * 0.1}s` }}>
                <span className="hm-ic" aria-hidden="true">
                  <Icon name={STEP_DATA[i].icon} size={20} />
                </span>
                <p className="hm-when">{s.when}</p>
                <h3>{s.title}</h3>
                <p>{STEP_DATA[i].fact}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* industries */}
      <section className="hm-sec" aria-labelledby="ind-h">
        <div className="hm-wrap">
          <h2 id="ind-h">Your floor, on one scorecard</h2>
          <Floors />
          <p className="hm-note">Example figures, not client data</p>
          <p className="hm-more">
            <Link className="hm-link" href="/industries">
              All industries
            </Link>
          </p>
        </div>
      </section>

      {/* founder and proof */}
      <section className="hm-sec" aria-labelledby="founder-h">
        <div className="hm-wrap">
          <h2 id="founder-h">Built by a practitioner</h2>
          <div className="hm-proof">
            <div className="hm-glass hm-founder rv">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/rupak-aich.jpg" alt={founder.name} width={160} height={160} loading="lazy" />
              <div>
                <h3>{founder.name}</h3>
                <p>{founder.role.replace(' · ', ', ')}</p>
                <dl>
                  <div>
                    <dd>{stats.years}</dd>
                    <dt>years inside businesses</dt>
                  </div>
                  <div>
                    <dd>{stats.msmes}+</dd>
                    <dt>founders and MSMEs</dt>
                  </div>
                  <div>
                    <dd>32,000+</dd>
                    <dt>team members analysed</dt>
                  </div>
                </dl>
                <Link className="hm-link" href="/about">
                  Read Rupak’s story
                </Link>
              </div>
            </div>
            <blockquote className="hm-glass hm-quote rv">
              <b>{star.metric}</b>
              <span>{star.metricLabel}</span>
              <p>“{star.quote}”</p>
              <cite>
                {star.person}, {star.personRole}
              </cite>
            </blockquote>
          </div>
          <ul className="hm-logos" aria-label="Client logos">
            {logos(clients)}
          </ul>
        </div>
      </section>

      {/* final call */}
      <section className="hm-sec hm-final" aria-labelledby="aura-h">
        <div className="hm-wrap">
          <div className="hm-glass hm-cta">
            <h2 id="aura-h">Find your first accountability leak</h2>
            <ul>
              {[
                ['clock', 'Five minutes'],
                ['rupee', 'Free'],
                ['chart', 'Shows where to start'],
              ].map(([icon, text]) => (
                <li key={text}>
                  <Icon name={icon as 'clock'} size={20} />
                  {text}
                </li>
              ))}
            </ul>
            <Button href="/aura" variant="lime">
              {CTA}
            </Button>
            <a className="hm-link" href={waLink('I would like to know more about the Sparsh Magic System')} target="_blank" rel="noopener noreferrer">
              Or ask us on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
