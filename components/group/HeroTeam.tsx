export type GlyphName = 'search' | 'shield' | 'bars' | 'network';

/** The four tool glyphs, drawn on a 24-unit grid. Used by the home page tool panels. */
export function Glyph({ name, size = 24, x, y }: { name: GlyphName; size?: number; x?: number; y?: number }) {
  return (
    <svg
      x={x}
      y={y}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === 'search' && (
        <>
          <circle cx="10.5" cy="10.5" r="6" />
          <path d="m15 15 5.5 5.5M8 10a2.6 2.6 0 0 1 2.5-2.5" />
        </>
      )}
      {name === 'shield' && (
        <>
          <path d="M12 3 4.5 6v5.2c0 4.6 3.1 8 7.5 9.8 4.400-1.800 7.5-5.2 7.5-9.8V6z" />
          <path d="m8.8 12 2.3 2.3 4.2-4.5" />
        </>
      )}
      {name === 'bars' && (
        <>
          <path d="M3.5 20.5h17M6.5 20.5v-5M12 20.5v-8.5M17.5 20.5V9" />
          <path d="m5.5 9 5-4.5 2.5 2 5-4M14.5 2.5H18V6" />
        </>
      )}
      {name === 'network' && (
        <>
          <rect x="9" y="3" width="6" height="5" rx="1.5" />
          <rect x="2.5" y="16" width="6" height="5" rx="1.5" />
          <rect x="15.5" y="16" width="6" height="5" rx="1.5" />
          <path d="M12 8v4M5.5 16v-4h13v4" />
        </>
      )}
    </svg>
  );
}
