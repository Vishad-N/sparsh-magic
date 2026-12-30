// npm run test:payments. No network and no database: both are faked here,
// so this checks the payment logic, not the SQL itself.
const { test } = require('node:test');
const assert = require('node:assert');
const { createHmac } = require('node:crypto');
const { accountFor, allAccounts } = require('../.test-build/payments/config.js');
const { startCheckout, confirmCheckout, handleWebhook } = require('../.test-build/payments/service.js');

const keys = (p, tag) => ({ [`${p}_KEY_ID`]: `id_${tag}`, [`${p}_KEY_SECRET`]: `secret_${tag}`, [`${p}_WEBHOOK_SECRET`]: `hook_${tag}` });
const sign = (data, secret) => createHmac('sha256', secret).update(data).digest('hex');
const customer = { product: 'pbtaas', plan: 'pro', name: 'Test User', email: 't@example.com', phone: '+91 90000 00000' };
const priceList = { pbtaas: { basic: null, pro: 99900, advanced: null } };

function setup({ env = keys('RAZORPAY', 'main'), status = 'captured', notifyOk = true } = {}) {
  const orders = new Map();
  const sent = [];
  const db = {
    async query(sql, v) {
      const o = orders.get(v[0]);
      const rows = (r) => ({ rows: r ? [r] : [] });
      if (sql.startsWith('INSERT')) {
        const [order_id, product, plan, account, amount, currency, name, email, phone, business] = v;
        orders.set(order_id, { order_id, product, plan, account, amount, currency, name, email, phone, business, status: 'created', payment_id: null, notified_at: null });
      } else if (sql.startsWith('SELECT')) return rows(o && { ...o });
      else if (sql.includes("SET status = 'authorized'")) { if (['created', 'failed'].includes(o.status)) o.status = 'authorized'; }
      else if (sql.includes("SET status = 'paid'")) { if (['created', 'authorized', 'failed'].includes(o.status)) Object.assign(o, { status: 'paid', payment_id: v[1] }); }
      else if (sql.includes("SET status = 'failed'")) { if (o.status === 'created') o.status = 'failed'; }
      else if (sql.includes('amount_refunded =')) { if (v[1] >= o.amount) o.status = 'refunded'; }
      else if (sql.includes('SET notified_at = now()')) { if (o.status === 'paid' && !o.notified_at) { o.notified_at = 1; return rows(o); } }
      else if (sql.includes('SET notified_at = NULL')) o.notified_at = null;
      return rows();
    },
  };
  let amount = 99900;
  const fetcher = async (url, init) => {
    const reply = (body, ok = true) => ({ ok, status: ok ? 200 : 500, json: async () => body });
    if (url.endsWith('/orders')) { amount = JSON.parse(init.body).amount; return reply({ id: 'order_1' }); }
    if (url.includes('/payments/')) return reply({ id: 'pay_1', order_id: 'order_1', amount, currency: 'INR', status });
    sent.push(JSON.parse(init.body));
    return reply({}, notifyOk);
  };
  const deps = { db, env: { ...env, PAYMENT_NOTIFY_URL: 'https://notify.test' }, fetcher, priceList };
  return { deps, orders, sent };
}

const hook = (event, payment, secret = 'hook_main') => {
  const body = JSON.stringify({ event, payload: { payment: { entity: { id: 'pay_1', order_id: 'order_1', amount: 99900, currency: 'INR', ...payment } } } });
  return [body, sign(body, secret)];
};

test('accounts: shared, one different, all different, half-filled', () => {
  const shared = keys('RAZORPAY', 'main');
  assert.equal(allAccounts(shared).length, 1);
  const oneOff = { ...shared, ...keys('RAZORPAY_HRMS', 'hrms') };
  assert.equal(accountFor('pbtaas', oneOff).keyId, 'id_main');
  assert.equal(accountFor('hrms', oneOff).keyId, 'id_hrms');
  const four = ['PBTAAS', 'VIRTUAL_CHRO', 'HIRING_INTELLIGENCE', 'HRMS'].reduce((e, p) => ({ ...e, ...keys(`RAZORPAY_${p}`, p) }), {});
  assert.equal(allAccounts(four).length, 4);
  assert.equal(accountFor('hrms', { ...shared, RAZORPAY_HRMS_KEY_ID: 'only' }), null);
});

