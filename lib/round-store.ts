import crypto from "node:crypto";
import {
  buildBaselineComparison,
  type BaselineComparisonResult,
} from "./baseline";
import {
  ensurePgSchema,
  isPostgresConfigured,
  queryRows,
  withPgTransaction,
} from "./db";
import { isUniqueViolation } from "./pg-gateway";
import {
  buildAiVisibleSnapshot,
  buildClientRoundView,
  type ClientRoundView,
} from "./projection";
import {
  advanceDay,
  advanceToNextPublicNode,
  availableCash,
  clone,
  confirmObserve,
  confirmPrepareStep,
  createPreparingState,
  deliveredQty,
  endEarly,
  profitCny,
  startRoundFromPreparing,
  submitOps,
  verifyConservation,
  type DraftOp,
  type EngineResult,
  type RoundLifecycle,
  type SimState,
} from "./sim";
import { CONFIG_VERSION, ENGINE_VERSION, TEST_CONFIG } from "./test-params";

export const VISITOR_COOKIE_NAME = "cv_visitor_token";

export type RoundHistorySummary = {
  roundId: string;
  lifecycle: RoundLifecycle;
  day: number;
  completedDays: number;
  settled: boolean;
  early: boolean;
  channelName: string;
  acceptedOrders: number;
  deliveredOrders: number;
  availableCashYuan: number;
  profitYuan: number;
  createdAt: string;
  updatedAt: string;
};

export type RoundCommandPayload =
  | { type: "CONFIRM_PRE"; stepId: "PRE01" | "PRE02" | "PRE03" }
  | { type: "START_ROUND" }
  | { type: "SUBMIT_OPS"; ops: DraftOp[]; eventInstanceId?: string }
  | { type: "CONFIRM_OBSERVE"; taskId: "OBS01" | "OBS02" | "REV01"; skip?: boolean }
  | { type: "ADVANCE_DAY" }
  | { type: "ADVANCE_NEXT_NODE" }
  | { type: "END_EARLY" }
  | { type: "RETRY_BASELINE" };

export type CommandExecutionOutcome = {
  httpStatus: number;
  ok: boolean;
  code: string;
  message: string;
  operationId: string;
  idempotentReplay: boolean;
  round: ClientRoundView | null;
};

export type ReceiptLookupResult = {
  found: boolean;
  operationId: string;
  receiptStatus?: "COMMITTED" | "REJECTED";
  resultCode?: string;
  message?: string;
  resultStateVersion?: number | null;
  round: ClientRoundView | null;
};

type StoredRoundRecord = {
  roundId: string;
  visitorId: string;
  lifecycle: RoundLifecycle;
  configVersion: string;
  engineVersion: string;
  schemaVersion: number;
  stateVersion: number;
  simState: SimState;
  baselineResult: BaselineComparisonResult | null;
  createdAt: string;
  updatedAt: string;
};

type StoredReceiptRecord = {
  roundId: string;
  operationId: string;
  commandType: string;
  payloadHash: string;
  expectedStateVersion: number;
  resultStateVersion: number | null;
  receiptStatus: "COMMITTED" | "REJECTED";
  resultCode: string;
  message: string;
  responseSnapshot: { ok: boolean; code: string; message: string };
  createdAt: string;
};

declare global {
  var __crossveilDevStore:
    | {
        rounds: Map<string, StoredRoundRecord>;
        receipts: Map<string, StoredReceiptRecord>;
      }
    | undefined;
}

function getDevStore() {
  if (!globalThis.__crossveilDevStore) {
    globalThis.__crossveilDevStore = {
      rounds: new Map(),
      receipts: new Map(),
    };
  }
  return globalThis.__crossveilDevStore;
}

export function getStorageMode(): "postgres" | "dev_memory" | "unconfigured_prod" {
  if (isPostgresConfigured()) return "postgres";
  if (process.env.NODE_ENV === "production") return "unconfigured_prod";
  return "dev_memory";
}

