'use client';

import { useRef, useState, type FormEvent } from 'react';
import PhoneField from '@/components/PhoneField';
import IndustrySelect from '@/components/IndustrySelect';
import { attribution } from '@/lib/attribution';
import { formatPrice, prices, productNames, type PaidPlanId, type ProductId } from '@/lib/payments/catalog';

type Handler = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayCtor = new (options: Record<string, unknown>) => { open: () => void };

const SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

/** Loads Razorpay Checkout only when someone actually pays. */
function loadCheckout() {
  return new Promise<RazorpayCtor>((resolve, reject) => {
    const get = () => (window as unknown as { Razorpay?: RazorpayCtor }).Razorpay;
    const ready = get();
    if (ready) return resolve(ready);
    const s = document.createElement('script');
    s.src = SCRIPT;
    s.onload = () => (get() ? resolve(get()!) : reject(new Error('Checkout unavailable')));
    s.onerror = () => {
      s.remove();
      reject(new Error('Checkout unavailable'));
    };
    document.body.appendChild(s);
  });
}

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? 'Something went wrong. Please try again.');
  return data;
}

const FIELDS = [
  ['name', 'Your name', 'text', 'name'],
  ['email', 'Email', 'email', 'email'],
  ['business', 'Business name (optional)', 'text', 'organization'],
] as const;

/**
 * "Pay" button for one product plan. Renders nothing until that plan has a
 * price in lib/payments/catalog.ts. Works on any product page.
 */
export default function PlanCheckout({ product, plan, label }: { product: ProductId; plan: PaidPlanId; label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<'idle' | 'busy' | 'paid' | 'pending'>('idle');
  const [error, setError] = useState('');
  const amount = prices[product][plan];
  if (!amount) return null;

  const pay = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const customer = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setError('');
    setState('busy');
    try {
      const Razorpay = await loadCheckout();
      const order = await post('/api/payments/order', { ...customer, product, plan, utm: attribution() });
      dialog.current?.close(); // an open modal dialog would sit above Razorpay's window
      new Razorpay({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: 'Sparsh Magic',
        description: order.description,
        prefill: { name: customer.name, email: customer.email, contact: customer.phone },
        handler: async (response: Handler) => {
          try {
            const result = await post('/api/payments/verify', response);
            setState(result.paid ? 'paid' : 'pending');
          } catch {
            setState('pending'); // the webhook still records it
          }
          dialog.current?.showModal();
        },
        modal: { ondismiss: () => setState('idle') },
      }).open();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      setState('idle');
    }
  };

  const done = state === 'paid' || state === 'pending';

  return (
    <>
      <button type="button" className="btn btn-lime" onClick={() => dialog.current?.showModal()}>
        {label}
      </button>
      <dialog ref={dialog} className="pay-dialog" aria-label={`Pay for ${productNames[product]}`}>
        {done ? (
          <div role="status">
            <h3>{state === 'paid' ? 'Payment received' : 'Payment is being confirmed'}</h3>
            <p>{state === 'paid' ? 'Our team will contact you to get you started.' : 'Please do not pay again. We will contact you once your bank confirms it.'}</p>
          </div>
        ) : (
          <form className="form" onSubmit={pay}>
            <h3>
              {productNames[product]} {plan}: {formatPrice(amount)}
            </h3>
            {FIELDS.map(([key, text, type, auto]) => (
              <label className="field" key={key}>
                <span className="lab">{text}</span>
                <input className="input" name={key} type={type} autoComplete={auto} required={key !== 'business'} />
              </label>
            ))}
            <PhoneField name="phone" label="Phone" required />
            <IndustrySelect />
            {error && <p role="alert">{error}</p>}
            <button type="submit" className="btn btn-lime" disabled={state === 'busy'}>
              <span className="btn-swap">
                <span aria-hidden={state === 'busy'}>Continue to payment</span>
                <span aria-hidden={state !== 'busy'}>Opening payment</span>
              </span>
            </button>
          </form>
        )}
        <button type="button" className="btn btn-ghost" onClick={() => dialog.current?.close()}>
          Close
        </button>
      </dialog>
    </>
  );
}
