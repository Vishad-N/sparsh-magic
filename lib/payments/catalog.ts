/**
 * What can be bought. The server reads the amount from here, never from the
 * browser. Prices are in paise (₹999.00 = 99900). `null` means "not on sale
 * yet": the page keeps its enquiry button.
 */

export const PRODUCTS = ['pbtaas', 'virtual-chro', 'hiring-intelligence', 'hrms'] as const;
export type ProductId = (typeof PRODUCTS)[number];

export const PAID_PLANS = ['basic', 'pro', 'advanced'] as const;
export type PaidPlanId = (typeof PAID_PLANS)[number];

export const productNames: Record<ProductId, string> = {
  pbtaas: 'PBTaaS',
  'virtual-chro': 'Virtual CHRO',
  'hiring-intelligence': 'Hiring Intelligence',
  hrms: 'HRMS',
};

type Prices = Record<PaidPlanId, number | null>;

const unpriced = (): Prices => ({ basic: null, pro: null, advanced: null });

export const prices: Record<ProductId, Prices> = {
  pbtaas: unpriced(),
  'virtual-chro': unpriced(),
  'hiring-intelligence': unpriced(),
  hrms: unpriced(),
};

export const CURRENCY = 'INR';

export const isProduct = (v: unknown): v is ProductId => PRODUCTS.includes(v as ProductId);
export const isPaidPlan = (v: unknown): v is PaidPlanId => PAID_PLANS.includes(v as PaidPlanId);

export const formatPrice = (paise: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: CURRENCY, maximumFractionDigits: paise % 100 ? 2 : 0 }).format(paise / 100);
