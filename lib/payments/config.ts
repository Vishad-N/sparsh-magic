/**
 * Which Razorpay account each product uses.
 *
 * Default account:   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET
 * Per-product one:   RAZORPAY_<PRODUCT>_KEY_ID, ..._KEY_SECRET, ..._WEBHOOK_SECRET
 *                    (<PRODUCT> = PBTAAS, VIRTUAL_CHRO, HIRING_INTELLIGENCE, HRMS)
 *
 * A product without its own keys uses the default, so "all share", "three share
 * and one differs" and "all four differ" are only a matter of env variables.
 */
import { PRODUCTS, type ProductId } from './catalog';

export type Env = Record<string, string | undefined>;

export type Account = { id: string; keyId: string; keySecret: string; webhookSecret: string };

const FIELDS = ['KEY_ID', 'KEY_SECRET', 'WEBHOOK_SECRET'] as const;

const read = (env: Env, prefix: string) => FIELDS.map((f) => env[`${prefix}_${f}`]?.trim() ?? '');

/** null when payments are not configured for this product. */
export function accountFor(product: ProductId, env: Env): Account | null {
  const own = `RAZORPAY_${product.toUpperCase().replace(/-/g, '_')}`;
  const values = read(env, own);
  // A half-filled override must never fall back and take money into the wrong account.
  const useOwn = values.some(Boolean);
  const [keyId, keySecret, webhookSecret] = useOwn ? values : read(env, 'RAZORPAY');
  if (!keyId || !keySecret || !webhookSecret) return null;
  return { id: useOwn ? product : 'default', keyId, keySecret, webhookSecret };
}

/** Every distinct configured account. */
export function allAccounts(env: Env): Account[] {
  const found = new Map<string, Account>();
  for (const p of PRODUCTS) {
    const a = accountFor(p, env);
    if (a) found.set(a.id, a);
  }
  return [...found.values()];
}
