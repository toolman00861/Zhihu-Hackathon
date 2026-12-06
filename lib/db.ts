import { Pool } from "pg";
import { queryCloudGateway, usesCloudGateway, type SqlRow } from "./pg-gateway";

declare global {
  var __crossveilPgPool: Pool | undefined;
  var __crossveilPgSchemaPromise: Promise<void> | undefined;
}

export type SqlClient = {
  query: (sql: string, params?: unknown[]) => Promise<{ rows: SqlRow[] }>;
};

export function isPostgresConfigured(): boolean {
  return Boolean(usesCloudGateway() || resolveConnectionString() || process.env.PGHOST?.trim());
}

function resolveConnectionString(): string | undefined {
  return (
    process.env.DATABASE_URL?.trim() ||
    process.env.POSTGRES_URL?.trim() ||
    undefined
  );
}

export function getPgPool(): Pool {
  if (globalThis.__crossveilPgPool) {
    return globalThis.__crossveilPgPool;
  }

  const connectionString = resolveConnectionString();
  const sslEnabled =
    process.env.DATABASE_SSL === "true" ||
    process.env.PGSSLMODE === "require";

  const pool = new Pool({
    ...(connectionString ? { connectionString } : {}),
    ...(sslEnabled ? { ssl: { rejectUnauthorized: false } } : {}),
    max: Number(process.env.PG_POOL_MAX ?? 10),
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 8_000,
  });

  globalThis.__crossveilPgPool = pool;
  return pool;
}

const SCHEMA_SQL = `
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

CREATE OR REPLACE FUNCTION cv_commit_round(
  p_round_id text,
  p_expected_version integer,
  p_lifecycle text,
  p_next_version integer,
  p_sim_state jsonb,
  p_baseline jsonb,
  p_snapshots jsonb,
  p_operation_id text,
  p_command_type text,
  p_payload_hash text,
  p_result_code text,
  p_message text,
  p_response jsonb
) RETURNS jsonb
LANGUAGE plpgsql
AS $$
DECLARE
  updated_row cv_rounds%ROWTYPE;
  snap jsonb;
BEGIN
  UPDATE cv_rounds
  SET lifecycle = p_lifecycle,
      state_version = p_next_version,
      sim_state = p_sim_state,
      baseline_result = p_baseline,
      updated_at = NOW()
  WHERE round_id = p_round_id AND state_version = p_expected_version
  RETURNING * INTO updated_row;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('conflict', true);
  END IF;

  FOR snap IN SELECT value FROM jsonb_array_elements(COALESCE(p_snapshots, '[]'::jsonb))
  LOOP
    INSERT INTO cv_cp_snapshots (round_id, day, checkpoint, snapshot_data)
    VALUES (
      p_round_id,
      (snap->>'day')::integer,
      snap->>'checkpoint',
      snap->'snapshot_data'
    )
    ON CONFLICT (round_id, day, checkpoint) DO NOTHING;
  END LOOP;

  INSERT INTO cv_operation_receipts (
    round_id, operation_id, command_type, payload_hash,
    expected_state_version, result_state_version, receipt_status,
    result_code, message, response_snapshot
  ) VALUES (
    p_round_id, p_operation_id, p_command_type, p_payload_hash,
    p_expected_version, p_next_version, 'COMMITTED',
    p_result_code, p_message, p_response
  );

  RETURN jsonb_build_object('conflict', false, 'round', to_jsonb(updated_row));
END;
$$;

CREATE OR REPLACE FUNCTION cv_reject_round(
  p_round_id text,
  p_expected_version integer,
  p_operation_id text,
  p_command_type text,
  p_payload_hash text,
  p_result_code text,
  p_message text,
  p_response jsonb
) RETURNS boolean
LANGUAGE plpgsql
AS $$
DECLARE
  current_version integer;
BEGIN
  SELECT state_version INTO current_version
  FROM cv_rounds
  WHERE round_id = p_round_id
  FOR UPDATE;

  IF current_version IS DISTINCT FROM p_expected_version THEN
    RETURN false;
  END IF;

  INSERT INTO cv_operation_receipts (
    round_id, operation_id, command_type, payload_hash,
    expected_state_version, result_state_version, receipt_status,
    result_code, message, response_snapshot
  ) VALUES (
    p_round_id, p_operation_id, p_command_type, p_payload_hash,
    p_expected_version, p_expected_version, 'REJECTED',
    p_result_code, p_message, p_response
  );

  RETURN true;
END;
$$;
`;

const gatewayClient: SqlClient = {
  query: (sql, params) => queryCloudGateway(sql, params ?? []),
};

export async function queryRows(sql: string, params: unknown[] = []): Promise<{ rows: SqlRow[] }> {
  if (usesCloudGateway()) return queryCloudGateway(sql, params);
  const result = await getPgPool().query(sql, params);
  return { rows: result.rows as SqlRow[] };
}

export async function ensurePgSchema(): Promise<void> {
  if (!globalThis.__crossveilPgSchemaPromise) {
    const run = usesCloudGateway()
      ? queryCloudGateway("SELECT 1 AS ok").then(() => undefined)
      : getPgPool()
          .query(SCHEMA_SQL)
          .then(() => undefined);
    globalThis.__crossveilPgSchemaPromise = run.catch((err) => {
      globalThis.__crossveilPgSchemaPromise = undefined;
      throw err;
    });
  }
  return globalThis.__crossveilPgSchemaPromise;
}

export async function withPgTransaction<T>(fn: (client: SqlClient) => Promise<T>): Promise<T> {
  await ensurePgSchema();
  if (usesCloudGateway()) {
    // 云端每次请求独立提交。本地 TCP 仍包在 BEGIN/COMMIT 里。
    return fn(gatewayClient);
  }

  const pool = getPgPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client as unknown as SqlClient);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // ignore rollback secondary error
    }
    throw err;
  } finally {
    client.release();
  }
}
