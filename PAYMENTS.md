# Razorpay payments

One-time payments for Basic, Pro and Advanced, across four products.

## Turn it on

1. Create a Postgres database. Put its `DATABASE_URL` in `.env.local`, then run `npm run db:setup`.
2. Add Razorpay **test** keys (see `.env.example`).
3. In each Razorpay account: Settings → Webhooks → add
   `https://<your-domain>/api/payments/webhook` with your own secret (the same
   value as `..._WEBHOOK_SECRET`) and these events:
   `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid`, `refund.processed`.
4. In Razorpay, set payments to capture automatically. An order counts as paid only once captured.
5. Set prices in `lib/payments/catalog.ts`, in paise (₹999 = `99900`), and redeploy.
   A plan without a price keeps its enquiry button.

Use the same variables on the hosting provider.

## One account or several

| Setup | What to set |
| --- | --- |
| All four share | `RAZORPAY_*` only |
| Three share, one differs | `RAZORPAY_*` plus `RAZORPAY_<PRODUCT>_*` for that one |
| All different | `RAZORPAY_<PRODUCT>_*` for each |

The webhook URL is the same for every account. Give each account a different
webhook secret: the secret is how the sender is identified.

Do not switch a product to another account while it has unfinished payments;
those orders can no longer be confirmed.

## How a payment flows

1. `/api/payments/order` reads the price on the server and creates the order.
2. Razorpay Checkout collects the money.
3. `/api/payments/verify` checks the signature and asks Razorpay for the payment.
4. `/api/payments/webhook` confirms the same thing independently.
5. The first time an order becomes paid, one notification goes to `PAYMENT_NOTIFY_URL`.

Statuses in `payment_orders`: `created`, `authorized`, `paid`, `failed`, `refunded`.

## Adding checkout to another product page

```tsx
<PlanCheckout product="virtual-chro" plan="pro" label="Buy Pro" />
```

The dialog styles currently live in `styles/pbtaas.css`; move them to a shared
stylesheet when the second page is built.

## Not built

- Customer logins and unlocking access after payment (there are no accounts yet).
- Auto-renewal, invoices, GST breakdown, coupons.
- Rate limiting on order creation: add it at the host before going live.

## Before taking real money

- Add a Refund and Cancellation policy page. Razorpay checks for it, along with
  Terms, Privacy and Contact (those three exist), when activating an account.
- Do one full test-mode payment and refund for each account.
- Upgrade Next.js: `npm audit` reports known vulnerabilities in the current version.