function assertStorageAvailable() {
  if (getStorageMode() === "unconfigured_prod") {
    throw new StoreError(
      503,
      "DB_NOT_CONFIGURED",
      "生产环境未配置 PostgreSQL。本地 Docker 使用 DATABASE_URL；云托管使用 CLOUDBASE_ENV_ID 与 CLOUDBASE_APIKEY。"
    );
  }
}

export class StoreError extends Error {
  httpStatus: number;
  code: string;

  constructor(httpStatus: number, code: string, message: string) {
    super(message);
    this.httpStatus = httpStatus;
    this.code = code;
  }
}

export function generateVisitorId(): string {
  return crypto.randomBytes(24).toString("hex");
}

export function isValidVisitorId(token: string | undefined | null): token is string {
  return typeof token === "string" && /^[a-f0-9]{32,96}$/i.test(token);
}

function generateRoundId(): string {
  return `rnd_${crypto.randomUUID().replace(/-/g, "").slice(0, 20)}`;
}

function hashPayload(command: RoundCommandPayload): string {
  return crypto.createHash("sha256").update(JSON.stringify(command)).digest("hex");
}

function toHistorySummary(rec: StoredRoundRecord): RoundHistorySummary {
  const s = rec.simState;
  const chMap = { M01: "自然流量", M02: "达人联盟", M03: "付费广告" } as const;
  return {
    roundId: rec.roundId,
    lifecycle: rec.lifecycle,
    day: s.day,
    completedDays: s.completedDays,
    settled: s.settled,
    early: s.early,
    channelName: s.channel ? chMap[s.channel] : "未选择",
    acceptedOrders: s.orders.length,
    deliveredOrders: deliveredQty(s),
    availableCashYuan: availableCash(s),
    profitYuan: profitCny(s),
    createdAt: rec.createdAt,
    updatedAt: rec.updatedAt,
  };
}

function validateVersionCompatibility(rec: StoredRoundRecord) {
  if (
    rec.schemaVersion !== 4 ||
    rec.configVersion !== CONFIG_VERSION ||
    !rec.simState ||
    typeof rec.simState.day !== "number"
  ) {
    throw new StoreError(
      409,
      "VERSION_INCOMPATIBLE",
      "该轮次存档版本与当前运行引擎不兼容，为保护账本真实性不执行静默升级，请新建轮次。"
    );
  }
}

function toClientView(rec: StoredRoundRecord, forceReadOnly = false): ClientRoundView {
  validateVersionCompatibility(rec);
  return buildClientRoundView({
    roundId: rec.roundId,
    stateVersion: rec.stateVersion,
    createdAt: rec.createdAt,
    updatedAt: rec.updatedAt,
    readOnly: forceReadOnly || rec.simState.settled,
    state: rec.simState,
    baselineComparison: rec.baselineResult,
  });
}

function computeBaselineSafely(state: SimState): BaselineComparisonResult {
  try {
    return buildBaselineComparison(state);
  } catch (err) {
    return {
      available: false,
      reason: `基准路线独立回放异常（${err instanceof Error ? err.message : "UNKNOWN"}），不影响本轮实际结算结果。`,
      alignedBoundary: {
        day: state.day,
        cursor: state.cursor,
        isNormalCompletion: state.lifecycle === "COMPLETED" && !state.early,
      },
      metrics: [],
      supplementary: [],
      unmetBreakdown: {
        user: {
          total:
            state.unmetByReason.qualification +
            state.unmetByReason.stockout +
            state.unmetByReason.orderCap +
            state.unmetByReason.cash,
          ...state.unmetByReason,
        },
        base: null,
      },
      trends: [],
      baselineDecisions: [],
    };
  }
}

