/**
 * Meta Pixel ids, one for the home page and one for each solution. They are public numbers.
 * Paste the id from Meta Events Manager between the quotes; an empty one loads nothing there.
 * A solution's id also covers the pages under it (its feedback page).
 */
export const PIXELS: Record<string, string> = {
  '/': '',
  '/solutions/pbtaas': '',
  '/solutions/virtual-chro': '',
  '/solutions/hrms': '',
  '/solutions/hiring-intelligence': '',
};

export const pixelFor = (path: string): string =>
  Object.entries(PIXELS).find(([page]) => path === page || (page !== '/' && path.startsWith(`${page}/`)))?.[1] ?? '';

export const anyPixel = Object.values(PIXELS).some(Boolean);
