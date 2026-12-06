export type SqlRow = Record<string, unknown>;

export class PgGatewayError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "PgGatewayError";
    this.code = code;
  }
}

export function cloudGatewayEnvId(): string | undefined {
  return process.env.CLOUDBASE_ENV_ID?.trim() || undefined;
}

export function cloudGatewayApiKey(): string | undefined {
  return process.env.CLOUDBASE_APIKEY?.trim() || undefined;
}

export function usesCloudGateway(): boolean {
  return Boolean(cloudGatewayEnvId() && cloudGatewayApiKey());
}

export function isUniqueViolation(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = "code" in err ? String((err as { code?: unknown }).code ?? "") : "";
  const message = err instanceof Error ? err.message : "";
  return code === "23505" || code === "DATABASE_23505" || /duplicate key|23505/i.test(message);
}

function normalizeSql(sql: string): string {
  return sql.replace(/\s+/g, " ").trim().replace(/;$/, "");
}

function eqFilter(column: string, value: unknown): string {
  return `${column}=eq.${encodeURIComponent(String(value))}`;
}

function asJson(value: unknown): unknown {
  if (value === undefined || value === null) return null;
  if (typeof value === "string") return JSON.parse(value);
  return value;
}

async function rest(
  method: "GET" | "POST" | "PATCH",
  path: string,
  body?: unknown
): Promise<unknown> {
  const envId = cloudGatewayEnvId();
  const apiKey = cloudGatewayApiKey();
  if (!envId || !apiKey) {
    throw new PgGatewayError("DB_NOT_CONFIGURED", "缺少 CLOUDBASE_ENV_ID 或 CLOUDBASE_APIKEY。");
  }

  const response = await fetch(`https://${envId}.api.tcloudbasegateway.com/v1/rdb/rest${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      Prefer: "return=representation",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  const parsed: unknown = text ? JSON.parse(text) : [];
  if (!response.ok) {
    const record = parsed && typeof parsed === "object" ? (parsed as { code?: unknown; message?: unknown }) : {};
    const code = typeof record.code === "string" ? record.code : `HTTP_${response.status}`;
    const message = typeof record.message === "string" ? record.message : "CloudBase PostgreSQL 请求失败。";
    throw new PgGatewayError(code, message);
  }
  return parsed;
}

function rowsOf(parsed: unknown): SqlRow[] {
  return Array.isArray(parsed) ? (parsed as SqlRow[]) : [];
}

export async function queryCloudGateway(sql: string, params: unknown[] = []): Promise<{ rows: SqlRow[] }> {
  const text = normalizeSql(sql);

  if (/^SELECT 1 AS ok$/i.test(text)) {
    await rest("GET", "/cv_rounds?select=round_id&limit=1");
    return { rows: [{ ok: 1 }] };
  }

  if (/^SELECT \* FROM cv_rounds WHERE visitor_id = \$1 ORDER BY created_at DESC LIMIT 20$/i.test(text)) {
    const parsed = await rest(
      "GET",
      `/cv_rounds?select=*&${eqFilter("visitor_id", params[0])}&order=created_at.desc&limit=20`
    );
    return { rows: rowsOf(parsed) };
  }

  if (
    /^SELECT \* FROM cv_rounds WHERE visitor_id = \$1 AND lifecycle IN \('PREPARING', 'ACTIVE'\) ORDER BY created_at DESC LIMIT 1(?: FOR UPDATE)?$/i.test(
      text
    )
  ) {
    const parsed = await rest(
      "GET",
      `/cv_rounds?select=*&${eqFilter("visitor_id", params[0])}&lifecycle=in.(PREPARING,ACTIVE)&order=created_at.desc&limit=1`
    );
    return { rows: rowsOf(parsed) };
  }

  if (/^SELECT \* FROM cv_rounds WHERE round_id = \$1(?: FOR UPDATE)?$/i.test(text)) {
    const parsed = await rest("GET", `/cv_rounds?select=*&${eqFilter("round_id", params[0])}`);
    return { rows: rowsOf(parsed) };
  }

  if (/^SELECT \* FROM cv_operation_receipts WHERE round_id = \$1 AND operation_id = \$2$/i.test(text)) {
    const parsed = await rest(
      "GET",
      `/cv_operation_receipts?select=*&${eqFilter("round_id", params[0])}&${eqFilter("operation_id", params[1])}`
    );
    return { rows: rowsOf(parsed) };
  }

  if (/^INSERT INTO cv_rounds\b/i.test(text)) {
    const parsed = await rest("POST", "/cv_rounds", {
      round_id: params[0],
      visitor_id: params[1],
      lifecycle: params[2],
      config_version: params[3],
      engine_version: params[4],
      schema_version: params[5],
      state_version: 1,
      sim_state: asJson(params[6]),
      baseline_result: null,
    });
    return { rows: rowsOf(parsed) };
  }

  if (/^INSERT INTO cv_operation_receipts\b/i.test(text)) {
    const parsed = await rest("POST", "/cv_operation_receipts", {
      round_id: params[0],
      operation_id: params[1],
      command_type: params[2],
      payload_hash: params[3],
      expected_state_version: params[4],
      result_state_version: params[5],
      receipt_status: "REJECTED",
      result_code: params[6],
      message: params[7],
      response_snapshot: asJson(params[8]),
    });
    return { rows: rowsOf(parsed) };
  }

  if (/^SELECT cv_commit_round\b/i.test(text)) {
    const parsed = await rest("POST", "/rpc/cv_commit_round", {
      p_round_id: params[0],
      p_expected_version: params[1],
      p_lifecycle: params[2],
      p_next_version: params[3],
      p_sim_state: asJson(params[4]),
      p_baseline: asJson(params[5]),
      p_snapshots: asJson(params[6]),
      p_operation_id: params[7],
      p_command_type: params[8],
      p_payload_hash: params[9],
      p_result_code: params[10],
      p_message: params[11],
      p_response: asJson(params[12]),
    });
    return { rows: [{ result: parsed }] };
  }

  throw new PgGatewayError("UNSUPPORTED_SQL", "云端 PostgreSQL 网关没有这条查询的对应接口。");
}
