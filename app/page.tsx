import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Link from 'next/link';
import Button from '@/components/Button';
import MeetingsGallery from '@/components/MeetingsGallery';
import TrustedBy from '@/components/TrustedBy';
import { ShortsRow } from '@/components/VideoGallery';
import CountUp from '@/components/CountUp';
import Icon from '@/components/Icon';
import Steps from '@/components/group/Steps';
import { HabitViz, ToolViz } from '@/components/group/Viz';
import LossCalc from '@/components/group/LossCalc';
import Quiz from '@/components/group/Quiz';
import Analyst from '@/components/home/Analyst';
import Boot from '@/components/home/Boot';
import HomeCta from '@/components/home/HomeCta';
import PainNudge from '@/components/pbtaas/PainNudge';
import Floors from '@/components/home/Floors';
import HeroLines from '@/components/home/HeroLines';
import HeroStage from '@/components/home/HeroStage';
import ResultsBand from '@/components/home/ResultsBand';
import Matrix from '@/components/home/Matrix';
import ProfitWord from '@/components/home/ProfitWord';
import { clients } from '@/lib/clients';
import { industries as floors, founder, stats } from '@/lib/data';
import { faqs, industries, riskStats, secrets, testimonials, toolIds, toolLogos, tools } from '@/lib/group';
import '@/styles/home.css';
import '@/styles/group.css';
import '@/styles/home-order.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-home', display: 'swap' });

export const metadata: Metadata = {
  title: { absolute: 'Sparsh Magic | Hiring, HR, Productivity and Growth tools' },
  description:
    'The companies that grow for decades build the same things: the right people, a strong culture, leaders grown from within, and a people-first system. Sparsh gives your business all four. Start free and see which one your company needs first.',
  alternates: { canonical: '/' },
};

const CTA = 'Find My Team’s Growth Gap. Free.';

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