test('the price comes from the server and unpriced plans cannot be bought', async () => {
  const { deps } = setup();
  assert.equal((await startCheckout({ ...customer, amount: 1 }, deps)).body.amount, 99900);
  assert.equal((await startCheckout({ ...customer, plan: 'basic' }, deps)).status, 503);
  assert.equal((await startCheckout({ ...customer, email: 'bad' }, deps)).status, 422);
});

test('a valid checkout signature marks paid once; a forged one does nothing', async () => {
  const { deps, orders, sent } = setup();
  await startCheckout(customer, deps);
  const ids = { razorpay_order_id: 'order_1', razorpay_payment_id: 'pay_1' };
  assert.equal((await confirmCheckout({ ...ids, razorpay_signature: 'forged' }, deps)).status, 400);
  assert.equal(orders.get('order_1').status, 'created');
  const good = { ...ids, razorpay_signature: sign('order_1|pay_1', 'secret_main') };
  assert.equal((await confirmCheckout(good, deps)).body.paid, true);
  await handleWebhook(...hook('payment.captured', { status: 'captured' }), deps);
  assert.equal(sent.length, 1);
});

test('webhook: bad signature, wrong amount, late failure, refund', async () => {
  const { deps, orders } = setup();
  await startCheckout(customer, deps);
  assert.equal((await handleWebhook(...hook('payment.captured', { status: 'captured' }, 'wrong'), deps)).status, 400);
  await handleWebhook(...hook('payment.captured', { status: 'captured', amount: 100 }), deps);
  assert.equal(orders.get('order_1').status, 'created');
  await handleWebhook(...hook('payment.captured', { status: 'captured' }), deps);
  await handleWebhook(...hook('payment.failed', { status: 'failed' }), deps);
  assert.equal(orders.get('order_1').status, 'paid');
  await handleWebhook(...hook('refund.processed', { status: 'refunded', amount_refunded: 99900 }), deps);
  assert.equal(orders.get('order_1').status, 'refunded');
});

test("another account's webhook cannot touch an order", async () => {
  const env = { ...keys('RAZORPAY', 'main'), ...keys('RAZORPAY_HRMS', 'hrms') };
  const { deps, orders } = setup({ env });
  await startCheckout(customer, deps);
  await handleWebhook(...hook('payment.captured', { status: 'captured' }, 'hook_hrms'), deps);
  assert.equal(orders.get('order_1').status, 'created');
});

test('a failed notification is retried by the next webhook', async () => {
  const { deps, orders } = setup({ notifyOk: false });
  await startCheckout(customer, deps);
  await assert.rejects(handleWebhook(...hook('order.paid', { status: 'captured' }), deps));
  assert.equal(orders.get('order_1').notified_at, null);
});

test('phone numbers follow their country, and India is the default', () => {
  const { isPhone, nationalDigits } = require('../.test-build/phone.js');
  for (const ok of ['+91 9876543210', '+91 90000 00000', '9876543210', '+971 501234567', '+65 81234567', '+44 7911123456']) assert.ok(isPhone(ok), ok);
  for (const bad of ['+91 987654321', '+91 98765432100', '987654321', '+971 5012345678', '+65 812345678', '+999 9876543210', '45416512032lsj', '']) assert.ok(!isPhone(bad), bad);
  assert.equal(nationalDigits('+91 98765 43210', '+91'), '9876543210');
  assert.equal(nationalDigits('919876543210', '+91'), '9876543210');
  assert.equal(nationalDigits('91987654321', '+91'), '9198765432'); // an extra digit does not eat the start
  assert.equal(nationalDigits('050 123 4567', '+971'), '501234567');
  assert.equal(nationalDigits('+971 50 123 4567', '+971'), '501234567');
});
