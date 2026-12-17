-- One row per Razorpay order. Amounts are in paise.
CREATE TABLE IF NOT EXISTS payment_orders (
  order_id        text PRIMARY KEY,
  product         text        NOT NULL,
  plan            text        NOT NULL,
  account         text        NOT NULL,
  amount          integer     NOT NULL CHECK (amount > 0),
  currency        text        NOT NULL,
  status          text        NOT NULL DEFAULT 'created'
                  CHECK (status IN ('created', 'authorized', 'paid', 'failed', 'refunded')),
  payment_id      text,
  amount_refunded integer     NOT NULL DEFAULT 0,
  name            text        NOT NULL,
  email           text        NOT NULL,
  phone           text        NOT NULL,
  business        text        NOT NULL DEFAULT '',
  created_at      timestamptz NOT NULL DEFAULT now(),
  paid_at         timestamptz,
  notified_at     timestamptz
);

CREATE INDEX IF NOT EXISTS payment_orders_email ON payment_orders (lower(email), product);

-- Contact details captured by the PBTaaS diagnostic, for the sales team.
CREATE TABLE IF NOT EXISTS leads (
  id         bigserial   PRIMARY KEY,
  product    text        NOT NULL,
  name       text        NOT NULL,
  phone      text        NOT NULL,
  email      text        NOT NULL DEFAULT '',
  business   text        NOT NULL DEFAULT '',
  start_area text        NOT NULL DEFAULT '',
  -- the problems answered "yes": [{"n": 1, "area": "...", "problem": "..."}]
  problems   jsonb       NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS leads_created ON leads (created_at DESC);

-- Every other form on the website is stored in the same table. `type` says which form it was.
ALTER TABLE leads ADD COLUMN IF NOT EXISTS type    text  NOT NULL DEFAULT 'diagnostic';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS city    text  NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS role    text  NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS plan    text  NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS rating  text  NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS message text  NOT NULL DEFAULT '';
-- AURA Scan answers and scores
ALTER TABLE leads ADD COLUMN IF NOT EXISTS details jsonb NOT NULL DEFAULT '{}';
