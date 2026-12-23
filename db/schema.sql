-- TokenTrim's whole database. Safe to run again: every statement checks first.

-- A saved report. No email, company or typed label is stored here, so a public link cannot leak one.
CREATE TABLE IF NOT EXISTS reports (
  id text PRIMARY KEY,
  report jsonb NOT NULL,
  monthly_saving numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Who asked for something about a report, and what. Never read by any public page.
CREATE TABLE IF NOT EXISTS leads (
  report_id text NOT NULL REFERENCES reports (id),
  email text NOT NULL,
  company text,
  role text,
  spend_band text,
  wants_call boolean NOT NULL DEFAULT false,
  wants_price_alerts boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (report_id, email)
);

-- One row per limit and visitor (a keyed hash, never the address itself).
CREATE TABLE IF NOT EXISTS rate_limits (
  key text PRIMARY KEY,
  window_start timestamptz NOT NULL,
  hits integer NOT NULL
);

-- What the plain-English box may have cost us, per UTC day.
CREATE TABLE IF NOT EXISTS llm_spend (
  day date PRIMARY KEY,
  usd numeric NOT NULL
);
