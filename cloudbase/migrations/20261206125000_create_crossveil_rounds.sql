CREATE TABLE IF NOT EXISTS cv_rounds (
  round_id TEXT PRIMARY KEY,
  visitor_id TEXT NOT NULL,
  lifecycle TEXT NOT NULL CHECK (lifecycle IN ('PREPARING', 'ACTIVE', 'COMPLETED', 'TERMINATED')),
  config_version TEXT NOT NULL,
  engine_version TEXT NOT NULL,
  schema_version INTEGER NOT NULL,
  state_version INTEGER NOT NULL DEFAULT 1,
  sim_state JSONB NOT NULL,
  baseline_result JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cv_rounds_visitor_created
  ON cv_rounds (visitor_id, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_cv_rounds_one_open_per_visitor
  ON cv_rounds (visitor_id)
  WHERE lifecycle IN ('PREPARING', 'ACTIVE');

CREATE TABLE IF NOT EXISTS cv_operation_receipts (
  round_id TEXT NOT NULL REFERENCES cv_rounds(round_id) ON DELETE CASCADE,
  operation_id TEXT NOT NULL,
  command_type TEXT NOT NULL,
  payload_hash TEXT NOT NULL,
  expected_state_version INTEGER NOT NULL,
  result_state_version INTEGER,
  receipt_status TEXT NOT NULL CHECK (receipt_status IN ('COMMITTED', 'REJECTED')),
  result_code TEXT NOT NULL,
  message TEXT NOT NULL,
  response_snapshot JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (round_id, operation_id)
);

CREATE TABLE IF NOT EXISTS cv_cp_snapshots (
  id BIGSERIAL PRIMARY KEY,
  round_id TEXT NOT NULL REFERENCES cv_rounds(round_id) ON DELETE CASCADE,
  day INTEGER NOT NULL,
  checkpoint TEXT NOT NULL,
  snapshot_data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (round_id, day, checkpoint)
);
