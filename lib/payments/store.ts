/**
 * Order records. Every status change is a single guarded UPDATE, so repeated
 * or out-of-order webhooks cannot move an order backwards.
 */
import type { PaidPlanId, ProductId } from './catalog';

export type Db = { query: (text: string, values?: unknown[]) => Promise<{ rows: any[] }> };

export type Order = {
  order_id: string;
  product: ProductId;
  plan: PaidPlanId;
  account: string;
  amount: number;
  currency: string;
  status: 'created' | 'authorized' | 'paid' | 'failed' | 'refunded';
  payment_id: string | null;
  name: string;
  email: string;
  phone: string;
  business: string;
};

export type NewOrder = Pick<Order, 'order_id' | 'product' | 'plan' | 'account' | 'amount' | 'currency' | 'name' | 'email' | 'phone' | 'business'> & {
  industry?: string;
  utm?: Record<string, string>;
};

export async function insertOrder(db: Db, o: NewOrder) {
  await db.query(
    `INSERT INTO payment_orders (order_id, product, plan, account, amount, currency, name, email, phone, business, industry, utm)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
    [o.order_id, o.product, o.plan, o.account, o.amount, o.currency, o.name, o.email, o.phone, o.business, o.industry ?? '', JSON.stringify(o.utm ?? {})],
  );
}

export async function findOrder(db: Db, orderId: string): Promise<Order | null> {
  const { rows } = await db.query('SELECT * FROM payment_orders WHERE order_id = $1', [orderId]);
  return rows[0] ?? null;
}

export async function markAuthorized(db: Db, orderId: string, paymentId: string) {
  await db.query(
    `UPDATE payment_orders SET status = 'authorized', payment_id = $2
     WHERE order_id = $1 AND status IN ('created', 'failed')`,
    [orderId, paymentId],
  );
}

export async function markPaid(db: Db, orderId: string, paymentId: string) {
  await db.query(
    `UPDATE payment_orders SET status = 'paid', payment_id = $2, paid_at = now()
     WHERE order_id = $1 AND status IN ('created', 'authorized', 'failed')`,
    [orderId, paymentId],
  );
}

export async function markFailed(db: Db, orderId: string) {
  await db.query(`UPDATE payment_orders SET status = 'failed' WHERE order_id = $1 AND status = 'created'`, [orderId]);
}

/** Records a refund; the order only becomes 'refunded' when all of it is returned. */
export async function markRefunded(db: Db, orderId: string, amountRefunded: number) {
  await db.query(
    `UPDATE payment_orders
     SET amount_refunded = GREATEST(amount_refunded, $2),
         status = CASE WHEN $2 >= amount THEN 'refunded' ELSE status END
     WHERE order_id = $1`,
    [orderId, amountRefunded],
  );
}

/** Takes the right to announce a paid order. Only one caller gets the row. */
export async function claimNotification(db: Db, orderId: string): Promise<Order | null> {
  const { rows } = await db.query(
    `UPDATE payment_orders SET notified_at = now()
     WHERE order_id = $1 AND status = 'paid' AND notified_at IS NULL
     RETURNING *`,
    [orderId],
  );
  return rows[0] ?? null;
}

export async function releaseNotification(db: Db, orderId: string) {
  await db.query('UPDATE payment_orders SET notified_at = NULL WHERE order_id = $1', [orderId]);
}
