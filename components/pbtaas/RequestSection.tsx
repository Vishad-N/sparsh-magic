import Image from 'next/image';
import Link from 'next/link';
import type { Plan } from '@/lib/pbtaas';
import PbtForm from './PbtForm';
import './request.css';

const STEPS = [
  ['You send the request', 'M4 12l16-8-6 16-3-6z'],
  ['Our team contacts you', 'M6 4h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c-9 2-18-7-16-16z'],
  ['We set up the trial with you', 'M5 12.5l4.500 4.500L19 7'],
];

/** Closing trial request: what happens next, beside the form. */
export default function RequestSection({ product, plans, feedbackHref, logo }: { product: string; plans: Plan[]; feedbackHref: string; logo?: string }) {
  return (
    <section className="pbt-sec pbt-deep rq" id="start">
      <div className="wrap pbt-form-grid">
        <div>
          {logo && <Image className="rq-mark" src={logo} alt="" width={60} height={60} />}
          <h2>Request your free trial</h2>
          <p className="pbt-lead">Leave your details and our team will set it up with you.</p>
          <ol className="rq-next" aria-label="What happens next">
            {STEPS.map(([step, d]) => (
              <li key={step}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={d} />
                </svg>
                {step}
              </li>
            ))}
          </ol>
          <p className="pbt-lead rq-back">
            Finished your trial? <Link href={feedbackHref}>Share your feedback</Link>
          </p>
        </div>
        <PbtForm kind="trial" product={product} plans={plans} />
      </div>
    </section>
  );
}
