import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';
import { pillars, type PillarKey } from '@/lib/data';
import './stages.css';

/* Four steps from "the owner does it all" to "the business runs itself".
   Radios and CSS only: it works by touch, by arrow keys and with scripting off. */

const vars = (v: Record<string, string | number>) => v as CSSProperties;

type Stage = {
  name: string;
  line: string;
  quote: string;
  signs: string[];
  day: [string, string][];
  /** pillars to put in at this step */
  work: PillarKey[];
  climb: string;
  gain: string[];
};

const STAGES: Stage[] = [
  {
    name: 'Owner busy in regular affairs',
    line: 'Everything runs through you',
    quote: 'If I don’t push it, it doesn’t move.',
    signs: ['Work happens only when you push it', 'You explain the same job twice', 'Problems land on your desk by default'],
    day: [
      ['09:12', 'Dispatch for Sharma order gone?'],
      ['16:02', 'Reminder again: stock count by 5'],
      ['18:55', 'Who is handling the complaint??'],
    ],
    work: ['clarity', 'ownership'],
    climb: 'To reach step 2',
    gain: ['You stop explaining the same job twice.', 'Problems stop landing on your desk by default.'],
  },
  {
    name: 'Growing but not consistently',
    line: 'Good months, then slips',
    quote: 'We grow, but only while I keep following up.',
    signs: ['Work gets done, with follow-ups', 'A process runs most days, not every day', 'Results dip when you look away'],
    day: [
      ['10:47', 'Sir, checking'],
      ['11:30', 'Please share today’s sales update'],
      ['17:40', 'Huddle skipped, will do tomorrow'],
    ],
    work: ['rhythm', 'metrics', 'solving'],
    climb: 'To reach step 3',
    gain: ['Meetings happen whether or not you show up.', 'One page tells you where the business stands.', 'You make decisions, not diagnoses.'],
  },
  {
    name: 'Structured and scalable business',
    line: 'Owners, rhythm, numbers',
    quote: 'Every result has a name against it.',
    signs: ['One named owner delivers each result', 'The team runs its own review', 'Numbers are visible to everyone'],
    day: [
      ['09:30', 'Huddle done, run by Priya'],
      ['10:00', 'One-page monitor updated'],
      ['14:20', 'Complaint closed by its owner'],
    ],
    work: ['growth', 'rewards'],
    climb: 'To reach step 4',
    gain: ['Leaders grow from inside instead of being hired at a premium.', 'Your salary bill starts paying for results.'],
  },
  {
    name: 'Freedom Business',
    line: 'Runs without your push',
    quote: 'I review one page. The team runs the rest.',
    signs: ['Owners improve results without being asked', 'Owners coach the next person up', 'You review one page instead of chasing people'],
    day: [
      ['09:10', 'Dispatch: Sharma order out'],
      ['12:00', 'Priya is coaching the new lead'],
      ['17:00', 'Stock count posted'],
    ],
    work: ['clarity', 'ownership', 'rhythm', 'metrics', 'solving', 'growth', 'rewards'],
    climb: 'To stay here, keep all seven running',
    gain: ['Self-driven teams', 'Founder freedom', 'Measurable accountability'],
  },
];

const PILLAR_ICON: Record<PillarKey, string> = {
  clarity: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10-3a3 3 0 100 6 3 3 0 000-6z',
  ownership: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-4 4-6 8-6s7 2 8 6',
  rhythm: 'M20 11a8 8 0 00-14-4L4 9m0-5v5h5M4 13a8 8 0 0014 4l2-2m0 5v-5h-5',
  metrics: 'M4 20V11M10 20V4M16 20v-6M22 20H2',
  solving: 'M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.8.7 1 1.5 1 2.5h6c0-1 .2-1.8 1-2.5A6 6 0 0012 3z',
  growth: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  rewards: 'M8 4h8v6a4 4 0 01-8 0zM8 6H4c0 3 2 4 4 4m8-4h4c0 3-2 4-4 4m-4 0v5m-4 5h8l-1-3H9z',
};

/* ---------- drawings ---------- */

