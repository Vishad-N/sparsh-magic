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

-- Delivery to the CRM. Empty crm_synced_at, or a crm_status behind status, means it still has to be sent.
ALTER TABLE leads          ADD COLUMN IF NOT EXISTS crm_synced_at timestamptz;
ALTER TABLE leads          ADD COLUMN IF NOT EXISTS crm_refusals  integer NOT NULL DEFAULT 0;
ALTER TABLE payment_orders ADD COLUMN IF NOT EXISTS crm_status    text;
ALTER TABLE payment_orders ADD COLUMN IF NOT EXISTS crm_refusals  integer NOT NULL DEFAULT 0;

-- Industry and where the visitor came from.
ALTER TABLE leads          ADD COLUMN IF NOT EXISTS industry text  NOT NULL DEFAULT '';
ALTER TABLE leads          ADD COLUMN IF NOT EXISTS utm      jsonb NOT NULL DEFAULT '{}';
ALTER TABLE payment_orders ADD COLUMN IF NOT EXISTS industry text  NOT NULL DEFAULT '';
ALTER TABLE payment_orders ADD COLUMN IF NOT EXISTS utm      jsonb NOT NULL DEFAULT '{}';

-- Copy of the CRM's leads for reports. The CRM stays the source of truth.
CREATE TABLE IF NOT EXISTS crm_leads (
  id uuid PRIMARY KEY, data jsonb NOT NULL, journey jsonb NOT NULL DEFAULT '{}',
  pushed_contact timestamptz, updated_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS crm_touches (
  id uuid PRIMARY KEY, lead_id uuid NOT NULL, at timestamptz NOT NULL,
  member_id uuid, kind text NOT NULL, stage_from text, stage_to text
);
CREATE INDEX IF NOT EXISTS crm_touches_lead ON crm_touches (lead_id, at);
CREATE TABLE IF NOT EXISTS insight_state (key text PRIMARY KEY, value jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS clarity_snapshots (
  day date NOT NULL, dimension text NOT NULL, fetched_at timestamptz NOT NULL, on_schedule boolean NOT NULL,
  raw jsonb NOT NULL, PRIMARY KEY (day, dimension)
);

-- How often each visitor has used a public form lately (lib/rate-limit.ts). The key holds a hash, not the address.
CREATE TABLE IF NOT EXISTS rate_limits (
  key      text        PRIMARY KEY,
  hits     integer     NOT NULL,
  reset_at timestamptz NOT NULL
);

-- Heatmap files downloaded from Clarity and uploaded on /admin/insights/heatmaps (lib/heatmap/store.ts).
CREATE TABLE IF NOT EXISTS heatmap_files (
  path text NOT NULL, device text NOT NULL, kind text NOT NULL, date_from date NOT NULL, date_to date NOT NULL,
  uploaded_at timestamptz NOT NULL DEFAULT now(), data jsonb NOT NULL,
  PRIMARY KEY (path, device, kind, date_from, date_to)
);

-- Page views recorded for the heatmaps (lib/heatmap/views.ts): positions and counts only, kept 180 days.
CREATE TABLE IF NOT EXISTS heatmap_views (
  id text PRIMARY KEY, day date NOT NULL, path text NOT NULL, device text NOT NULL,
  depth smallint NOT NULL, seconds int NOT NULL, bands jsonb NOT NULL, clicks jsonb NOT NULL
);
CREATE INDEX IF NOT EXISTS heatmap_views_day ON heatmap_views (day);

-- Blog posts written or edited on /admin/blog (lib/blog-store.ts). A row replaces the built-in post with the same slug.
CREATE TABLE IF NOT EXISTS blog_posts (
  slug text PRIMARY KEY, title text NOT NULL, date date NOT NULL, category text NOT NULL,
  excerpt text NOT NULL, body text NOT NULL, published boolean NOT NULL, updated_at timestamptz NOT NULL DEFAULT now()
);