function applyCommandToEngine(
  current: SimState,
  currentBaseline: BaselineComparisonResult | null,
  command: RoundCommandPayload
): {
  engineRes: EngineResult;
  nextBaseline: BaselineComparisonResult | null;
} {
  if (command.type === "RETRY_BASELINE") {
    if (!current.settled) {
      return {
        engineRes: {
          ok: false,
          code: "NOT_SETTLED",
          message: "本轮尚未结算结束，暂不能生成期末基准对比。",
          state: current,
        },
        nextBaseline: currentBaseline,
      };
    }
    const rebuilt = computeBaselineSafely(current);
    return {
      engineRes: {
        ok: true,
        code: "OK",
        message: rebuilt.available ? "基准路线独立回放已完成。" : (rebuilt.reason ?? "基准暂不可用"),
        state: clone(current),
      },
      nextBaseline: rebuilt,
    };
  }

  let res: EngineResult;
  switch (command.type) {
    case "CONFIRM_PRE":
      res = confirmPrepareStep(current, command.stepId);
      break;
    case "START_ROUND":
      res = startRoundFromPreparing(current);
      break;
    case "SUBMIT_OPS":
      res = submitOps(current, command.ops, { eventInstanceId: command.eventInstanceId });
      break;
    case "CONFIRM_OBSERVE":
      res = confirmObserve(current, command.taskId, Boolean(command.skip));
      break;
    case "ADVANCE_DAY":
      res = advanceDay(current);
      break;
    case "ADVANCE_NEXT_NODE":
      res = advanceToNextPublicNode(current);
      break;
    case "END_EARLY":
      res = endEarly(current);
      break;
    default:
      res = { ok: false, code: "UNKNOWN_COMMAND", message: "不支持的操作命令。", state: current };
  }

  if (!res.ok) {
    return { engineRes: res, nextBaseline: currentBaseline };
  }

  // 提交前必须通过财务与库存守恒校验（0 分误差）
  const conservation = verifyConservation(res.state);
  if (!conservation.ok) {
    throw new StoreError(
      500,
      "LEDGER_INVARIANT_FAILED",
      `引擎账本守恒校验未通过，已阻断持久化写入：${conservation.errors[0]}`
    );
  }

  let nextBaseline = currentBaseline;
  if (res.state.settled && !current.settled) {
    nextBaseline = computeBaselineSafely(res.state);
  }

  return { engineRes: res, nextBaseline };
}

function rowToStoredRecord(row: Record<string, unknown>): StoredRoundRecord {
  return {
    roundId: String(row.round_id),
    visitorId: String(row.visitor_id),
    lifecycle: row.lifecycle as RoundLifecycle,
    configVersion: String(row.config_version),
    engineVersion: String(row.engine_version),
    schemaVersion: Number(row.schema_version),
    stateVersion: Number(row.state_version),
    simState: row.sim_state as SimState,
    baselineResult: (row.baseline_result as BaselineComparisonResult | null) ?? null,
    createdAt: new Date(String(row.created_at)).toISOString(),
    updatedAt: new Date(String(row.updated_at)).toISOString(),
  };
}

// ==================== 公开仓储接口 ====================

