import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Button from '@/components/Button';
import Divider from '@/components/Divider';
import IndustryFigure from '@/components/IndustryFigure';
import PillarExplorer from '@/components/PillarExplorer';
import { CtaBand, Num, PageHero, SectionHead } from '@/components/Blocks';
import { caseStudies, getIndustry, industries, stats } from '@/lib/data';
import { industryItems } from '@/lib/explorer';
import '@/components/industry-page.css';

export const dynamicParams = false;

export function generateStaticParams() {
  return industries.map((i) => ({ slug: i.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const ind = getIndustry(params.slug);
  if (!ind) return {};
  return {
    title: `Sparsh Magic System for ${ind.title}`,
    description: `${ind.headline} ${ind.intro}`.slice(0, 158),
    alternates: { canonical: `/industries/${ind.slug}` },
  };
}

export default function IndustryPage({ params }: { params: { slug: string } }) {
  const ind = getIndustry(params.slug);
  if (!ind) notFound();
  const story = caseStudies.find((c) => c.slug === ind.caseSlug);
  const others = industries.filter((i) => i.slug !== ind.slug && i.primary).slice(0, 3);

  return (
    <div className="indp">
      <PageHero
        crumbs={[{ href: '/industries', label: 'Industries' }, { label: ind.title }]}
        eyebrow={`Sparsh Magic System for ${ind.title}`}
        title={ind.headline}
        lead={ind.intro}
        aside={<IndustryFigure key={ind.slug} pain={ind.pain} outcome={ind.outcome} kpis={ind.kpis} />}
      >
        <div className="ih-actions">
          <Button href="/aura" variant="lime" arrow>
            Start my AURA Scan
          </Button>
          <Button href="#problems" variant="ghost">
            See the {ind.pains.length} problems
          </Button>
        </div>
      </PageHero>

      <section className="sec-tight ip" id="problems">
        <div className="wrap">
          <SectionHead
            eyebrow="Where work leaks"
            title={
              <>
                The {ind.pains.length} biggest problems in <span className="purple">{ind.title.toLowerCase()}.</span>
              </>
            }
          />
          <ul className="ip-grid">
            {ind.pains.map((p, i) => (
              <li key={p.title} className="rv" style={{ ['--rd' as string]: `${i * 0.06}s` }}>
                <span className="ip-mark" aria-hidden="true">
                  !
                </span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
                <p className="ip-cost">
                  What it costs you <b>{p.cost.replace(/^Costs:\s*/, '')}</b>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec-tight paper">
        <Divider variant="grid" className="dv-top" />
        <div className="wrap">
          <SectionHead
            eyebrow="How the Sparsh Magic System maps onto it"
            title="The system, built for your sector."
            lead="Each fix below sits on one pillar. Select one to see it on the radar."
          />
          <div className="sec-body rv">
            <PillarExplorer id={`ind-${ind.slug}`} items={industryItems(ind)} />
          </div>
        </div>
      </section>

      <section className="strip dark">
        <div className="wrap strip-in">
          <div>
            <span className="strip-num"><Num value={stats.cost} />%</span>
            <span className="strip-lab">annual cost reduction</span>
          </div>
          <div>
            <span className="strip-num">{stats.profit}%</span>
            <span className="strip-lab">profit increase</span>
          </div>
          {story ? (
            <div>
              <span className="strip-num">{story.metric}</span>
              <span className="strip-lab">
                {story.metricLabel} · {story.company}
              </span>
            </div>
          ) : (
            <div>
              <span className="strip-num">{stats.productivity}%</span>
              <span className="strip-lab">higher productivity</span>
            </div>
          )}
        </div>
        <div className="wrap">
          <p className="note">Sparsh Magic’s reported client averages across sectors. Individual results depend on implementation.</p>
        </div>
      </section>

      <section className="sec-tight">
        <div className="wrap">
          <div className="similar rv">
            <div>
              <span className="eyebrow">Proof</span>
              <h2 className="h3" style={{ marginTop: 14 }}>
                {story ? `See how ${story.company} did it.` : 'See a similar business transformed.'}
              </h2>
              {story && <p className="muted" style={{ marginTop: 8 }}>“{story.quote}”</p>}
            </div>
            <Button href={story ? `/results#${story.slug}` : '/results'} variant="ghost" arrow>
              Read the story
            </Button>
          </div>
          <nav className="ip-others" aria-label="Other industries">
            <span>Other industries</span>
            {others.map((o) => (
              <Link key={o.slug} href={`/industries/${o.slug}`}>
                {o.title}
              </Link>
            ))}
            <Link href="/industries">All industries</Link>
          </nav>
        </div>
      </section>

      <CtaBand
        title={
          <>
            Map your {ind.title.toLowerCase()} business <em>in 5 minutes.</em>
          </>
        }
      />
    </div>
  );
}
