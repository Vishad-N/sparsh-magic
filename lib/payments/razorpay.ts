/** The few Razorpay calls we need, over plain HTTPS. Server only. */
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Account } from './config';

const API = 'https://api.razorpay.com/v1';

export type RazorpayPayment = { id: string; order_id: string; amount: number; currency: string; status: string; amount_refunded?: number };

async function call<T>(account: Account, path: string, init: RequestInit, fetcher: typeof fetch): Promise<T> {
  const res = await fetcher(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Basic ${Buffer.from(`${account.keyId}:${account.keySecret}`).toString('base64')}`,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Razorpay ${path} responded ${res.status}`);
  return (await res.json()) as T;
}

export const createOrder = (
  account: Account,
  body: { amount: number; currency: string; receipt: string; notes: Record<string, string> },
  fetcher: typeof fetch,
) => call<{ id: string }>(account, '/orders', { method: 'POST', body: JSON.stringify(body) }, fetcher);

export const fetchPayment = (account: Account, paymentId: string, fetcher: typeof fetch) =>
  call<RazorpayPayment>(account, `/payments/${encodeURIComponent(paymentId)}`, { method: 'GET' }, fetcher);

function matches(payload: string, secret: string, signature: string) {
  const expected = Buffer.from(createHmac('sha256', secret).update(payload).digest('hex'));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Signature Razorpay Checkout hands to the browser after payment. */
export const validCheckoutSignature = (orderId: string, paymentId: string, signature: string, keySecret: string) =>
  matches(`${orderId}|${paymentId}`, keySecret, signature);

/** X-Razorpay-Signature, computed over the exact raw request body. */
export const validWebhookSignature = (rawBody: string, signature: string, webhookSecret: string) =>
  matches(rawBody, webhookSecret, signature);