export default function Home() {
  const logos = (list: typeof clients) =>
    list.map((c) => (
      <li key={c.file}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/brand/clients/${c.file}.webp`} width={c.w} height={c.h} alt={c.name} loading="lazy" decoding="async" />
      </li>
    ));

  return (
    <>
      {/* the opening scan, then the hero it opens onto */}
      <Boot industries={industries} />
      <div className={`hm hm-top ${inter.variable}`}>
      {/* hero */}
      <section className="hm-hero">
        <HeroLines />
        <div className="hm-wrap hm-hero-grid">
          <div>
            <p className="hm-eyebrow">Hiring · HR · Productivity · Growth</p>
            <h1>
              <span className="hm-h1-lead">Are you sure that you are not risking crores?</span> Planning Growth Without a Capable Team and <ProfitWord word="System" tail="" end="?" />
            </h1>
            <p className="hm-sub">
              The companies that grow for decades build the same things: the right people, a strong culture, leaders grown from within, and a people-first system. Sparsh gives your business all four.
              Start free and see which one your company needs first.
            </p>
            <div className="hm-actions">
              <Button href="#quiz" variant="lime">
                {CTA}
              </Button>
              <a className="hm-link" href="#tools-detail">
                See the four tools
              </a>
            </div>
            <p className="hm-micro">3 questions · 2 minutes · Your answer, your tool</p>
            <div className="hm-trust">
              <p>
                <b>Trusted by {stats.msmes}+ Indian MSMEs</b>
                <span>
                  <strong>8+</strong> industries served
                </span>
              </p>
              <ul>{logos(clients.slice(0, 5))}</ul>
            </div>
          </div>
          <HeroStage />
        </div>
      </section>
      </div>

      <Analyst />

      <TrustedBy bare />

      <ResultsBand />

      <HomeCta title="Want numbers like these in your business?" text="Answer 3 questions and see your biggest people problem in 2 minutes." />

      <ShortsRow />

    <div className={`hm ${inter.variable}`}>
      {/* client meetings room */}
      <section className="sec-tight home-gallery" aria-label="Client meetings">
        <div className="wrap">
          <MeetingsGallery roomOnly />
        </div>
      </section>

      <section className="sg" aria-label="Four tools">
        <ul className="sg-wrap sg-tiles">
          {toolIds.map((id) => {
            const t = tools[id];
            return (
              <li className="hm-glass" key={id}>
                <img className="sg-tile-logo" src={toolLogos[id]} width={52} height={52} alt="" />
                <p className="sg-tile-pain">“{t.pain}”</p>
                <h3>{t.hook}</h3>
                <p className="sg-tile-name">{t.name}</p>
                <Button variant="lime" href={`${t.href}#start`}>
                  Try It Free
                </Button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* problem */}
      <section className="hm-sec" id="risk" aria-labelledby="risk-h">
        <div className="hm-wrap">
          <h2 id="risk-h">Planning Growth Without a Capable Team? That’s Your Biggest Business Risk.</h2>
          <p className="hm-lead">If the team isn’t built, the team’s capabilities aren’t developed, and leadership isn’t ready, thinking about growth is risky.</p>
          <p className="hm-lead">Most owners see growth as a sales problem. The bigger risk sits inside the company: people who leave, people who aren’t engaged, and leaders who aren’t ready.</p>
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
                <b>1</b>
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

      <HomeCta title="Still spending 4+ hours a day chasing your team?" text="Find the one problem that keeps everything coming back to you." action="See What Keeps Me Chasing" />

      <div className="sg">
        <section className="sg-sec sg-tight" aria-label="What the risk costs">
          <div className="sg-wrap">
            <ul className="sg-stats">
              {riskStats.map((s) => (
                <li key={s.number}>
                  <b>{s.number}</b>
                  <span>{s.label}</span>
                </li>
              ))}
            </ul>
            <div className="sg-maths-row">
              <div className="sg-maths">
                <h3>The ₹72 lakh maths</h3>
                <p>
                  A 200-person company × 18% leaving each year = 36 people. 36 people × ₹2 lakh to replace each (50% of a ₹4 lakh salary) = <strong>₹72 lakh lost every year. Minimum.</strong>
                </p>
                <p className="sg-small">Example based on a 200-person company with a ₹4 lakh average salary, using the lowest replacement-cost estimate.</p>
              </div>
              <LossCalc />
            </div>
            <p className="sg-bridge">So what do the companies that never stop growing do differently?</p>
          </div>
        </section>

        <section className="sg-sec" id="secret" aria-labelledby="secret-h">
          <div className="sg-wrap">
            <div className="sg-head">
              <h2 id="secret-h">What Great Profitable Brands Do Differently With People.</h2>
              <p>Decades of research on companies that keep growing point to the same five habits. None of them is about products. All of them are about people.</p>
            </div>
            <ol className="sg-secrets">
              {secrets.map((s, i) => (
                <li key={s.title}>
                  <span aria-hidden="true">{i + 1}</span>
                  <HabitViz index={i} />
                  <h3>{s.title}</h3>
                  <p>{s.found}</p>
                </li>
              ))}
            </ol>
            <p className="sg-pull">These aren’t secrets of big companies. They are habits any company can build, if it has the right system.</p>
            <p className="sg-bridge">Sparsh turns each of these habits into a tool you can use today.</p>
          </div>
        </section>
      </div>

      <HomeCta title="People leaving is a cost you can cut." text="Start with the problem that hurts most. 3 questions, no payment needed." action="Find Where We Lose Money" />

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

      <HomeCta title="Which level is your team on today?" text="Three questions show where your climb should start." action="Check My Team’s Level" />

      <div className="sg">
        <section className="sg-sec" id="tools-detail" aria-labelledby="tools-h">
          <div className="sg-wrap">
            <div className="sg-head">
              <h2 id="tools-h">Four Tools. Every People Problem. One Place.</h2>
              <p>Each tool builds one part of the people secret. Use one, or build all four over time.</p>
            </div>
            <div className="sg-panels">
              {toolIds.map((id) => {
                const t = tools[id];
                return (
                  <article className="sg-panel" key={id}>
                    <ToolViz id={id} />
                    <div className="sg-panel-copy">
                      <p className="sg-panel-name">
                        <b>{t.name}</b>
                        {t.descriptor && <span>{t.descriptor}</span>}
                      </p>
                      <p className="sg-panel-secret">Secret it builds: {t.secret}</p>
                      <h3>{t.headline}</h3>
                      <p>{t.does}</p>
                      <p className="sg-panel-key">{t.keyNumber}</p>
                      <Button variant="lime" href={t.href}>
                        {t.tryLabel}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="sg-sec" id="quiz" aria-labelledby="quiz-h">
          <div className="sg-wrap">
            <Quiz
              intro={
                <div className="sg-qintro">
                  <h2 id="quiz-h">Not Sure Where to Start? Answer 3 Questions.</h2>
                  <p>Every business has one people problem that hurts most. Find yours in 2 minutes.</p>
                </div>
              }
            />
          </div>
        </section>
      </div>

      {/* results */}
      <section className="hm-sec" id="proof" aria-labelledby="results-h">
        <div className="hm-wrap">
          <h2 id="results-h">Owners Who Built Their Team First.</h2>
          <div className="hm-results">
            <div className="hm-glass hm-metric wide rv">
              <b>15–32%</b>
              <span>Improvement in output per employee</span>
              <svg viewBox="0 0 400 120" aria-hidden="true">
                <path className="grid" d="M0 30H400M0 70H400M0 110H400" />
                <path className="area" d="M0 100C80 98 120 86 180 74S300 42 400 18V120H0z" />
                <path className="line" pathLength={1} d="M0 100C80 98 120 86 180 74S300 42 400 18" />
              </svg>
            </div>
            <div className="hm-glass hm-metric rv">
              <b>60–80%</b>
              <span>Reduction in owner dependency</span>
              <div className="hm-bars" aria-hidden="true">
                <i style={{ ['--v' as string]: 1 }} />
                <i className="good" style={{ ['--v' as string]: 0.7 }} />
                <i className="good" style={{ ['--v' as string]: 0.45 }} />
              </div>
            </div>
            <div className="hm-glass hm-metric rv">
              <b>
                <CountUp to={100} />+
              </b>
              <span>Online and offline handholding sessions</span>
            </div>
            <div className="hm-glass hm-metric rv">
              <b>
                <CountUp to={8} />+
              </b>
              <span>Industries served</span>
            </div>
          </div>
          <p className="hm-note">Individual results depend on implementation.</p>
        </div>
      </section>

      {/* how it works */}
      <section className="hm-sec" id="how" aria-labelledby="how-h">
        <div className="hm-wrap">
          <h2 id="how-h">From Free Trial to a Team That Runs Itself.</h2>
          <Steps />
          <div className="sg sg-after">
            <p className="sg-pull">You don’t need to fix everything at once. Start with the problem that hurts most.</p>
            <Button href="#quiz" variant="lime">
              {CTA}
            </Button>
          </div>
        </div>
      </section>

      {/* industries */}
      <section className="hm-sec" aria-labelledby="ind-h">
        <div className="hm-wrap">
          <h2 id="ind-h">Your floor, on one scorecard</h2>
          <p className="hm-lead">{industries.join(' · ')}</p>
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
          <h2 id="founder-h">The face behind Sparsh</h2>
          <div className="hm-proof" style={{ gridTemplateColumns: 'minmax(0,1fr)' }}>
            <div className="hm-glass hm-founder rv">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/rupak-aich.jpg" alt={founder.name} width={160} height={160} loading="lazy" />
              <div>
                <h3>Rupak Aich</h3>
                <p>India’s Team Productivity Expert and inventor of the One Page Business Dashboard. Known for permanent solutions and a deep understanding of people.</p>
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
          </div>
          <div className="sg-quotes2">
            {testimonials.map((t) => (
              <blockquote className="hm-glass hm-quote rv" key={t.name}>
                <p>“{t.quote}”</p>
                <cite>{t.name}</cite>
              </blockquote>
            ))}
          </div>
          <ul className="hm-logos" aria-label="Client logos">
            {logos(clients)}
          </ul>
        </div>
      </section>

      <HomeCta title="These owners built their team first." text="Find the gap in yours, or talk it through with our team." />

      <div className="sg">
        <section className="sg-sec" id="faq" aria-labelledby="faq-h">
          <div className="sg-wrap sg-faq">
            <div className="sg-head">
              <h2 id="faq-h">Questions Owners Ask.</h2>
            </div>
            <div>
              {faqs.map((f) => (
                <details key={f.q}>
                  <summary>
                    {f.q}
                    <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m5 7.5 5 5 5-5" />
                    </svg>
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
              <p className="sg-bridge">The first step takes 2 minutes.</p>
            </div>
          </div>
        </section>
      </div>

      {/* final call */}
      <section className="hm-sec hm-final" id="start-free" aria-labelledby="final-h">
        <div className="hm-wrap">
          <div className="hm-glass hm-cta sg-carve">
            <div className="bgm" aria-hidden="true">
              {Array.from({ length: 288 }, (_, i) => (
                <i key={i} style={{ ['--d' as string]: `${(((i * 137) % 600) / 100).toFixed(2)}s` }} />
              ))}
            </div>
            <h2 id="final-h">How growth is possible without capable team? Start Building It Today.</h2>
            <p>In 2 minutes you’ll know:</p>
            <ul>
              {(
                [
                  ['people', 'Which people problem is costing your business most'],
                  ['chart', 'Which Sparsh tool fixes it'],
                  ['clock', 'How to start using it free, today'],
                ] as const
              ).map(([icon, text]) => (
                <li key={text}>
                  <Icon name={icon} size={20} />
                  {text}
                </li>
              ))}
            </ul>
            <Button href="#quiz" variant="lime">
              {CTA}
            </Button>
            <p className="sg-micro">3 questions · 2 minutes · No payment needed</p>
            <p className="sg-closing">Great brands are built by great teams. Build yours.</p>
          </div>
        </div>
      </section>
    </div>

      {/* one real pain at a time, hidden wherever the page is already asking */}
      <PainNudge
        className="on-home"
        industries={floors.map((i) => ({ id: i.slug, name: i.title, problems: i.pains }))}
        primary={{ label: 'Find my growth gap', href: '#quiz' }}
        secondary={{ label: 'Talk to our team', href: '/contact' }}
        quiet=".hm-hero, .an, #quiz, .hm-final, .hc-band, footer"
      />
    </>
  );
}