const Person = ({ x = 0, y = 0, s = 1, className }: { x?: number; y?: number; s?: number; className?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} className={className}>
    <circle cy="-8" r="7" />
    <path d="M-12 15c0-9 5-13 12-13s12 4 12 13z" />
  </g>
);

/* a dove in flight: raised wing with feather tips, fanned tail, sprig in its beak */
const Bird = () => (
  <>
    <path d="M22 27C13 23 8 14 9 3c3 3 6 5 9 6 0 3 1 5 4 6 1 0 3 0 4 1 0 3 2 5 3 6 1 2 1 4 0 6z" />
    <path d="M1 29l12 1c4-1 8-2 11-4 3-1 5-4 7-7 1-3 3-5 6-5s5 2 5 4l5 2-5 2c-1 10-8 17-18 17-4 0-8-1-11-3L3 42l4-7z" />
    <path className="sprig" d="M42 19c1 4 0 7-3 10m3-5l4 2m-6 1l-4 1" />
  </>
);

/* the four medallions */
const ICONS: ReactNode[] = [
  <g key="a">
    <Person x={20} y={24} s={1.05} />
    <circle className="cut" cx="35" cy="32" r="11" />
    <path className="on-cut" d="M35 26v6l4 3" />
  </g>,
  <g key="b">
    <path className="stroke" d="M6 6v34h36" />
    <path className="stroke" d="M12 31l8-10 7 6 13-15M31 12h9v9" />
  </g>,
  <g key="c">
    <path className="stroke" d="M24 16v9M10 33v-8h28v8M24 25v8" />
    <rect x="18" y="5" width="12" height="12" rx="3" />
    <rect x="4" y="31" width="12" height="12" rx="3" />
    <rect x="18" y="31" width="12" height="12" rx="3" />
    <rect x="32" y="31" width="12" height="12" rx="3" />
  </g>,
  <g key="d" transform="translate(2 4)">
    <Bird />
  </g>,
];

/* the picture at the foot of each step, in full colour */
const ART: ReactNode[] = [
  // the owner, with everything pointing at one desk
  <g key="a">
    <path className="ln dash" d="M100 66L40 30M100 66L160 26M100 66L34 86M100 66L168 80" />
    {[
      [40, 30],
      [160, 26],
      [34, 86],
      [168, 80],
    ].map(([x, y]) => (
      <g key={x}>
        <rect className="box" x={x - 22} y={y - 13} width="44" height="26" rx="8" />
        <path className="rule" d={`M${x - 12} ${y - 3}h24M${x - 12} ${y + 5}h14`} />
        <circle className="hot" cx={x + 20} cy={y - 11} r="6" />
      </g>
    ))}
    <circle className="box" cx="100" cy="66" r="31" />
    <Person x={100} y={66} s={1.3} className="man" />
  </g>,
  // months that climb and slip
  <g key="b">
    <path className="ln soft" d="M12 122h176" />
    {[40, 62, 48, 84, 64, 106].map((h, n) => (
      <rect key={n} className="box" x={18 + n * 29} y={122 - h} width="19" height={h} rx="5" />
    ))}
    <path className="trend" d="M20 74L57 46l29 16 29-38 29 20 36-36" />
    <path className="trend" d="M180 8h-14m14 0v14" />
    <circle className="hot" cx="86" cy="62" r="6" />
    <circle className="hot" cx="144" cy="44" r="6" />
  </g>,
  // every box has an owner, and a number of their own
  <g key="c">
    <path className="ln" d="M100 34v20M40 70V54h120v16M100 54v16M40 106v12M100 106v12M160 106v12" />
    <rect className="box" x="76" y="4" width="48" height="34" rx="9" />
    <Person x={100} y={20} s={0.7} className="man" />
    {[40, 100, 160].map((x) => (
      <g key={x}>
        <rect className="box" x={x - 25} y="70" width="50" height="36" rx="9" />
        <Person x={x} y={88} s={0.7} className="man" />
        <circle className="good" cx={x + 22} cy="72" r="8" />
        <path className="tick" d={`M${x + 18} 72l3 3 5-6`} />
        <rect className="box" x={x - 20} y="118" width="40" height="28" rx="8" />
        <path className="rule" d={`M${x - 9} 139v-7M${x} 139v-15M${x + 9} 139v-11`} />
      </g>
    ))}
  </g>,
  // the business flies while the team carries it
  <g key="d">
    <circle className="sun" cx="132" cy="68" r="62" />
    <path className="ln soft" d="M4 166C66 164 108 140 138 118s40-48 58-52M14 38q8-9 16 0q8-9 16 0M50 72q6-7 12 0q6-7 12 0" />
    <g transform="translate(78 18) scale(2.4)" className="dove">
      <Bird />
    </g>
    {[26, 72, 118].map((x, n) => (
      <g key={x}>
        <circle className="box" cx={x} cy={150 - n * 13} r="18" />
        <Person x={x} y={151 - n * 13} s={0.68} className="man" />
        <circle className="good" cx={x + 14} cy={138 - n * 13} r="7" />
      </g>
    ))}
  </g>,
];

