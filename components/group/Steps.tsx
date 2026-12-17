'use client';

import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';
import { steps, toolIds, toolLogos } from '@/lib/group';
import '@/styles/group-steps.css';

const person = (x: number, y: number, className: string) => (
  <g className={className} transform={`translate(${x} ${y})`}>
    <circle className="disc" r="27" />
    <circle className="fig" cy="-7" r="9" />
    <path className="fig" d="M-16 18c1-10 8-15 16-15s15 5 16 15a27 27 0 0 1-32 0Z" />
  </g>
);

/** One looping scene per step, in the order of `steps`. Each acts out what its step says. */
const scenes: ReactNode[] = [
  // Find your gap: a radar sweeps four problem areas and locks onto one.
  <svg key="gap" viewBox="0 0 220 170">
    <g className="rings">
      <circle cx="110" cy="85" r="26" />
      <circle cx="110" cy="85" r="50" />
      <circle cx="110" cy="85" r="74" />
      <path d="M30 85H190M110 8V162" />
    </g>
    <g className="sweep">
      <path className="sweep-fill" d="M110 85V11A74 74 0 0 1 174 48Z" />
      <path className="sweep-line" d="M110 85L174 48" />
    </g>
    <circle className="blip" cx="74" cy="54" r="6" />
    <circle className="blip" cx="70" cy="119" r="6" />
    <circle className="blip" cx="139" cy="133" r="6" />
    <circle className="ping" cx="153" cy="60" r="11" />
    <circle className="found" cx="153" cy="60" r="10" />
    <path className="found-mark" d="M153 54v7M153 65.5v.5" />
  </svg>,

  // Try it free: the switch turns on and the team's numbers start moving.
  <svg key="try" viewBox="0 0 220 170">
    <rect className="panel" x="25" y="17" width="170" height="136" rx="20" />
    <text className="txt" x="45" y="53">Free trial</text>
    <rect className="track" x="132" y="33" width="44" height="28" rx="14" />
    <rect className="track-on" x="132" y="33" width="44" height="28" rx="14" />
    <circle className="knob" cx="146" cy="47" r="10" />
    <path className="rule" d="M45 78H175" />
    {[34, 46, 41, 58].map((h, i) => (
      <rect key={i} className={`sf-col b${i}`} x={46 + i * 34} y={135 - h} width="24" height={h} rx="7" />
    ))}
  </svg>,

  // Set it up right: the setup list ticks itself off while the gear turns.
  <svg key="setup" viewBox="0 0 220 170">
    <rect className="panel" x="25" y="17" width="170" height="136" rx="20" />
    {['Tool set up', 'Data added', 'Team trained'].map((t, i) => (
      <g key={t} transform={`translate(0 ${i * 40})`}>
        <circle className="box" cx="54" cy="48" r="14" />
        <circle className={`box-on c${i}`} cx="54" cy="48" r="14" />
        <path className={`tick c${i}`} pathLength={1} d="M47.5 48.5l4.500 4.500 9-9.500" />
        <text className="txt sm" x="79" y="53">{t}</text>
      </g>
    ))}
    <g transform="translate(190 24)">
      <circle className="gear-bg" r="23" />
      <g className="gear">
        <circle className="gear-core" r="9" />
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} className="gear-tooth" x="-3" y="-17" width="6" height="9" rx="2.5" transform={`rotate(${i * 45})`} />
        ))}
      </g>
    </g>
  </svg>,

  // Handholding until it sticks: support goes back and forth while the habit ring closes.
  <svg key="hold" viewBox="0 0 220 170">
    <path className="link" d="M62 74C90 30 130 30 158 74" />
    <path className="link" d="M62 94C90 138 130 138 158 94" />
    {person(48, 84, 'who who-a')}
    {person(172, 84, 'who who-b')}
    <circle className="msg m1" r="7" />
    <circle className="msg m2" r="7" />
    <text className="txt xs" x="110" y="31" textAnchor="middle">Online</text>
    <text className="txt xs" x="110" y="151" textAnchor="middle">Offline</text>
    <circle className="habit-track" cx="110" cy="84" r="31" />
    <circle className="habit" cx="110" cy="84" r="31" pathLength={1} transform="rotate(-90 110 84)" />
    <text className="txt on sm" x="110" y="89" textAnchor="middle">Habit</text>
  </svg>,

  // Add the next tool: the four products plug into one system, one after another.
  <svg key="next" viewBox="0 0 220 170">
    {[
      [48, 40],
      [172, 40],
      [48, 130],
      [172, 130],
    ].map(([x, y], i) => (
      <g key={i}>
        <path className="wire" d={`M110 85L${x} ${y}`} />
        <path className={`wire-on w${i}`} pathLength={1} d={`M110 85L${x} ${y}`} />
        <rect className="slot" x={x - 27} y={y - 27} width="54" height="54" rx="15" />
        <image className={`app p${i}`} href={toolLogos[toolIds[i]]} x={x - 26} y={y - 26} width="52" height="52" />
      </g>
    ))}
    <circle className="hub-ping" cx="110" cy="85" r="25" />
    <circle className="hub" cx="110" cy="85" r="25" />
    <path className="plus" d="M110 74v22M99 85h22" />
  </svg>,
];

export default function Steps() {
  const ref = useRef<HTMLOListElement>(null);

  // Loops run only while the section is on screen. Without JS the scenes show their finished frame.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      el.dataset.play = e.isIntersecting ? 'on' : 'off';
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const spotlight = (e: PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <ol className="sg-flow" ref={ref}>
      {steps.map((s, i) => (
        <li key={s.title} onPointerMove={spotlight}>
          <div className="sg-scene" aria-hidden="true">
            {scenes[i]}
          </div>
          <div className="sg-flow-copy">
            <p className="sg-flow-n">Step {i + 1}</p>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
