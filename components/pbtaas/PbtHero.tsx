import Image from 'next/image';
import Button from '@/components/Button';
import HeroOrg from './HeroOrg';
import './hero.css';

export default function PbtHero() {
  return (
    <section className="pb-hero">
      <div className="wrap pb-hero-in">
        <div className="pb-say">
          <span className="pb-mark">
            <Image src="/brand/pbtaas/pbtaas-tile.png" alt="" width={40} height={40} priority />
            <b>TeamXpert</b>
          </span>
          <h1>
            Turn Every Department Into a{' '}
            <span>
              Profit Centre
              {/* a hand-drawn underline that writes itself */}
              <svg viewBox="0 0 300 16" preserveAspectRatio="none" aria-hidden="true">
                <path d="M3 11C60 4 130 3 196 6s76 5 101 1" pathLength={1} />
              </svg>
            </span>
          </h1>
        </div>
        <div className="pb-act">
          <p className="pbt-sub">Without burdening your team. See which functions earn and which only spend.</p>
          <div className="btn-row">
            <Button href="#check" variant="lime">
              Check My Department Profit Score
            </Button>
            <Button href="#start" variant="ghost">
              Start free trial
            </Button>
          </div>
          <p className="pb-proof">100+ online and offline handholding sessions</p>
        </div>
        <HeroOrg />
      </div>
    </section>
  );
}