/** The large scene in the detail panel, one per step. */
function Scene({ i }: { i: number }) {
  const label = [
    'The owner in the middle, with every task and message pointing back to them',
    'A growth line that climbs, drops and climbs again',
    'An organisation chart where each box has its own owner',
    'The team running its own loop while the owner steps out into open sky',
  ][i];
  return (
    <svg className="yb-scene" viewBox="0 0 320 220" role="img" aria-label={label}>
      {i === 0 && (
        <>
          {[
            [52, 46],
            [262, 40],
            [40, 150],
            [280, 140],
            [160, 28],
            [92, 194],
            [232, 192],
          ].map(([x, y], n) => (
            <g key={n} style={vars({ '--n': n })}>
              <path className="yb-draw dash" d={`M${x} ${y}L160 118`} />
              <g className="yb-pop">
                <rect className="card" x={x - 27} y={y - 16} width="54" height="32" rx="10" />
                <path className="ink" d={`M${x - 15} ${y - 4}h30M${x - 15} ${y + 5}h18`} />
                <circle className="alert" cx={x + 25} cy={y - 14} r="7" />
              </g>
            </g>
          ))}
          <circle className="card" cx="160" cy="118" r="44" />
          <Person x={160} y={120} s={1.9} className="solid" />
          <g className="yb-clock">
            <circle className="accent" cx="196" cy="150" r="17" />
            <path className="on-accent hand" d="M196 150v-10" />
            <path className="on-accent" d="M196 150l7 4" />
          </g>
        </>
      )}
      {i === 1 && (
        <>
          <path className="ink faint" d="M28 24v164h268M28 70h268M28 116h268M28 162h268" />
          {[40, 66, 50, 92, 62, 116].map((h, n) => (
            <rect key={n} className="yb-bar card" style={vars({ '--n': n })} x={46 + n * 41} y={188 - h} width="24" height={h} rx="5" />
          ))}
          <path className="yb-draw line" pathLength={1} d="M44 158L96 108l36 34 52-72 38 40 62-78" />
          <path className="ink" d="M262 32h22v22" />
          {[
            [132, 142],
            [222, 110],
          ].map(([x, y], n) => (
            <g key={n} className="yb-pop" style={vars({ '--n': n + 7 })}>
              <circle className="accent" cx={x} cy={y} r="11" />
              <path className="on-accent" d={`M${x} ${y - 5}v10m-4-4l4 4 4-4`} />
            </g>
          ))}
        </>
      )}
      {i === 2 && (
        <>
          <path className="yb-draw ink" pathLength={1} d="M160 58v30M64 124V88h192v36M160 88v36M64 164v14M160 164v14M256 164v14" />
          <g className="yb-pop">
            <rect className="card" x="126" y="14" width="68" height="46" rx="12" />
            <Person x={160} y={38} className="solid" />
          </g>
          {[64, 160, 256].map((x, n) => (
            <g key={x} className="yb-pop" style={vars({ '--n': n + 2 })}>
              <rect className="card" x={x - 40} y="118" width="80" height="48" rx="12" />
              <Person x={x - 16} y={141} s={0.8} className="solid" />
              <path className="ink" d={`M${x + 4} 136h24M${x + 4} 148h16`} />
              <circle className="good" cx={x + 36} cy="120" r="10" />
              <path className="on-good" d={`M${x + 31} 120l4 4 6-7`} />
              <rect className="card" x={x - 26} y="178" width="52" height="26" rx="9" />
              <path className="ink" d={`M${x - 14} 196v-6M${x - 2} 196v-11M${x + 10} 196v-8`} />
            </g>
          ))}
        </>
      )}
      {i === 3 && (
        <>
          <circle className="yb-sun" cx="244" cy="66" r="44" />
          <path className="yb-draw ink faint" pathLength={1} d="M0 170q80-34 160-8t160-20" />
          <circle className="yb-draw ink dash-loop" pathLength={1} cx="92" cy="128" r="56" />
          {[
            [92, 72],
            [148, 128],
            [92, 184],
            [36, 128],
          ].map(([x, y], n) => (
            <g key={n} className="yb-pop" style={vars({ '--n': n + 1 })}>
              <circle className="card" cx={x} cy={y} r="21" />
              <Person x={x} y={y + 1} s={0.8} className="solid" />
              <circle className="good" cx={x + 16} cy={y - 14} r="8" />
              <path className="on-good" d={`M${x + 12} ${y - 14}l3 3 5-6`} />
            </g>
          ))}
          <g className="yb-fly">
            <g transform="translate(208 34) scale(1.7)" className="solid">
              <Bird />
            </g>
          </g>
          <Person x={244} y={172} s={1.3} className="solid" />
          <path className="ink" d="M216 198h58" />
        </>
      )}
    </svg>
  );
}

