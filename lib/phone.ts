/** Code, short name, country, fewest and most digits after the code. India first: it is the default. */
export const COUNTRY_CODES = [
  ['+91', 'IN', 'India', 10, 10], ['+1', 'US', 'USA or Canada', 10, 10], ['+44', 'GB', 'United Kingdom', 9, 10],
  ['+971', 'AE', 'United Arab Emirates', 9, 9], ['+966', 'SA', 'Saudi Arabia', 9, 9], ['+974', 'QA', 'Qatar', 8, 8],
  ['+968', 'OM', 'Oman', 8, 8], ['+965', 'KW', 'Kuwait', 8, 8], ['+973', 'BH', 'Bahrain', 8, 8], ['+65', 'SG', 'Singapore', 8, 8],
  ['+60', 'MY', 'Malaysia', 9, 10], ['+61', 'AU', 'Australia', 9, 9], ['+977', 'NP', 'Nepal', 10, 10], ['+880', 'BD', 'Bangladesh', 10, 10],
  ['+94', 'LK', 'Sri Lanka', 9, 9], ['+49', 'DE', 'Germany', 10, 11], ['+33', 'FR', 'France', 9, 9], ['+27', 'ZA', 'South Africa', 9, 9],
] as const;

export function phoneLengths(code: string): { min: number; max: number; words: string } {
  const [, , , min, max] = COUNTRY_CODES.find(([dial]) => dial === code) ?? COUNTRY_CODES[0];
  return { min, max, words: min === max ? `${min}` : `${min} or ${max}` };
}

/** A listed country code and as many digits as that country uses; with no code, an Indian number. Forms and server. */
export function isPhone(value: string): boolean {
  const [, code = '+91', rest] = /^(?:(\+\d{1,3})[\s-]+)?(\d[\d\s-]*)$/.exec(value.trim()) ?? [];
  if (!rest || !COUNTRY_CODES.some(([dial]) => dial === code)) return false;
  const count = rest.replace(/\D/g, '').length;
  const { min, max } = phoneLengths(code);
  return count >= min && count <= max;
}

/** The error to show under a phone field. */
export function phoneError(value: string): string {
  const code = /^\+\d+/.exec(value)?.[0];
  return code ? `Phone number must be ${phoneLengths(code).words} digits.` : 'Enter your phone number.';
}

/** What was typed or pasted, as the number without its country code or leading zero. */
export function nationalDigits(typed: string, code: string): string {
  const { min, max } = phoneLengths(code);
  const cc = code.slice(1);
  let d = typed.replace(/\D/g, '');
  // only a whole number with its code is cut, never one digit typed too many
  const pastedWithCode = typed.trim().startsWith('+') || (d.length > max && d.length >= min + cc.length && d.length <= max + cc.length);
  if (pastedWithCode && d.startsWith(cc)) d = d.slice(cc.length);
  return d.replace(/^0+/, '').slice(0, max);
}
