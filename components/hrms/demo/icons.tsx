const PATHS = {
  home: 'M4 11l8-7 8 7v9H4zM10 20v-6h4v6',
  users: 'M9 11a3.500 3.500 0 100-7 3.500 3.500 0 000 7zM2.500 20c.7-3.500 3.200-5 6.500-5s5.800 1.500 6.500 5M16 4.300a3.500 3.500 0 010 6.400M18 15c2 .6 3.200 2.200 3.500 5',
  calendar: 'M5 5h14v15H5zM5 10h14M9 3v4M15 3v4',
  briefcase: 'M4 8h16v12H4zM9 8V5h6v3M4 13h16',
  wallet: 'M4 7h14a2 2 0 012 2v9a2 2 0 01-2 2H4zM4 7V6a2 2 0 012-2h11M16 13.500h.01',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  x: 'M6 6l12 12M18 6L6 18',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',
  bell: 'M6 16V11a6 6 0 1112 0v5l1.500 2h-15zM10 21h4',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  join: 'M9 11a3.500 3.500 0 100-7 3.500 3.500 0 000 7zM2.500 20c.7-3.500 3.200-5 6.500-5s5.800 1.500 6.500 5M17 8h5M19.500 5.500v5',
  clip: 'M8 4h8v3H8zM6 5.500h-.5A1.500 1.500 0 004 7v12a1.500 1.500 0 001.500 1.500h13A1.500 1.500 0 0020 19V7a1.500 1.500 0 00-1.500-1.500H18M8.500 13l2.500 2.500 4.500-5',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  download: 'M12 4v11M7 11l5 5 5-5M5 20h14',
  play: 'M8 5l11 7-11 7z',
  info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v5M12 8h.01',
  spark: 'M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800zM18 16l.8 2.200L21 19l-2.200.8L18 22l-.8-2.200L15 19l2.200-.8z',
} as const;

export type IconName = keyof typeof PATHS;

/** One stroke style for every icon on the dashboard. */
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg className="ic" viewBox="0 0 24 24" style={{ width: size, height: size }} aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