export async function getVisitorRoundsOverview(visitorId: string): Promise<{
  storageMode: ReturnType<typeof getStorageMode>;
  activeRound: ClientRoundView | null;
  latestSettledRound: ClientRoundView | null;
  history: RoundHistorySummary[];
}> {
  assertStorageAvailable();
  const mode = getStorageMode();

  if (mode === "postgres") {
    await ensurePgSchema();
    const pool = { query: queryRows };
    const res = await pool.query(
      `SELECT * FROM cv_rounds WHERE visitor_id = $1 ORDER BY created_at DESC LIMIT 20`,
      [visitorId]
    );
    const records = res.rows.map(rowToStoredRecord);
    const activeRec = records.find((r) => r.lifecycle === "PREPARING" || r.lifecycle === "ACTIVE") ?? null;
    const latestSettledRec = records.find((r) => r.lifecycle === "COMPLETED" || r.lifecycle === "TERMINATED") ?? null;
    const history = records
      .filter((r) => r.lifecycle === "COMPLETED" || r.lifecycle === "TERMINATED")
      .map(toHistorySummary);
    return {
      storageMode: mode,
      activeRound: activeRec ? toClientView(activeRec) : null,
      latestSettledRound: latestSettledRec ? toClientView(latestSettledRec, true) : null,
      history,
    };
  }

  const dev = getDevStore();
  const records = [...dev.rounds.values()]
    .filter((r) => r.visitorId === visitorId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const activeRec = records.find((r) => r.lifecycle === "PREPARING" || r.lifecycle === "ACTIVE") ?? null;
  const latestSettledRec = records.find((r) => r.lifecycle === "COMPLETED" || r.lifecycle === "TERMINATED") ?? null;
  const history = records
    .filter((r) => r.lifecycle === "COMPLETED" || r.lifecycle === "TERMINATED")
    .map(toHistorySummary);

  return {
    storageMode: mode,
    activeRound: activeRec ? toClientView(activeRec) : null,
    latestSettledRound: latestSettledRec ? toClientView(latestSettledRec, true) : null,
    history,
  };
}

/**
 * 创建新的准备态（D00 PREPARING）轮次：
 * 若当前访客已有未结束轮次（PREPARING/ACTIVE），绝不静默覆盖，直接返回该现有轮次并提示。
 */
export async function createNewPreparingRound(visitorId: string): Promise<{
  created: boolean;
  message: string;
  round: ClientRoundView;
}> {
  assertStorageAvailable();
  const mode = getStorageMode();

  if (mode === "postgres") {
    try {
    return await withPgTransaction(async (client) => {
      const existing = await client.query(
        `SELECT * FROM cv_rounds
         WHERE visitor_id = $1 AND lifecycle IN ('PREPARING', 'ACTIVE')
         ORDER BY created_at DESC LIMIT 1
         FOR UPDATE`,
        [visitorId]
      );
      if (existing.rows.length > 0) {
        const rec = rowToStoredRecord(existing.rows[0]);
        return {
          created: false,
          message: "当前已有未结束的经营轮次，已为您恢复现有轮次（不静默覆盖）。",
          round: toClientView(rec),
        };
      }

      const roundId = generateRoundId();
      const simState = createPreparingState(TEST_CONFIG);
      const inserted = await client.query(
        `INSERT INTO cv_rounds (
           round_id, visitor_id, lifecycle, config_version, engine_version,
           schema_version, state_version, sim_state, baseline_result
         ) VALUES ($1, $2, $3, $4, $5, $6, 1, $7::jsonb, NULL)
         RETURNING *`,
        [
          roundId,
          visitorId,
          simState.lifecycle,
          CONFIG_VERSION,
          ENGINE_VERSION,
          simState.schemaVersion,
          JSON.stringify(simState),
        ]
      );
      const rec = rowToStoredRecord(inserted.rows[0]);
      return {
        created: true,
        message: "已创建新轮次准备档案（D00 准备阶段）。",
        round: toClientView(rec),
      };
    });
    } catch (err) {
      if (!isUniqueViolation(err)) throw err;
      const existing = await queryRows(
        `SELECT * FROM cv_rounds
         WHERE visitor_id = $1 AND lifecycle IN ('PREPARING', 'ACTIVE')
         ORDER BY created_at DESC LIMIT 1`,
        [visitorId]
      );
      if (existing.rows.length === 0) throw err;
      return {
        created: false,
        message: "当前已有未结束的经营轮次，已为您恢复现有轮次（不静默覆盖）。",
        round: toClientView(rowToStoredRecord(existing.rows[0])),
      };
    }
  }

  const dev = getDevStore();
  const existing = [...dev.rounds.values()].find(
    (r) => r.visitorId === visitorId && (r.lifecycle === "PREPARING" || r.lifecycle === "ACTIVE")
  );
  if (existing) {
    return {
      created: false,
      message: "当前已有未结束的经营轮次，已为您恢复现有轮次（不静默覆盖）。",
      round: toClientView(existing),
    };
  }
  const now = new Date().toISOString();
  const simState = createPreparingState(TEST_CONFIG);
  const rec: StoredRoundRecord = {
    roundId: generateRoundId(),
    visitorId,
    lifecycle: "PREPARING",
    configVersion: CONFIG_VERSION,
    engineVersion: ENGINE_VERSION,
    schemaVersion: simState.schemaVersion,
    stateVersion: 1,
    simState,
    baselineResult: null,
    createdAt: now,
    updatedAt: now,
  };
  dev.rounds.set(rec.roundId, rec);
  return {
    created: true,
    message: "已创建新轮次准备档案（D00 准备阶段）。",
    round: toClientView(rec),
  };
}

export async function getRoundForVisitor(
  roundId: string,
  visitorId: string
): Promise<ClientRoundView> {
  assertStorageAvailable();
  const mode = getStorageMode();

  if (mode === "postgres") {
    await ensurePgSchema();
    const pool = { query: queryRows };
    const res = await pool.query(`SELECT * FROM cv_rounds WHERE round_id = $1`, [roundId]);
    if (res.rows.length === 0) {
      throw new StoreError(404, "ROUND_NOT_FOUND", "未找到对应的经营轮次存档。");
    }
    const rec = rowToStoredRecord(res.rows[0]);
    if (rec.visitorId !== visitorId) {
      throw new StoreError(403, "FORBIDDEN", "无权访问其他访客会话的经营轮次。");
    }
    return toClientView(rec);
  }

  const rec = getDevStore().rounds.get(roundId);
  if (!rec) throw new StoreError(404, "ROUND_NOT_FOUND", "未找到对应的经营轮次存档。");
  if (rec.visitorId !== visitorId) {
    throw new StoreError(403, "FORBIDDEN", "无权访问其他访客会话的经营轮次。");
  }
  return toClientView(rec);
}

/**
 * 权威命令执行：事务 + 访客身份校验 + operationId 幂等回执 + stateVersion CAS 乐观锁 + append-only 快照
 */
export async function executeRoundCommand(params: {
  roundId: string;
  visitorId: string;
  operationId: string;
  expectedStateVersion: number;
  command: RoundCommandPayload;
}): Promise<CommandExecutionOutcome> {
  assertStorageAvailable();
  const { roundId, visitorId, operationId, expectedStateVersion, command } = params;

  if (!operationId || operationId.trim().length < 6 || operationId.length > 128) {
    throw new StoreError(400, "INVALID_OPERATION_ID", "缺少有效的唯一操作编号（operationId）。");
  }
  if (!Number.isInteger(expectedStateVersion) || expectedStateVersion < 1) {
    throw new StoreError(400, "INVALID_STATE_VERSION", "缺少有效的状态修订号（expectedStateVersion）。");
  }

  const payloadHash = hashPayload(command);
  const mode = getStorageMode();

  if (mode === "postgres") {
    return withPgTransaction(async (client) => {
      const roundRes = await client.query(
        `SELECT * FROM cv_rounds WHERE round_id = $1 FOR UPDATE`,
        [roundId]
      );
      if (roundRes.rows.length === 0) {
        throw new StoreError(404, "ROUND_NOT_FOUND", "未找到对应的经营轮次存档。");
      }
      const rec = rowToStoredRecord(roundRes.rows[0]);
      if (rec.visitorId !== visitorId) {
        throw new StoreError(403, "FORBIDDEN", "无权操作其他访客会话的经营轮次。");
      }
      validateVersionCompatibility(rec);

      // 1. 核查幂等回执
      const receiptRes = await client.query(
        `SELECT * FROM cv_operation_receipts WHERE round_id = $1 AND operation_id = $2`,
        [roundId, operationId]
      );
      if (receiptRes.rows.length > 0) {
        const existingReceipt = receiptRes.rows[0];
        if (String(existingReceipt.payload_hash) !== payloadHash) {
          throw new StoreError(
            409,
            "OPERATION_ID_PAYLOAD_MISMATCH",
            "同一操作编号（operationId）不可用于不同参数的请求，请生成新的操作确认。"
          );
        }
        const snap = existingReceipt.response_snapshot as { ok: boolean; code: string; message: string };
        return {
          httpStatus: snap.ok ? 200 : 400,
          ok: snap.ok,
          code: snap.code,
          message: snap.message,
          operationId,
          idempotentReplay: true,
          round: toClientView(rec),
        };
      }

      // 2. 乐观锁修订号校验
      if (rec.stateVersion !== expectedStateVersion) {
        return {
          httpStatus: 409,
          ok: false,
          code: "STATE_VERSION_CONFLICT",
          message: "经营状态已在其他标签页或早先请求中更新，旧确认已自动失效，请基于最新状态重新确认。",
          operationId,
          idempotentReplay: false,
          round: toClientView(rec),
        };
      }

      // 3. 引擎运算
      const prevSnapshotCount = rec.simState.cp03PreSnapshots.length;
      const hadD23 = Boolean(rec.simState.d23Snapshot);
      const hadD30 = Boolean(rec.simState.d30Snapshot);
      const { engineRes, nextBaseline } = applyCommandToEngine(
        rec.simState,
        rec.baselineResult,
        command
      );

      if (!engineRes.ok) {
        // 只有修订号仍是本次读取的值时才记录 REJECTED。云端没有跨请求事务，不能把旧版本的拒绝写到已经前进的轮次上。
        const snap = { ok: false, code: engineRes.code, message: engineRes.message };
        const rejected = await client.query(
          `SELECT cv_reject_round($1, $2, $3, $4, $5, $6, $7, $8::jsonb) AS accepted`,
          [
            roundId,
            expectedStateVersion,
            operationId,
            command.type,
            payloadHash,
            engineRes.code,
            engineRes.message,
            JSON.stringify(snap),
          ]
        );
        const accepted = rejected.rows[0]?.accepted;
        if (accepted !== true && accepted !== "true") {
          const latest = await client.query(`SELECT * FROM cv_rounds WHERE round_id = $1`, [roundId]);
          const latestRec = latest.rows[0] ? rowToStoredRecord(latest.rows[0]) : rec;
          return {
            httpStatus: 409,
            ok: false,
            code: "STATE_VERSION_CONFLICT",
            message: "经营状态已在其他标签页或早先请求中更新，旧确认已自动失效，请基于最新状态重新确认。",
            operationId,
            idempotentReplay: false,
            round: toClientView(latestRec),
          };
        }
        return {
          httpStatus: 400,
          ok: false,
          code: engineRes.code,
          message: engineRes.message,
          operationId,
          idempotentReplay: false,
          round: toClientView(rec),
        };
      }

      const nextState = engineRes.state;
      const nextVersion = rec.stateVersion + 1;
      const snapshots: Array<{ day: number; checkpoint: string; snapshot_data: unknown }> = [];
      for (const s of nextState.cp03PreSnapshots.slice(prevSnapshotCount)) {
        snapshots.push({ day: s.day, checkpoint: s.checkpoint, snapshot_data: s });
      }
      if (!hadD23 && nextState.d23Snapshot) {
        snapshots.push({
          day: nextState.d23Snapshot.day,
          checkpoint: "OBS02_D23",
          snapshot_data: nextState.d23Snapshot,
        });
      }
      if (!hadD30 && nextState.d30Snapshot) {
        snapshots.push({
          day: nextState.d30Snapshot.day,
          checkpoint: "SYS02_D30",
          snapshot_data: nextState.d30Snapshot,
        });
      }

      // 状态、快照和回执在同一个数据库函数里提交，避免云端多次请求只写下一半。
      const snap = { ok: true, code: engineRes.code, message: engineRes.message };
      const committed = await client.query(
        `SELECT cv_commit_round(
           $1, $2, $3, $4, $5::jsonb, $6::jsonb, $7::jsonb,
           $8, $9, $10, $11, $12, $13::jsonb
         ) AS result`,
        [
          roundId,
          expectedStateVersion,
          nextState.lifecycle,
          nextVersion,
          JSON.stringify(nextState),
          nextBaseline ? JSON.stringify(nextBaseline) : null,
          JSON.stringify(snapshots),
          operationId,
          command.type,
          payloadHash,
          engineRes.code,
          engineRes.message,
          JSON.stringify(snap),
        ]
      );
      const rawResult = committed.rows[0]?.result;
      const commitResult = (
        typeof rawResult === "string" ? JSON.parse(rawResult) : rawResult
      ) as { conflict?: boolean; round?: Record<string, unknown> } | undefined;
      if (!commitResult || commitResult.conflict || !commitResult.round) {
        const latest = await client.query(`SELECT * FROM cv_rounds WHERE round_id = $1`, [roundId]);
        const latestRec = latest.rows[0] ? rowToStoredRecord(latest.rows[0]) : rec;
        return {
          httpStatus: 409,
          ok: false,
          code: "STATE_VERSION_CONFLICT",
          message: "经营状态已在其他标签页或早先请求中更新，旧确认已自动失效，请基于最新状态重新确认。",
          operationId,
          idempotentReplay: false,
          round: toClientView(latestRec),
        };
      }
      const updatedRec = rowToStoredRecord(commitResult.round);

      return {
        httpStatus: 200,
        ok: true,
        code: engineRes.code,
        message: engineRes.message,
        operationId,
        idempotentReplay: false,
        round: toClientView(updatedRec),
      };
    });
  }

  // 开发态内存存储分支（保持完全相同的幂等回执与 stateVersion CAS 语义）
  const dev = getDevStore();
  const rec = dev.rounds.get(roundId);
  if (!rec) throw new StoreError(404, "ROUND_NOT_FOUND", "未找到对应的经营轮次存档。");
  if (rec.visitorId !== visitorId) {
    throw new StoreError(403, "FORBIDDEN", "无权操作其他访客会话的经营轮次。");
  }
  validateVersionCompatibility(rec);

  const receiptKey = `${roundId}::${operationId}`;
  const existingReceipt = dev.receipts.get(receiptKey);
  if (existingReceipt) {
    if (existingReceipt.payloadHash !== payloadHash) {
      throw new StoreError(
        409,
        "OPERATION_ID_PAYLOAD_MISMATCH",
        "同一操作编号（operationId）不可用于不同参数的请求，请生成新的操作确认。"
      );
    }
    return {
      httpStatus: existingReceipt.responseSnapshot.ok ? 200 : 400,
      ok: existingReceipt.responseSnapshot.ok,
      code: existingReceipt.responseSnapshot.code,
      message: existingReceipt.responseSnapshot.message,
      operationId,
      idempotentReplay: true,
      round: toClientView(rec),
    };
  }

  if (rec.stateVersion !== expectedStateVersion) {
    return {
      httpStatus: 409,
      ok: false,
      code: "STATE_VERSION_CONFLICT",
      message: "经营状态已在其他标签页或早先请求中更新，旧确认已自动失效，请基于最新状态重新确认。",
      operationId,
      idempotentReplay: false,
      round: toClientView(rec),
    };
  }

  const { engineRes, nextBaseline } = applyCommandToEngine(
    rec.simState,
    rec.baselineResult,
    command
  );
  const now = new Date().toISOString();

  if (!engineRes.ok) {
    dev.receipts.set(receiptKey, {
      roundId,
      operationId,
      commandType: command.type,
      payloadHash,
      expectedStateVersion,
      resultStateVersion: rec.stateVersion,
      receiptStatus: "REJECTED",
      resultCode: engineRes.code,
      message: engineRes.message,
      responseSnapshot: { ok: false, code: engineRes.code, message: engineRes.message },
      createdAt: now,
    });
    return {
      httpStatus: 400,
      ok: false,
      code: engineRes.code,
      message: engineRes.message,
      operationId,
      idempotentReplay: false,
      round: toClientView(rec),
    };
  }

  rec.simState = engineRes.state;
  rec.lifecycle = engineRes.state.lifecycle;
  rec.baselineResult = nextBaseline;
  rec.stateVersion += 1;
  rec.updatedAt = now;

  dev.receipts.set(receiptKey, {
    roundId,
    operationId,
    commandType: command.type,
    payloadHash,
    expectedStateVersion,
    resultStateVersion: rec.stateVersion,
    receiptStatus: "COMMITTED",
    resultCode: engineRes.code,
    message: engineRes.message,
    responseSnapshot: { ok: true, code: engineRes.code, message: engineRes.message },
    createdAt: now,
  });

  return {
    httpStatus: 200,
    ok: true,
    code: engineRes.code,
    message: engineRes.message,
    operationId,
    idempotentReplay: false,
    round: toClientView(rec),
  };
}

/** UNKNOWN_OUTCOME 客户端对账：查询指定 operationId 是否已在服务端提交 */
export async function lookupOperationReceipt(params: {
  roundId: string;
  visitorId: string;
  operationId: string;
}): Promise<ReceiptLookupResult> {
  assertStorageAvailable();
  const { roundId, visitorId, operationId } = params;
  const mode = getStorageMode();

  if (mode === "postgres") {
    await ensurePgSchema();
    const pool = { query: queryRows };
    const roundRes = await pool.query(`SELECT * FROM cv_rounds WHERE round_id = $1`, [roundId]);
    if (roundRes.rows.length === 0) {
      throw new StoreError(404, "ROUND_NOT_FOUND", "未找到对应的经营轮次存档。");
    }
    const rec = rowToStoredRecord(roundRes.rows[0]);
    if (rec.visitorId !== visitorId) {
      throw new StoreError(403, "FORBIDDEN", "无权访问该经营轮次。");
    }
    const receiptRes = await pool.query(
      `SELECT * FROM cv_operation_receipts WHERE round_id = $1 AND operation_id = $2`,
      [roundId, operationId]
    );
    if (receiptRes.rows.length === 0) {
      return { found: false, operationId, round: toClientView(rec) };
    }
    const r = receiptRes.rows[0];
    return {
      found: true,
      operationId,
      receiptStatus: r.receipt_status as "COMMITTED" | "REJECTED",
      resultCode: String(r.result_code),
      message: String(r.message),
      resultStateVersion: r.result_state_version !== null ? Number(r.result_state_version) : null,
      round: toClientView(rec),
    };
  }

  const dev = getDevStore();
  const rec = dev.rounds.get(roundId);
  if (!rec) throw new StoreError(404, "ROUND_NOT_FOUND", "未找到对应的经营轮次存档。");
  if (rec.visitorId !== visitorId) {
    throw new StoreError(403, "FORBIDDEN", "无权访问该经营轮次。");
  }
  const receipt = dev.receipts.get(`${roundId}::${operationId}`);
  if (!receipt) {
    return { found: false, operationId, round: toClientView(rec) };
  }
  return {
    found: true,
    operationId,
    receiptStatus: receipt.receiptStatus,
    resultCode: receipt.resultCode,
    message: receipt.message,
    resultStateVersion: receipt.resultStateVersion,
    round: toClientView(rec),
  };
}

/** 为 AI 队友提供的安全可见状态投影获取方法（支持同会话访客或配置了 AI_INTERNAL_TOKEN 的服务端内部读取） */
export async function getAiSnapshotForRound(params: {
  roundId: string;
  visitorId: string | null;
  internalTokenHeader: string | null;
}) {
  assertStorageAvailable();
  const expectedInternalToken = process.env.AI_INTERNAL_TOKEN?.trim();
  const isTrustedInternal =
    Boolean(expectedInternalToken) &&
    Boolean(params.internalTokenHeader) &&
    params.internalTokenHeader === expectedInternalToken;

  const mode = getStorageMode();
  let rec: StoredRoundRecord | undefined;

  if (mode === "postgres") {
    await ensurePgSchema();
    const pool = { query: queryRows };
    const res = await pool.query(`SELECT * FROM cv_rounds WHERE round_id = $1`, [params.roundId]);
    if (res.rows.length > 0) rec = rowToStoredRecord(res.rows[0]);
  } else {
    rec = getDevStore().rounds.get(params.roundId);
  }

  if (!rec) {
    throw new StoreError(404, "ROUND_NOT_FOUND", "未找到对应的经营轮次存档。");
  }
  if (!isTrustedInternal && rec.visitorId !== params.visitorId) {
    throw new StoreError(403, "FORBIDDEN", "无权读取该轮次的可见快照。");
  }

  const view = toClientView(rec);
  return buildAiVisibleSnapshot(view, rec.simState);
}
