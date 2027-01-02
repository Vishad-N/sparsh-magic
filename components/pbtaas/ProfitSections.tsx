import Button from '@/components/Button';
import OwnerCheck from './OwnerCheck';
import ProfitLines from './ProfitLines';
import { JourneyArt, NumberArt } from './ProfitArt';
import './profit.css';
import './client-copy.css';

const results = [
  ['60–80%', 'Reduction in owner dependency'],
  ['15–32%', 'Improvement in output per employee'],
  ['100%', 'Roles linked to clear metrics'],
  ['85%', 'Process alignment across departments'],
];

/* Copy in this file is the client's "PBTAAS Landing Page Copy". */

const fixes = [
  ['A training workshop', 'The team enjoyed the day. On Monday, nothing changed.'],
  ['JDs, KRAs and KPIs', 'They went into a file. Tasks got listed; ownership did not.'],
  ['Monthly review meetings', 'They became explanation sessions instead of correction sessions.'],
  ['Hiring a senior manager', 'Things improved until that one person left.'],
  ['Pushing harder yourself', 'It worked. And now the business can’t move without you.'],
];

/* one line icon per fix, in the same order */
const fixIcons = [
  'M3 4h18v11H3zM12 15v5M8 20h8M8 11V9M12 11V8M16 11V7',
  'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5M9 15.5a3 3 0 1 1 1 2.2M9 19.5v-2h2',
  'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21c0-4 3-6 7-6 1.500 0 2.800.300 3.900.900M16 16h6M19.500 13.500 22 16l-2.500 2.500',
  'M13 2 4 14h7l-1 8 9-12h-7z',
];

const contrast = [
  ['Measured by activity: “we processed 400 invoices”', 'Measured by contribution: “we released ₹8 lakh stuck in receivables”'],
  ['Waits for instructions', 'Knows its benchmark and works towards it'],
  ['Problems reach the owner late', 'Problems are raised early, with a fix'],
  ['Depends on one or two key people', 'Runs on a system that survives a resignation'],
  ['Culture is assumed', 'Culture is measured'],
];

const doubts = [
  ['My team is already overloaded.', 'That’s why TeamXpert lives inside their existing work. No new classes, no extra reports.'],
  ['Support departments can’t contribute to revenue.', 'Every function either earns, saves or protects money. The diagnostic shows each department its exact share.'],
  ['We tried KPIs. They didn’t work.', 'KPIs list tasks. TeamXpert links each function to profit, customer, people and process, then handholds until it sticks.'],
  ['Will I have to sit in every meeting?', 'No. The aim is to take you out of the follow-up loop, not add you to a new one.'],
  ['Is this only for big companies?', 'It’s built for owner-run businesses, where one weak department hurts the most.'],
];

export function ProfitCentre() {
  return (
    <section className="pbt-sec pbt-band">
      <div className="wrap">
        <div className="pc-stop">
        <div className="pc-stop-copy">
        <h2>Stop Running Cost Centres. Build Departments That Pay Their Own Way.</h2>
        <p className="pbt-lead">Look at your salary sheet. Now look at your profit. Can you draw a line from each department to the money it brings in?</p>
        <div className="cc-body">
          <p>Most owners cannot. Not because they don’t know their business, but because nobody ever defined what each function owes the business.</p>
          <p>Sales has a target. Everyone else has a job description.</p>
          <p>
            So accounts closes the books. Dispatch sends the goods. HR fills the seats. Customer service answers calls. Everyone is busy. Everyone is working
            hard. But nobody can tell you what their work added to profit this month.
          </p>
          <p className="cc-strong">Everyone is working but who is making profit?</p>
        </div>
        </div>
        <div className="pc-stop-art">
          <ProfitLines />
        </div>
        </div>

        <OwnerCheck />

        <div className="cc-after">
          <p className="cc-strong">If you ticked three or more, the problem isn’t your people. It’s that your departments were never built to earn.</p>
          <p>You have probably already tried to fix this. Here is why it didn’t stick.</p>
        </div>
      </div>
    </section>
  );
}

export function ProfitProof() {
  return (
    <>
      <section className="pbt-sec">
        <div className="wrap">
          <div className="pc-split">
          <div className="pc-split-copy">
          <h2>When Every Function Owns Its Numbers, Profit Stops Depending on You.</h2>
          <p className="pbt-lead">
            TeamXpert is not a course your team attends. It’s a journey your team walks while doing its regular work. We do the heavy lifting; they do what they
            already do, with a clear number attached.
          </p>
          <div className="btn-row cc-cta">
            <Button href="#check" variant="lime">
              Check My Department Profit Score
            </Button>
          </div>
          </div>
          <div className="pc-split-art">
            <JourneyArt />
          </div>
          </div>
        </div>
      </section>

      <section className="pbt-sec pbt-band">
        <div className="wrap">
          <h2>This Is What Happens When Departments Start Earning.</h2>
          <dl className="cc-tiles">
            {results.map(([number, label]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{number}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}

export function ProfitShift() {
  return (
    <>
      <section className="pbt-sec">
        <div className="wrap">
          <h2>You Didn’t Fail. The Fixes Did.</h2>
          <p className="pbt-lead">Every owner has tried something. Most of it worked for a few weeks, then quietly faded.</p>
          <div className="pc-fixes">
            <dl>
              {fixes.map(([tried, happened], i) => (
                <div key={tried}>
                  <dt>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={fixIcons[i]} />
                    </svg>
                    {tried}
                  </dt>
                  <dd>{happened}</dd>
                </div>
              ))}
            </dl>
            <p className="pc-fixes-ask">So what would it look like if every function was built to earn from day one?</p>
          </div>
        </div>
      </section>

      <section className="pbt-sec pbt-band">
        <div className="wrap">
          <div className="pc-split">
          <div className="pc-split-copy">
          <h2>Meet the Profitable Function.</h2>
          <p className="pbt-lead">
            A profitable function is a department that adds to the company’s profit, not just to its expenses. It knows its number, it owns its number, and it
            hits its number without the owner chasing it. That’s the idea behind TeamXpert: a formula and a guided journey that turns every function in your company
            into a profitable function.
          </p>
          </div>
          <div className="pc-split-art">
            <NumberArt />
          </div>
          </div>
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
          <div className="cc-after">
            <p className="cc-strong">Every function can be measured on exactly four contributions. Most companies measure only one.</p>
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
        <h2>You Probably Have Doubts. Good. Here Are the Answers.</h2>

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
          <div className="cc-final">
            <h3>Every Department Contributing Profit. Every Person Owning Results. Every Single Month.</h3>
            <p>Start with one honest picture of your business. In the TeamXpert diagnostic, you’ll see:</p>
            <ul>
              <li>Which departments are earning and which are only spending</li>
              <li>Where profit is leaking between functions</li>
              <li>The one function to fix first for the fastest result</li>
            </ul>
          </div>
          <Button href="#check" variant="lime">
            Check my problem and available solution
          </Button>
        </div>
      </div>
    </section>
  );
}
