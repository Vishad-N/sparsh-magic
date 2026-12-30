/** Checkout, confirmation and webhook logic, independent of Next.js. */
import { isPhone } from '../phone';
import { CURRENCY, isPaidPlan, isProduct, prices, productNames } from './catalog';
import { accountFor, allAccounts, type Env } from './config';
import { createOrder, fetchPayment, validCheckoutSignature, validWebhookSignature, type RazorpayPayment } from './razorpay';
import { claimNotification, findOrder, insertOrder, markAuthorized, markFailed, markPaid, markRefunded, releaseNotification, type Db, type Order } from './store';

export type Deps = { db: Db; env: Env; fetcher: typeof fetch; priceList?: typeof prices };
export type Result = { status: number; body: Record<string, unknown> };

const fail = (status: number, error: string): Result => ({ status, body: { ok: false, error } });
const str = (v: unknown, max = 120) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function startCheckout(input: Record<string, unknown>, { db, env, fetcher, priceList = prices }: Deps): Promise<Result> {
  const { product, plan } = input;
  if (!isProduct(product) || !isPaidPlan(plan)) return fail(400, 'Unknown product or plan.');

  const name = str(input.name, 100);
  const email = str(input.email);
  const phone = str(input.phone, 20);
  const business = str(input.business);
  // both already checked by the order route
  const industry = str(input.industry);
  const utm = (input.utm ?? {}) as Record<string, string>;
  if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email) || !isPhone(phone)) {
    return fail(422, 'Check your name, email and phone number.');
  }

  const amount = priceList[product][plan];
  const account = accountFor(product, env);
  if (!amount || !account) return fail(503, 'Online payment is not available for this plan yet.');

  const order = await createOrder(
    account,
    { amount, currency: CURRENCY, receipt: `${product}-${plan}-${Date.now()}`.slice(0, 40), notes: { product, plan } },
    fetcher,
  );
  await insertOrder(db, { order_id: order.id, product, plan, account: account.id, amount, currency: CURRENCY, name, email, phone, business, industry, utm });

  return {
    status: 200,
    body: { ok: true, orderId: order.id, keyId: account.keyId, amount, currency: CURRENCY, description: `${productNames[product]} ${plan} plan` },
  };
}

/** Forwards a paid order to your CRM / sheet / email. Throws if delivery fails. */
async function announce(orderId: string, { db, env, fetcher }: Deps) {
  const url = env.PAYMENT_NOTIFY_URL || env.LEAD_WEBHOOK_URL;
  const order = await claimNotification(db, orderId);
  if (!order) return;
  if (!url) {
    console.info(`[payment] paid ${order.order_id} (${order.product}/${order.plan}); set PAYMENT_NOTIFY_URL to be notified`);
    return;
  }
  try {
    const res = await fetcher(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        type: 'payment',
        _subject: `Payment received: ${productNames[order.product]} ${order.plan} from ${order.name}`,
        orderId: order.order_id,
        paymentId: order.payment_id,
        product: order.product,
        plan: order.plan,
        amount: order.amount / 100,
        currency: order.currency,
        name: order.name,
        email: order.email,
        phone: order.phone,
        business: order.business,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`Notify responded ${res.status}`);
  } catch (err) {
    await releaseNotification(db, orderId); // so the next webhook retry tries again
    throw err;
  }
}

/** Applies a payment as Razorpay reports it. Wrong amounts are never accepted. */
async function applyPayment(order: Order, payment: RazorpayPayment, deps: Deps) {
  if (payment.order_id !== order.order_id || payment.amount !== order.amount || payment.currency !== order.currency) {
    console.error(`[payment] mismatch on order ${order.order_id}, payment ${payment.id}`);
    return;
  }
  if (payment.status === 'captured') {
    await markPaid(deps.db, order.order_id, payment.id);
    await announce(order.order_id, deps);
  } else if (payment.status === 'authorized') {
    await markAuthorized(deps.db, order.order_id, payment.id);
  }
}

/** Called by the browser after Checkout succeeds. */
export async function confirmCheckout(input: Record<string, unknown>, deps: Deps): Promise<Result> {
  const orderId = str(input.razorpay_order_id, 64);
  const paymentId = str(input.razorpay_payment_id, 64);
  const signature = str(input.razorpay_signature, 128);
  if (!orderId || !paymentId || !signature) return fail(400, 'Missing payment details.');

  const order = await findOrder(deps.db, orderId);
  const account = order && accountFor(order.product, deps.env);
  if (!order || !account || account.id !== order.account || !validCheckoutSignature(orderId, paymentId, signature, account.keySecret)) {
    return fail(400, 'We could not verify this payment.');
  }

  try {
    await applyPayment(order, await fetchPayment(account, paymentId, deps.fetcher), deps);
  } catch (err) {
    console.error('[payment] confirmation deferred to webhook', err);
  }
  const state = (await findOrder(deps.db, orderId))?.status;
  return { status: 200, body: { ok: true, paid: state === 'paid', orderId } };
}

/**
 * One URL serves every account: the signature tells us which account sent it.
 * A thrown error becomes a 500, which makes Razorpay retry.
 */
export async function handleWebhook(rawBody: string, signature: string, deps: Deps): Promise<Result> {
  const senders = allAccounts(deps.env).filter((a) => validWebhookSignature(rawBody, signature, a.webhookSecret));
  if (!senders.length) return fail(400, 'Bad signature.');

  const event = JSON.parse(rawBody) as { event?: string; payload?: { payment?: { entity?: RazorpayPayment } } };
  const payment = event.payload?.payment?.entity;
  const done: Result = { status: 200, body: { ok: true } };
  if (!payment?.order_id) return done;

  const order = await findOrder(deps.db, payment.order_id);
  // Orders made elsewhere on the same account, or by another account, are not ours to change.
  if (!order || !senders.some((a) => a.id === order.account)) return done;

  switch (event.event) {
    case 'payment.authorized':
    case 'payment.captured':
    case 'order.paid':
      await applyPayment(order, payment, deps);
      break;
    case 'payment.failed':
      await markFailed(deps.db, order.order_id);
      break;
    case 'refund.processed':
      await markRefunded(deps.db, order.order_id, payment.amount_refunded ?? 0);
      break;
  }
  return done;
}