export default function Stages() {
  return (
    <fieldset className="yb rv">
      <legend>Choose where your business is today</legend>
      <div className="yb-grid">
        {STAGES.map((s, i) => (
          <div className="yb-item" key={s.name}>
            <input type="radio" name="yb-stage" id={`yb-${i}`} defaultChecked={i === 0} aria-controls={`yb-p${i}`} />
            <label className={`yb-step s${i}`} htmlFor={`yb-${i}`} style={vars({ '--n': i, '--c': i % 2, '--r': i < 2 ? 1 : 2 })}>
              <span className="yb-medal">
                <svg viewBox="0 0 48 48" aria-hidden="true">
                  {ICONS[i]}
                </svg>
              </span>
              <span className="yb-label">
                <small>Step {i + 1}</small>
                <b>{s.name}</b>
                <i>{s.line}</i>
              </span>
              <svg className="yb-mini" viewBox={`0 0 200 ${[112, 130, 150, 170][i]}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
                {ART[i]}
              </svg>
              <span className="yb-here" aria-hidden="true">
                You are here
              </span>
            </label>

            <div className={`yb-panel s${i}`} id={`yb-p${i}`}>
              <div className="yb-art">
                <Scene i={i} />
                <ul className="yb-day" aria-label="Messages on a day at this step">
                  {s.day.map(([time, text], n) => (
                    <li key={time} style={vars({ '--n': n })}>
                      <time>{time}</time>
                      {text}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="yb-story">
                <p className="yb-count">Step {i + 1} of 4</p>
                <h3>{s.name}</h3>
                <p className="yb-quote">“{s.quote}”</p>
                <h4>Signs you are here</h4>
                <ul className="yb-signs">
                  {s.signs.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <h4>{i < 3 ? 'What changes at the next step' : 'What you have'}</h4>
                <ul className="yb-gain">
                  {s.gain.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>

              <div className="yb-climb">
                <h4>{s.climb}</h4>
                <ul className="yb-pillars">
                  {pillars.map((p) => {
                    const on = s.work.includes(p.key);
                    return (
                      <li key={p.key} data-on={on}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d={PILLAR_ICON[p.key]} />
                        </svg>
                        <span>{p.name}</span>
                      </li>
                    );
                  })}
                </ul>
                {/* below the top step: what to do first; on it: the standard each pillar holds */}
                <ul className={i < 3 ? 'yb-fixes' : 'yb-fixes standards'}>
                  {pillars
                    .filter((p) => s.work.includes(p.key))
                    .map((p) => (
                      <li key={p.key}>
                        <b>{p.name}</b>
                        {i < 3 ? p.fixHint : p.promise}
                      </li>
                    ))}
                </ul>
                <Link className="yb-go" href="#quiz">
                  {i < 3 ? 'Find my next step' : 'See what is holding me back'}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
