/** The industries a lead can be filed under. The options in scripts/crm-setup.mjs must match. */
import { industries } from './data';

export const INDUSTRIES: readonly string[] = [...industries.map((i) => i.title), 'Education', 'Hospitality', 'Other'];

/** The title if it is one of ours, else ''. */
export const asIndustry = (v: unknown): string => (typeof v === 'string' && INDUSTRIES.includes(v) ? v : '');

/** The CRM's value for a title. */
export const industryCode = (title: string): string => asIndustry(title).toUpperCase() || 'NOT_SPECIFIED';
