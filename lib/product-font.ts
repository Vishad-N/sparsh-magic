import { Space_Grotesk } from 'next/font/google';

/**
 * Heading face of the product pages (--font-play in styles/pbtaas.css).
 * 'optional': a font that arrives late is not swapped in, so headings never re-wrap and push the buttons down.
 */
export const productFont = Space_Grotesk({ subsets: ['latin'], variable: '--font-play', display: 'optional' });
