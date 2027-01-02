/** Drawn for these screens: 24px grid, one line weight, coloured by the text around them. */
import type { ReactNode } from 'react';

const Svg = ({ children, size = 20 }: { children: ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

export const ClickIcon = ({ size }: { size?: number }) => (
  <Svg size={size}>
    <path d="M10 10l9.5 3.6-4.2 1.5-1.6 4.4z" />
    <path d="M10 3.5v2M3.5 10h2M5.4 5.4l1.4 1.4M14.6 5.4l-1.4 1.4M5.4 14.6l1.4-1.4" />
  </Svg>
);
export const ScrollIcon = ({ size }: { size?: number }) => (
  <Svg size={size}>
    <rect x="6.5" y="3" width="11" height="18" rx="5.5" />
    <path d="M12 7v5M9.8 15.2L12 17.4l2.2-2.2" />
  </Svg>
);
export const AttentionIcon = ({ size }: { size?: number }) => (
  <Svg size={size}>
    <path d="M2.8 12S6 5.8 12 5.8 21.2 12 21.2 12 18 18.2 12 18.2 2.8 12 2.8 12z" />
    <circle cx="12" cy="12" r="2.8" />
  </Svg>
);
export const DesktopIcon = ({ size }: { size?: number }) => (
  <Svg size={size}>
    <rect x="3" y="4.5" width="18" height="12" rx="2" />
    <path d="M9 20h6M12 16.5V20" />
  </Svg>
);
export const TabletIcon = ({ size }: { size?: number }) => (
  <Svg size={size}>
    <rect x="5" y="3" width="14" height="18" rx="2.5" />
    <path d="M11 17.8h2" />
  </Svg>
);
export const PhoneIcon = ({ size }: { size?: number }) => (
  <Svg size={size}>
    <rect x="7" y="2.8" width="10" height="18.4" rx="2.8" />
    <path d="M11 17.8h2" />
  </Svg>
);
export const UploadIcon = ({ size }: { size?: number }) => (
  <Svg size={size}>
    <path d="M12 15V4.5M8 8.2l4-3.9 4 3.9" />
    <path d="M4.5 14.5v3a2.5 2.5 0 002.5 2.5h10a2.5 2.5 0 002.5-2.5v-3" />
  </Svg>
);

/** A page with its warm spots: the picture on the heading band. */
export function HeatArt() {
  return (
    <svg className="hm-art" viewBox="0 0 320 220" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="hm-art-hot">
          <stop offset="0" stopColor="var(--heat-5)" />
          <stop offset=".45" stopColor="var(--heat-4)" stopOpacity=".75" />
          <stop offset="1" stopColor="var(--heat-3)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hm-art-warm">
          <stop offset="0" stopColor="var(--heat-3)" />
          <stop offset=".5" stopColor="var(--heat-2)" stopOpacity=".6" />
          <stop offset="1" stopColor="var(--heat-1)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="44" y="10" width="232" height="200" rx="16" className="hm-art-page" />
      <g className="hm-art-lines">
        <rect x="64" y="30" width="56" height="7" rx="3.5" />
        <rect x="210" y="30" width="46" height="7" rx="3.5" />
        <rect x="64" y="62" width="128" height="14" rx="7" />
        <rect x="64" y="84" width="96" height="14" rx="7" />
        <rect x="64" y="110" width="76" height="22" rx="11" />
        <rect x="64" y="152" width="58" height="42" rx="9" />
        <rect x="131" y="152" width="58" height="42" rx="9" />
        <rect x="198" y="152" width="58" height="42" rx="9" />
      </g>
      <circle className="hm-art-spot" cx="102" cy="121" r="46" fill="url(#hm-art-hot)" />
      <circle className="hm-art-spot" cx="160" cy="172" r="34" fill="url(#hm-art-warm)" />
      <circle className="hm-art-spot" cx="233" cy="34" r="26" fill="url(#hm-art-warm)" />
      <path className="hm-art-cursor" d="M104 122l26 10-11.5 4.200L114 149z" />
    </svg>
  );
}
