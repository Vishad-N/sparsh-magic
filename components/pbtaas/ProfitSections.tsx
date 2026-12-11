import Button from '@/components/Button';
import OwnerCheck from './OwnerCheck';
import './profit.css';

/* Copy in this file is the client's "PBTAAS Landing Page Copy". */

const fixes = [
  ['A training workshop', 'The team enjoyed the day. On Monday, nothing changed.'],
  ['JDs, KRAs and KPIs', 'They went into a file. Tasks got listed; ownership did not.'],
  ['Monthly review meetings', 'They became explanation sessions instead of correction sessions.'],
  ['Hiring a senior manager', 'Things improved until that one person left.'],
  ['Pushing harder yourself', 'It worked. And now the business can’t move without you.'],
];

const contrast = [
  ['Measured by activity: “we processed 400 invoices”', 'Measured by contribution: “we released ₹8 lakh stuck in receivables”'],
  ['Waits for instructions', 'Knows its benchmark and works towards it'],
  ['Problems reach the owner late', 'Problems are raised early, with a fix'],
  ['Depends on one or two key people', 'Runs on a system that survives a resignation'],
  ['Culture is assumed', 'Culture is measured'],
];

const doubts = [
  ['My team is already overloaded.', 'That’s why PBTaaS lives inside their existing work. No new classes, no extra reports.'],
  ['Support departments can’t contribute to revenue.', 'Every function either earns, saves or protects money. The diagnostic shows each department its exact share.'],
  ['We tried KPIs. They didn’t work.', 'KPIs list tasks. PBTaaS links each function to profit, customer, people and process, then handholds until it sticks.'],
  ['Will I have to sit in every meeting?', 'No. The aim is to take you out of the follow-up loop, not add you to a new one.'],
  ['Is this only for big companies?', 'It’s built for owner-run businesses, where one weak department hurts the most.'],
];

export function ProfitCentre() {
  return (
    <section className="pbt-sec pbt-band">
      <div className="wrap">
        <h2>Turn every department into a profit centre without burdening your team</h2>
        <p className="pbt-lead">
          PBTaaS builds revenue contribution, customer satisfaction, team engagement and process discipline into each function’s daily work.
        </p>

        <OwnerCheck />

        <p className="pc-proof">
          Implemented across Manufacturing, Retail, Distribution, Services, Education, Healthcare and Hospitality, with 100+ online and offline handholding
          sessions.
        </p>
      </div>
    </section>
  );
}

export function ProfitShift() {
  return (
    <>
      <section className="pbt-sec">
        <div className="wrap">
          <h2>You didn’t fail. The fixes did.</h2>
          <p className="pbt-lead">Every owner has tried something. Most of it worked for a few weeks, then quietly faded.</p>
          <dl className="pc-fixes">
            {fixes.map(([tried, happened]) => (
              <div key={tried}>
                <dt>{tried}</dt>
                <dd>{happened}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="pbt-sec pbt-band">
        <div className="wrap">
          <h2>Meet the profitable function</h2>
          <p className="pbt-lead">
            A department that adds to the company’s profit, not just to its expenses. It knows its number, owns it, and hits it without you chasing.
          </p>
          <div className="pc-vs">
            <div className="pc-col">
              <h3>A cost-centre department</h3>
              <ul>
                {contrast.map(([cost]) => (
                  <li key={cost}>{cost}</li>
                ))}
              </ul>
            </div>
            <div className="pc-col pc-col-good">
              <h3>A profitable function</h3>
              <ul>
                {contrast.map(([, profit]) => (
                  <li key={profit}>{profit}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/** Doubts and the closing call side by side, so both fit on one screen. */
export function Doubts() {
  return (
    <section className="pbt-sec pc-faq">
      <div className="wrap pc-faq-grid">
        <h2>You probably have doubts. Good.</h2>

        <div className="pc-doubts">
          {doubts.map(([q, a], i) => (
            // a shared name makes the browser keep only one answer open
            <details key={q} {...{ name: 'doubts' }} open={i === 0}>
              <summary>
                {q}
                <i aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>

        <div className="pc-final">
          <h3>Every department contributing profit. Every person owning results. Every single month.</h3>
          <Button href="#check" variant="lime">
            Check my problem and available solution
          </Button>
        </div>
      </div>
    </section>
  );
}
