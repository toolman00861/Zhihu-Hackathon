import {
  CHANNELS,
  emptyQty,
  SKU_IDS,
  TEST_CONFIG,
  tierBareCostFen,
  tierLandedCostFen,
  type ChannelId,
  type SimConfig,
  type SkuId,
} from "./test-params";

export type Qty = Record<SkuId, number>;

export type RoundLifecycle = "PREPARING" | "ACTIVE" | "COMPLETED" | "TERMINATED";

export type CheckpointCursor =
  | "D00"
  | "CP01_PRE"
  | "CP01_POST"
  | "CP02_PRE"
  | "CP02_POST"
  | "CP03_PRE"
  | "CP03_POST";

export type TaskId =
  | "PRE01"
  | "PRE02"
  | "PRE03"
  | "D01"
  | "SYS01"
  | "D02"
  | "OBS01"
  | "D03"
  | "EVT-01"
  | "OBS02"
  | "SYS02"
  | "REV01";

export type TaskStatusCode =
  | "NOT_STARTED"
  | "PENDING"
  | "PROCESSING"
  | "COMPLETED"
  | "EXCEPTION"
  | "SKIPPED";

export type TaskStatus = "未开始" | "待处理" | "处理中" | "已完成" | "异常" | "已跳过";

export const TASK_STATUS_LABEL: Record<TaskStatusCode, TaskStatus> = {
  NOT_STARTED: "未开始",
  PENDING: "待处理",
  PROCESSING: "处理中",
  COMPLETED: "已完成",
  EXCEPTION: "异常",
  SKIPPED: "已跳过",
};

export type Purchase = {
  id: string;
  batchIndex: number;
  day: number;
  qty: Qty;
  totalQty: number;
  bareUnitCostFen: number;
  landedUnitCostFen: number;
  spendFen: number;
  skuCostFen: Qty;
  arriveDay: number;
  arrivedDay?: number;
  status: "在途" | "已到货";
  isFirstPurchase: boolean;
};

export type OrderStatus = "待发货" | "已发货" | "已交付" | "已回款" | "发货前取消";
export type OrderSourceChannel = "M01" | "M02" | "M03";
export type DemandSource = "natural" | "paid";

export type Order = {
  id: string;
  n: number;
  day: number;
  sku: SkuId;
  source: DemandSource;
  sourceChannel: OrderSourceChannel;
  isExternal: boolean;
  grossFen: number;
  lockedFulfillFen: number;
  status: OrderStatus;
  shipDay?: number;
  deliverDay?: number;
  payoutDay?: number;
  cancelledDay?: number;
  cogsFen?: number;
  platformFeeFen?: number;
  commissionFen?: number;
  receivableFen?: number;
};

export type UnmetReasons = {
  qualification: number;
  stockout: number;
  orderCap: number;
  cash: number;
};

export type DailyDemandRecord = {
  day: number;
  naturalBySku: Qty;
  externalBySku: Qty;
  paidBySku: Qty;
  plannedAdSpendFen: number;
  actualAdSpendFen: number;
  adSkippedReason: "NONE" | "M01_OR_UNSET" | "PAUSED" | "BUDGET_EXHAUSTED" | "INSUFFICIENT_CASH";
  generatedTotal: number;
  acceptedTotal: number;
  acceptedPaid: number;
  unmetByReason: UnmetReasons;
};

export type PendingDemandQueues = {
  day: number;
  /** 固定六组待处理队列：0=01自然+外部, 1=01付费, 2=02自然+外部, 3=02付费, 4=03自然+外部, 5=03付费 */
  groups: {
    sku: SkuId;
    groupType: "natural_ext" | "paid";
    items: { sku: SkuId; sourceChannel: OrderSourceChannel; isExternal: boolean }[];
  }[];
};

export type EventCode = "EV-M01" | "EV-D01";

export type EventInstance = {
  instanceId: string;
  eventCode: EventCode;
  taskId: "D03" | "EVT-01";
  triggerDay: number;
  triggerCheckpoint: "CP02_PRE" | "CP03_PRE";
  cycleNumber: number;
  status: "ACTIVE" | "RESOLVED";
  title: string;
  summary: string;
  triggerSnapshot: {
    availableCashFen: number;
    pendingShipOrders: number;
    nextDayShipCapacity: number;
    sellableBySku: Qty;
    inboundBySku: Qty;
    pendingDemandTotal: number;
    currentOrderCap: number | null;
    channel: ChannelId | null;
    budgetTotalFen: number;
    marketingSpendFen: number;
    paused: boolean;
  };
  resolvedDay?: number;
  resolvedOps?: string[];
  resolutionSummary?: string;
};

export type RiskCode = "RISK-01" | "RISK-02" | "RISK-03" | "RISK-04" | "RISK-05";

export type RiskRecord = {
  id: string;
  code: RiskCode;
  category: "库存风险" | "资金风险" | "积压风险" | "营销风险" | "期末占用风险";
  level: "high" | "medium" | "info";
  active: boolean;
  firstDay: number;
  updatedDay: number;
  resolvedDay?: number;
  sku?: SkuId;
  title: string;
  detail: string;
  estimatedClearDays?: number | null;
  mergedWithEventId?: string;
};

export type DailySnapshot = {
  day: number;
  checkpoint: CheckpointCursor;
  cashFen: number;
  fulfillReserveFen: number;
  availableCashFen: number;
  depositFen: number;
  inboundAssetFen: number;
  warehouseAssetFen: number;
  shippedUndeliveredAssetFen: number;
  receivableFen: number;
  totalAssetsFen: number;
  netAssetsFen: number;
  cumulativeGmvFen: number;
  netGmvFen: number;
  revenueFen: number;
  cogsFen: number;
  prepFeeFen: number;
  marketingSpendFen: number;
  platformFeeFen: number;
  commissionFen: number;
  fulfillmentFen: number;
  profitFen: number;
  acceptedOrders: number;
  cancelledOrders: number;
  pendingShipOrders: number;
  shippedInTransitOrders: number;
  deliveredOrders: number;
  collectedOrders: number;
  onHandTotal: number;
  reservedTotal?: number;
  nonSellableTotal?: number;
  sellableTotal: number;
  inboundTotal: number;
  onHandBySku?: Qty;
  reservedBySku?: Qty;
  sellableBySku?: Qty;
  inboundBySku?: Qty;
  nonSellableBySku?: Qty;
  warehouseCostPoolFenBySku?: Qty;
  avgUnitCostFenBySku?: Record<SkuId, number | null>;
};

export type Decision = {
  id: string;
  day: number;
  checkpoint: CheckpointCursor;
  opCodes: string[];
  title: string;
  before: string;
  after: string;
  eventInstanceId?: string;
};

export type SimMessage = {
  id: string;
  day: number;
  checkpoint: CheckpointCursor;
  from: string;
  kind: "通知" | "风险" | "商业" | "事件";
  text: string;
};

export type DraftOp =
  | { op: "OP01"; qty: Qty }
  | { op: "OP02"; qty: Qty }
  | { op: "OP03"; channel: ChannelId; budgetYuan: number; focus: SkuId[] }
  | { op: "OP04"; budgetYuan: number; resume: boolean }
  | { op: "OP05" }
  | { op: "OP06"; focus: SkuId[] }
  | { op: "OP07"; cap: number | null }
  | { op: "OP08" };

export type SimState = {
  schemaVersion: 4;
  config: SimConfig;
  lifecycle: RoundLifecycle;
  day: number; // D00 = 0, D01..D30 = 1..30
  completedDays: number; // 已完整跑完 CP03 的经营天数 (0..30)
  cursor: CheckpointCursor;
  settled: boolean;
  early: boolean;
  fastForwardTargetDay: number | null;
  executedSteps: string[]; // 幂等自动步骤记录，如 "D1:CP01", "D1:CP02", "D1:CP03"

  // 权威整数分财务账本
  openingFundsFen: number;
  prepFeeFen: number;
  depositFen: number;
  cashFen: number;
  fulfillReserveFen: number;
  marketingSpendFen: number;
  committedMarketingFen: number; // 不可撤销未付承诺 K（TEST-V1 为 0）
  budgetTotalFen: number;
  cumulativeGmvFen: number;
  netGmvFen: number;
  revenueFen: number;
  platformFeeFen: number;
  commissionFen: number;
  cogsFen: number;
  fulfillmentFen: number;
  collectedFen: number;
  receivableFen: number;

  // 营销与接单策略状态
  salesQualified: boolean;
  channel: ChannelId | null;
  paused: boolean;
  focus: SkuId[];
  orderCap: number | null; // null = 不限
  strategyOrderCap: number | null; // 独立持续策略限单（与 EV-D01 临时暂停分离）
  evD01PrePauseCap: number | null | undefined; // EV-D01 触发前保存的 cap
  acceptedTodayDay: number;
  acceptedTodayCount: number;

  // 逐 SKU 库存与精确成本池（分）
  onHand: Qty;
  reserved: Qty;
  inbound: Qty;
  nonSellable: Qty; // TEST-V1 为 0
  warehouseCostPoolFen: Qty; // 仓内成本池 V（含预留）

  // 需求与统计
  pendingDemand: PendingDemandQueues | null;
  generatedDemandTotal: number;
  generatedPaidDemandTotal: number;
  processedDemandTotal: number;
  unmetByReason: UnmetReasons;
  dailyHistory: DailyDemandRecord[];

  // 业务单据与事件/风险/快照
  purchases: Purchase[];
  orders: Order[];
  confirmedCancelOrderIds: string[];
  tasks: Record<TaskId, TaskStatusCode>;
  events: EventInstance[];
  activeEventId: string | null;
  riskCycleActive: boolean;
  riskCycleCount: number;
  evD01TriggerCount: number;
  risks: RiskRecord[];
  cp03PreSnapshots: DailySnapshot[];
  d23Snapshot: DailySnapshot | null;
  d30Snapshot: DailySnapshot | null;
  decisions: Decision[];
  messages: SimMessage[];
  seq: number;
};

export type EngineResult = {
  ok: boolean;
  code: string;
  message: string;
  state: SimState;
  interruptedByEvent?: EventInstance | null;
};

export type PurchasePreview = {
  ok: boolean;
  errors: string[];
  total: number;
  bareUnitCostYuan: number;
  landedUnitCostYuan: number;
  spendFen: number;
  spendCny: number;
  skuCostFen: Qty;
  arriveDay: number;
  kind: "首次采购" | "追加采购";
};

export const TASK_ORDER: TaskId[] = [
  "PRE01",
  "PRE02",
  "PRE03",
  "D01",
  "SYS01",
  "D02",
  "OBS01",
  "D03",
  "EVT-01",
  "OBS02",
  "SYS02",
  "REV01",
];

export const TASK_DEFS: Record<
  TaskId,
  {
    title: string;
    gate: "START" | "TIME" | "RESULT" | "NONE";
    brief: string;
  }
> = {
  PRE01: {
    title: "理解案例背景",
    gate: "START",
    brief: "阅读并确认 Demo001 合成跨境试销背景、30 日周期与决策目标。",
  },
  PRE02: {
    title: "确认商品与供应条件",
    gate: "START",
    brief: "确认固定 1 SPU / 3 色号唇釉、MOQ、阶梯含到仓单价与 5 日交期。",
  },
  PRE03: {
    title: "确认资金、合规与模拟性质",
    gate: "START",
    brief: "确认 ¥12,000 初始资金结构（含准备费 ¥1,500 与受限保证金 ¥500）及 TEST-V1 模拟边界。",
  },
  D01: {
    title: "首次采购决策",
    gate: "TIME",
    brief: "第 1 天必须完成正数首次采购（整单 300–1200 支，允许混批及单色为 0），到仓前不可售。",
  },
  SYS01: {
    title: "首批采购入库",
    gate: "NONE",
    brief: "首次采购批次实际到货入库后由系统自动完成，不阻塞时间推进。",
  },
  D02: {
    title: "首次营销路线决策",
    gate: "TIME",
    brief: "第 8 天在自然流量（M01）、达人联盟（M02）、付费广告（M03）中选定其一，付费渠道不可中途互换。",
  },
  OBS01: {
    title: "销售表现公开观察",
    gate: "NONE",
    brief: "第 13 天公开观察节点，核查承接、未满足需求与各色号库存；越过未确认将自动记为已跳过。",
  },
  D03: {
    title: "主线市场突发事件",
    gate: "TIME",
    brief: "市场需求突发波动时触发，需明确提交合法应对组合或确认保持现状后方可继续接单。",
  },
  "EVT-01": {
    title: "动态履约积压重大事件",
    gate: "TIME",
    brief: "日末待发货积压超过次日发货能力时触发，需作出限单/控流应对或明确承担风险。",
  },
  OBS02: {
    title: "履约与资金周转观察",
    gate: "NONE",
    brief: "第 23 天公开观察节点，核查有效交付、平台待结算款与期末库存占用；越过未确认将记为已跳过。",
  },
  SYS02: {
    title: "经营期末结算冻结",
    gate: "RESULT",
    brief: "第 30 天完成当日全部业务或提前结束时冻结实际经营账本。",
  },
  REV01: {
    title: "结果复盘确认",
    gate: "NONE",
    brief: "结算后查看 18 项基准对比指标与决策过程，可选确认或跳过，不改动经营账本。",
  },
};

export const GUIDE_STAGES = [
  { code: "S01", label: "准备" },
  { code: "S02", label: "采购" },
  { code: "S03", label: "营销" },
  { code: "S04", label: "销售观察" },
  { code: "S05", label: "履约调整" },
  { code: "S06", label: "结算复盘" },
] as const;

// ==================== 十进制整数分精确运算工具 ====================

/** 非负整数比值十进制 ROUND_HALF_UP：round(numerator / denominator) */
export function roundHalfUpDiv(numerator: number, denominator: number): number {
  if (denominator <= 0) throw new Error("denominator must be positive");
  if (numerator >= 0) {
    return Math.floor((numerator * 2 + denominator) / (denominator * 2));
  }
  const abs = Math.abs(numerator);
  return -Math.floor((abs * 2 + denominator) / (denominator * 2));
}

/** 元转整数分（十进制 ROUND_HALF_UP，避免浮点尾差） */
export function yuanToFen(yuan: number): number {
  if (!Number.isFinite(yuan)) return Number.NaN;
  const sign = yuan < 0 ? -1 : 1;
  const str = Math.abs(yuan).toFixed(6);
  const [intPart, decPart = "0"] = str.split(".");
  const micro = Number(intPart) * 1_000_000 + Number(decPart.padEnd(6, "0").slice(0, 6));
  return sign * roundHalfUpDiv(micro, 10_000);
}

/** 整数分转两位小数元 */
export function fenToYuan(fen: number): number {
  return Number((fen / 100).toFixed(2));
}

export function unitGrossFen(config: SimConfig = TEST_CONFIG): number {
  return roundHalfUpDiv(config.priceThb * 100 * config.fxNum, config.fxDen);
}

export function unitPlatformFeeFen(grossFen: number, config: SimConfig = TEST_CONFIG): number {
  return roundHalfUpDiv(grossFen * config.platformRateNum, config.platformRateDen);
}

export function unitM02CommissionFen(grossFen: number): number {
  return roundHalfUpDiv(
    grossFen * CHANNELS.M02.commissionNum,
    CHANNELS.M02.commissionDen
  );
}

/**
 * 最大余数法整数分配（共同资本化成本分摊 & 全/多 SKU 营销潜需分配共用）
 * 基础分配 floor(total * w_i / sumW)，剩余按余数降序、平手按固定 SKU ID 升序（01 < 02 < 03）各 +1
 */
export function largestRemainderAllocate(
  total: number,
  targetSkus: readonly SkuId[],
  weights: Record<SkuId, number>
): Qty {
  const result = emptyQty();
  if (total <= 0 || targetSkus.length === 0) return result;
  const validSkus = SKU_IDS.filter((sku) => targetSkus.includes(sku) && weights[sku] > 0);
  if (validSkus.length === 0) return result;
  const sumW = validSkus.reduce((acc, sku) => acc + weights[sku], 0);
  if (sumW <= 0) return result;

  let allocated = 0;
  const remainders: { sku: SkuId; rem: number }[] = [];
  for (const sku of validSkus) {
    const prod = total * weights[sku];
    const base = Math.floor(prod / sumW);
    const rem = prod % sumW;
    result[sku] = base;
    allocated += base;
    remainders.push({ sku, rem });
  }
  const left = total - allocated;
  remainders.sort((a, b) => {
    if (b.rem !== a.rem) return b.rem - a.rem;
    return a.sku.localeCompare(b.sku);
  });
  for (let i = 0; i < left; i += 1) {
    result[remainders[i].sku] += 1;
  }
  return result;
}

export function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function nextId(state: SimState, prefix: string): string {
  state.seq += 1;
  return `${prefix}-${state.seq}`;
}

function addMessage(
  state: SimState,
  from: string,
  kind: SimMessage["kind"],
  text: string
) {
  state.messages.unshift({
    id: nextId(state, "msg"),
    day: state.day,
    checkpoint: state.cursor,
    from,
    kind,
    text,
  });
  if (state.messages.length > 80) state.messages.length = 80;
}

function addDecision(
  state: SimState,
  opCodes: string[],
  title: string,
  before: string,
  after: string,
  eventInstanceId?: string
) {
  state.decisions.push({
    id: nextId(state, "dec"),
    day: state.day,
    checkpoint: state.cursor,
    opCodes,
    title,
    before,
    after,
    eventInstanceId,
  });
}

// ==================== 初始化与准备态（D00 → D01） ====================

function initialTasksPreparing(): Record<TaskId, TaskStatusCode> {
  return {
    PRE01: "PENDING",
    PRE02: "NOT_STARTED",
    PRE03: "NOT_STARTED",
    D01: "NOT_STARTED",
    SYS01: "NOT_STARTED",
    D02: "NOT_STARTED",
    OBS01: "NOT_STARTED",
    D03: "NOT_STARTED",
    "EVT-01": "NOT_STARTED",
    OBS02: "NOT_STARTED",
    SYS02: "NOT_STARTED",
    REV01: "NOT_STARTED",
  };
}

/** 创建 D00 准备态轮次（无任何现金/损益入账） */
export function createPreparingState(config: SimConfig = TEST_CONFIG): SimState {
  return {
    schemaVersion: 4,
    config: clone(config),
    lifecycle: "PREPARING",
    day: 0,
    completedDays: 0,
    cursor: "D00",
    settled: false,
    early: false,
    fastForwardTargetDay: null,
    executedSteps: [],

    openingFundsFen: 0,
    prepFeeFen: 0,
    depositFen: 0,
    cashFen: 0,
    fulfillReserveFen: 0,
    marketingSpendFen: 0,
    committedMarketingFen: 0,
    budgetTotalFen: 0,
    cumulativeGmvFen: 0,
    netGmvFen: 0,
    revenueFen: 0,
    platformFeeFen: 0,
    commissionFen: 0,
    cogsFen: 0,
    fulfillmentFen: 0,
    collectedFen: 0,
    receivableFen: 0,

    salesQualified: true,
    channel: null,
    paused: false,
    focus: [...SKU_IDS],
    orderCap: config.defaultOrderCap,
    strategyOrderCap: config.defaultOrderCap,
    evD01PrePauseCap: undefined,
    acceptedTodayDay: 0,
    acceptedTodayCount: 0,

    onHand: emptyQty(),
    reserved: emptyQty(),
    inbound: emptyQty(),
    nonSellable: emptyQty(),
    warehouseCostPoolFen: emptyQty(),

    pendingDemand: null,
    generatedDemandTotal: 0,
    generatedPaidDemandTotal: 0,
    processedDemandTotal: 0,
    unmetByReason: { qualification: 0, stockout: 0, orderCap: 0, cash: 0 },
    dailyHistory: [],

    purchases: [],
    orders: [],
    confirmedCancelOrderIds: [],
    tasks: initialTasksPreparing(),
    events: [],
    activeEventId: null,
    riskCycleActive: false,
    riskCycleCount: 0,
    evD01TriggerCount: 0,
    risks: [],
    cp03PreSnapshots: [],
    d23Snapshot: null,
    d30Snapshot: null,
    decisions: [],
    messages: [],
    seq: 1,
  };
}

/** 按顺序确认准备项 PRE01 → PRE02 → PRE03 */
export function confirmPrepareStep(
  state: SimState,
  stepId: "PRE01" | "PRE02" | "PRE03"
): EngineResult {
  if (state.lifecycle !== "PREPARING" || state.day !== 0) {
    return { ok: false, code: "NOT_IN_PREPARING", message: "当前不在准备阶段。", state };
  }
  if (state.tasks[stepId] === "COMPLETED") {
    return { ok: true, code: "ALREADY_CONFIRMED", message: `${TASK_DEFS[stepId].title}已确认。`, state };
  }
  if (stepId === "PRE02" && state.tasks.PRE01 !== "COMPLETED") {
    return { ok: false, code: "PRE_ORDER_VIOLATION", message: "请先确认「理解案例背景」（PRE01）。", state };
  }
  if (stepId === "PRE03" && state.tasks.PRE02 !== "COMPLETED") {
    return { ok: false, code: "PRE_ORDER_VIOLATION", message: "请先确认「商品与供应条件」（PRE02）。", state };
  }

  const next = clone(state);
  next.tasks[stepId] = "COMPLETED";
  if (stepId === "PRE01") next.tasks.PRE02 = "PENDING";
  if (stepId === "PRE02") next.tasks.PRE03 = "PENDING";
  addDecision(next, [stepId], TASK_DEFS[stepId].title, "待确认", "已确认");
  return {
    ok: true,
    code: "OK",
    message: `${TASK_DEFS[stepId].title}已确认。`,
    state: next,
  };
}

/** 正式开始经营：要求 PRE01–03 全部完成，原子初始化账本并进入 D01 CP01_PRE */
export function startRoundFromPreparing(state: SimState): EngineResult {
  if (state.lifecycle !== "PREPARING" || state.day !== 0) {
    return { ok: false, code: "ALREADY_STARTED", message: "本轮已开始或已结束，不能重复初始化。", state };
  }
  if (
    state.tasks.PRE01 !== "COMPLETED" ||
    state.tasks.PRE02 !== "COMPLETED" ||
    state.tasks.PRE03 !== "COMPLETED"
  ) {
    return { ok: false, code: "PRE_INCOMPLETE", message: "请先按顺序完成三项案例准备确认（PRE01–PRE03）。", state };
  }

  const next = clone(state);
  const cfg = next.config;
  next.lifecycle = "ACTIVE";
  next.day = 1;
  next.completedDays = 0;
  next.openingFundsFen = cfg.openingFundsFen;
  next.prepFeeFen = cfg.prepFeeFen;
  next.depositFen = cfg.depositFen;
  next.cashFen = cfg.openingCashFen; // 12000 - 1500 - 500 = 10000，不可再次扣 500

  addDecision(
    next,
    ["START"],
    "正式开始经营（原子初始化）",
    "D00 准备态（无账本记录）",
    `初始投入 ¥${fenToYuan(cfg.openingFundsFen).toFixed(2)}，准备费 ¥${fenToYuan(cfg.prepFeeFen).toFixed(2)} 计损益，受限保证金 ¥${fenToYuan(cfg.depositFen).toFixed(2)}，初始可用现金 ¥${fenToYuan(cfg.openingCashFen).toFixed(2)}`
  );
  addMessage(
    next,
    "系统",
    "通知",
    `已进入第 1 天（${cfg.nature}）。准备费 ¥1,500.00 已计入经营费用，保证金 ¥500.00 列为受限资产，当前可用现金 ¥10,000.00。请先完成首次采购（D01）。`
  );

  enterDayCP01(next, 1);
  return { ok: true, code: "OK", message: "经营已正式开始，进入第 1 天。", state: next };
}

/** 快捷创建已完成准备并进入 D01 的初始状态（供回归测试与脚本直接调用） */
export function createInitial(config: SimConfig = TEST_CONFIG): SimState {
  let s = createPreparingState(config);
  s = confirmPrepareStep(s, "PRE01").state;
  s = confirmPrepareStep(s, "PRE02").state;
  s = confirmPrepareStep(s, "PRE03").state;
  return startRoundFromPreparing(s).state;
}

// ==================== 财务、库存与守恒派生查询 ====================

export function availableCashFen(state: SimState): number {
  return state.cashFen - state.fulfillReserveFen;
}

export function availableCash(state: SimState): number {
  return fenToYuan(availableCashFen(state));
}

export function sellable(state: SimState, sku: SkuId): number {
  return state.onHand[sku] - state.reserved[sku] - state.nonSellable[sku];
}

export function inboundAssetFen(state: SimState): number {
  return state.purchases.reduce(
    (sum, p) => (p.status === "在途" ? sum + p.spendFen : sum),
    0
  );
}

export function warehouseAssetFen(state: SimState): number {
  return SKU_IDS.reduce((sum, sku) => sum + state.warehouseCostPoolFen[sku], 0);
}

export function shippedUndeliveredAssetFen(state: SimState): number {
  return state.orders.reduce(
    (sum, o) => (o.status === "已发货" ? sum + (o.cogsFen ?? 0) : sum),
    0
  );
}

export function totalAssetsFen(state: SimState): number {
  if (state.lifecycle === "PREPARING" && state.day === 0) return 0;
  return (
    state.cashFen +
    inboundAssetFen(state) +
    warehouseAssetFen(state) +
    shippedUndeliveredAssetFen(state) +
    state.receivableFen +
    state.depositFen
  );
}

export function netAssetsFen(state: SimState): number {
  // TEST-V1 无分期/赊购/额外负债
  return totalAssetsFen(state);
}

export function grossMarginFen(state: SimState): number {
  return state.revenueFen - state.cogsFen;
}

export function profitFen(state: SimState): number {
  if (state.lifecycle === "PREPARING" && state.day === 0) return 0;
  return (
    state.revenueFen -
    state.cogsFen -
    state.prepFeeFen -
    state.marketingSpendFen -
    state.platformFeeFen -
    state.commissionFen -
    state.fulfillmentFen
  );
}

export function profitCny(state: SimState): number {
  return fenToYuan(profitFen(state));
}

export function recognizedCny(state: SimState): number {
  return fenToYuan(state.revenueFen);
}

export function pendingQty(state: SimState, sku?: SkuId): number {
  return state.orders.reduce((sum, o) => {
    if (o.status !== "待发货") return sum;
    if (sku && o.sku !== sku) return sum;
    return sum + 1;
  }, 0);
}

export function shippedInTransitQty(state: SimState, sku?: SkuId): number {
  return state.orders.reduce((sum, o) => {
    if (o.status !== "已发货") return sum;
    if (sku && o.sku !== sku) return sum;
    return sum + 1;
  }, 0);
}

export function deliveredQty(state: SimState, sku?: SkuId): number {
  return state.orders.reduce((sum, o) => {
    if (o.status !== "已交付" && o.status !== "已回款") return sum;
    if (sku && o.sku !== sku) return sum;
    return sum + 1;
  }, 0);
}

export function collectedQty(state: SimState): number {
  return state.orders.reduce((sum, o) => (o.status === "已回款" ? sum + 1 : sum), 0);
}

export function cancelledPreShipQty(state: SimState): number {
  return state.orders.reduce((sum, o) => (o.status === "发货前取消" ? sum + 1 : sum), 0);
}

export function totalPurchasedUnits(state: SimState, sku?: SkuId): number {
  return state.purchases.reduce((sum, p) => {
    if (sku) return sum + p.qty[sku];
    return sum + p.totalQty;
  }, 0);
}

export function purchaseSpendFen(state: SimState): number {
  return state.purchases.reduce((sum, p) => sum + p.spendFen, 0);
}

export function pendingDemandCount(state: SimState): number {
  if (!state.pendingDemand) return 0;
  return state.pendingDemand.groups.reduce((sum, g) => sum + g.items.length, 0);
}

export function activeEvent(state: SimState): EventInstance | null {
  if (!state.activeEventId) return null;
  return state.events.find((e) => e.instanceId === state.activeEventId && e.status === "ACTIVE") ?? null;
}

/** 核算《经营计算说明》第 6 节全部财务与数量守恒定律（差额必须精确为 0 分 / 0 件） */
export function verifyConservation(state: SimState): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (state.lifecycle === "PREPARING" && state.day === 0) {
    if (state.cashFen !== 0 || state.orders.length !== 0 || state.purchases.length !== 0) {
      errors.push("D00 准备态不应存在资金或业务记录");
    }
    return { ok: errors.length === 0, errors };
  }

  // 1. 现金守恒：初始投入 + 实际到账 - (准备费 + 保证金 + 采购 + 推广 + 发货)
  const totalOutflow =
    state.prepFeeFen +
    state.depositFen +
    purchaseSpendFen(state) +
    state.marketingSpendFen +
    state.fulfillmentFen;
  const expectedCash = state.openingFundsFen + state.collectedFen - totalOutflow;
  if (state.cashFen !== expectedCash) {
    errors.push(`现金不守恒：实际 ${state.cashFen} 分 !== 期望 ${expectedCash} 分`);
  }

  // 2. 预留与可用资金校验
  const pendingOrders = pendingQty(state);
  const expectedReserve = pendingOrders * state.config.fulfillFen;
  if (state.fulfillReserveFen !== expectedReserve) {
    errors.push(`履约预留不守恒：${state.fulfillReserveFen} !== ${expectedReserve}`);
  }
  if (state.cashFen < state.fulfillReserveFen || state.fulfillReserveFen < 0) {
    errors.push(`现金/预留越界：cash=${state.cashFen}, reserve=${state.fulfillReserveFen}`);
  }

  // 3. 逐 SKU 库存数量守恒
  for (const sku of SKU_IDS) {
    const purchased = totalPurchasedUnits(state, sku);
    const inb = state.inbound[sku];
    const hand = state.onHand[sku];
    const inTransit = shippedInTransitQty(state, sku);
    const deliv = deliveredQty(state, sku);
    if (purchased !== inb + hand + inTransit + deliv) {
      errors.push(
        `SKU ${sku} 数量不守恒：采购 ${purchased} !== 在途 ${inb} + 仓内 ${hand} + 运输中 ${inTransit} + 有效交付 ${deliv}`
      );
    }
    const skuPending = pendingQty(state, sku);
    if (state.reserved[sku] !== skuPending) {
      errors.push(`SKU ${sku} 预留 ${state.reserved[sku]} !== 待发货 ${skuPending}`);
    }
    if (hand === 0 && state.warehouseCostPoolFen[sku] !== 0) {
      errors.push(`SKU ${sku} 仓内数量为 0 但成本池残留 ${state.warehouseCostPoolFen[sku]} 分`);
    }
  }

  // 4. 订单与需求守恒
  const accepted = state.orders.length;
  const cancelled = cancelledPreShipQty(state);
  const shippedTotal = shippedInTransitQty(state) + deliveredQty(state);
  if (accepted !== pendingOrders + cancelled + shippedTotal) {
    errors.push("累计承接订单状态拆分不守恒");
  }
  const unmetTotal =
    state.unmetByReason.qualification +
    state.unmetByReason.stockout +
    state.unmetByReason.orderCap +
    state.unmetByReason.cash;
  if (state.processedDemandTotal !== accepted + unmetTotal) {
    errors.push(
      `已处理需求不守恒：processed=${state.processedDemandTotal} !== accepted=${accepted} + unmet=${unmetTotal}`
    );
  }
  if (state.generatedDemandTotal !== state.processedDemandTotal + pendingDemandCount(state)) {
    errors.push(
      `总需求不守恒：generated=${state.generatedDemandTotal} !== processed=${state.processedDemandTotal} + pending=${pendingDemandCount(state)}`
    );
  }

  // 5. 净资产 === 初始投入 + 累计经营利润（精确 0 分误差）
  const na = netAssetsFen(state);
  const expectedNa = state.openingFundsFen + profitFen(state);
  if (na !== expectedNa) {
    errors.push(`净资产不守恒：净资产 ${na} 分 !== 初始投入+累计利润 ${expectedNa} 分`);
  }

  return { ok: errors.length === 0, errors };
}

export function buildSnapshot(state: SimState, checkpoint: CheckpointCursor = state.cursor): DailySnapshot {
  const onHandTotal = SKU_IDS.reduce((s, sku) => s + state.onHand[sku], 0);
  const reservedTotal = SKU_IDS.reduce((s, sku) => s + state.reserved[sku], 0);
  const nonSellableTotal = SKU_IDS.reduce((s, sku) => s + state.nonSellable[sku], 0);
  const sellableBySku: Qty = {
    "01": sellable(state, "01"),
    "02": sellable(state, "02"),
    "03": sellable(state, "03"),
  };
  const sellableTotal = SKU_IDS.reduce((s, sku) => s + sellableBySku[sku], 0);
  const inboundTotal = SKU_IDS.reduce((s, sku) => s + state.inbound[sku], 0);
  const avgUnitCostFenBySku: Record<SkuId, number | null> = {
    "01":
      state.onHand["01"] > 0
        ? Math.round(state.warehouseCostPoolFen["01"] / state.onHand["01"])
        : null,
    "02":
      state.onHand["02"] > 0
        ? Math.round(state.warehouseCostPoolFen["02"] / state.onHand["02"])
        : null,
    "03":
      state.onHand["03"] > 0
        ? Math.round(state.warehouseCostPoolFen["03"] / state.onHand["03"])
        : null,
  };
  return {
    day: state.day,
    checkpoint,
    cashFen: state.cashFen,
    fulfillReserveFen: state.fulfillReserveFen,
    availableCashFen: availableCashFen(state),
    depositFen: state.depositFen,
    inboundAssetFen: inboundAssetFen(state),
    warehouseAssetFen: warehouseAssetFen(state),
    shippedUndeliveredAssetFen: shippedUndeliveredAssetFen(state),
    receivableFen: state.receivableFen,
    totalAssetsFen: totalAssetsFen(state),
    netAssetsFen: netAssetsFen(state),
    cumulativeGmvFen: state.cumulativeGmvFen,
    netGmvFen: state.netGmvFen,
    revenueFen: state.revenueFen,
    cogsFen: state.cogsFen,
    prepFeeFen: state.prepFeeFen,
    marketingSpendFen: state.marketingSpendFen,
    platformFeeFen: state.platformFeeFen,
    commissionFen: state.commissionFen,
    fulfillmentFen: state.fulfillmentFen,
    profitFen: profitFen(state),
    acceptedOrders: state.orders.length,
    cancelledOrders: cancelledPreShipQty(state),
    pendingShipOrders: pendingQty(state),
    shippedInTransitOrders: shippedInTransitQty(state),
    deliveredOrders: deliveredQty(state),
    collectedOrders: collectedQty(state),
    onHandTotal,
    reservedTotal,
    nonSellableTotal,
    sellableTotal,
    inboundTotal,
    onHandBySku: { ...state.onHand },
    reservedBySku: { ...state.reserved },
    sellableBySku,
    inboundBySku: { ...state.inbound },
    nonSellableBySku: { ...state.nonSellable },
    warehouseCostPoolFenBySku: { ...state.warehouseCostPoolFen },
    avgUnitCostFenBySku,
  };
}

// ==================== 引导阶段与当前强制门优先级 ====================

export function guideStageCode(state: SimState): (typeof GUIDE_STAGES)[number]["code"] {
  if (state.lifecycle === "PREPARING" || state.day === 0) return "S01";
  if (state.settled) return "S06";
  if (state.tasks.D01 !== "COMPLETED") return "S02";
  if (state.day < state.config.d02Day || state.tasks.D02 === "PENDING") return "S03";
  if (state.day < state.config.d03Day) return "S04";
  return "S05";
}

export function coreDecisionProgress(state: SimState): { completed: number; total: 3 } {
  const ids: ("D01" | "D02" | "D03")[] = ["D01", "D02", "D03"];
  const completed = ids.filter((id) => state.tasks[id] === "COMPLETED").length;
  return { completed, total: 3 };
}

export type ActiveGateInfo = {
  taskId: TaskId;
  title: string;
  brief: string;
  blocksAdvance: boolean;
  eventInstance: EventInstance | null;
};

/**
 * 单一有效强制门与当前优先引导任务：
 * 优先级：业务前置(PRE01-03) > 动态重大(EVT-01) > 固定强制(D01/D02/D03) > 观察(OBS01/OBS02/REV01)
 */
export function currentTask(state: SimState): ActiveGateInfo | null {
  if (state.lifecycle === "PREPARING") {
    for (const pre of ["PRE01", "PRE02", "PRE03"] as const) {
      if (state.tasks[pre] === "PENDING") {
        return {
          taskId: pre,
          title: TASK_DEFS[pre].title,
          brief: TASK_DEFS[pre].brief,
          blocksAdvance: true,
          eventInstance: null,
        };
      }
    }
    return null;
  }

  if (state.settled) {
    if (state.tasks.REV01 === "PENDING") {
      return {
        taskId: "REV01",
        title: TASK_DEFS.REV01.title,
        brief: TASK_DEFS.REV01.brief,
        blocksAdvance: false,
        eventInstance: null,
      };
    }
    return null;
  }

  const evt = activeEvent(state);
  if (evt && evt.eventCode === "EV-D01" && state.tasks["EVT-01"] === "PENDING") {
    return {
      taskId: "EVT-01",
      title: evt.title,
      brief: evt.summary,
      blocksAdvance: true,
      eventInstance: evt,
    };
  }
  if (state.tasks.D01 === "PENDING") {
    return {
      taskId: "D01",
      title: TASK_DEFS.D01.title,
      brief: TASK_DEFS.D01.brief,
      blocksAdvance: true,
      eventInstance: null,
    };
  }
  if (state.tasks.D02 === "PENDING") {
    return {
      taskId: "D02",
      title: TASK_DEFS.D02.title,
      brief: TASK_DEFS.D02.brief,
      blocksAdvance: true,
      eventInstance: null,
    };
  }
  if (evt && evt.eventCode === "EV-M01" && state.tasks.D03 === "PENDING") {
    return {
      taskId: "D03",
      title: evt.title,
      brief: evt.summary,
      blocksAdvance: true,
      eventInstance: evt,
    };
  }
  for (const obs of ["OBS01", "OBS02"] as const) {
    if (state.tasks[obs] === "PENDING") {
      return {
        taskId: obs,
        title: TASK_DEFS[obs].title,
        brief: TASK_DEFS[obs].brief,
        blocksAdvance: false,
        eventInstance: null,
      };
    }
  }
  return null;
}

export function advanceBlocker(state: SimState): string | null {
  if (state.lifecycle === "PREPARING") return "请先完成准备确认并点击正式开始经营。";
  if (state.settled) return "本轮经营已结算冻结。";
  if (state.tasks.D01 === "PENDING") return "请先完成首次采购（D01），或选择提前结束。";
  if (state.tasks.D02 === "PENDING") return "请先完成首次营销路线确认（D02）。";
  if (state.tasks.D03 === "PENDING") return "第 18 天主线市场事件待应对（D03），请先提交应对方案。";
  if (state.tasks["EVT-01"] === "PENDING") return "动态重大积压事件待应对（EVT-01），请先提交应对方案。";
  return null;
}

// ==================== 五类标准风险计算与去重 ====================

function upsertRisk(
  state: SimState,
  key: string,
  payload: Omit<RiskRecord, "id" | "firstDay" | "updatedDay" | "active">
) {
  const existing = state.risks.find((r) => r.id === key && r.active);
  if (existing) {
    existing.level = payload.level;
    existing.title = payload.title;
    existing.detail = payload.detail;
    existing.estimatedClearDays = payload.estimatedClearDays;
    existing.mergedWithEventId = payload.mergedWithEventId;
    existing.updatedDay = state.day;
  } else {
    state.risks.unshift({
      id: key,
      firstDay: state.day,
      updatedDay: state.day,
      active: true,
      ...payload,
    });
  }
}

function resolveRisk(state: SimState, key: string) {
  const existing = state.risks.find((r) => r.id === key && r.active);
  if (existing) {
    existing.active = false;
    existing.resolvedDay = state.day;
    existing.updatedDay = state.day;
  }
}

export function refreshRisks(state: SimState) {
  if (state.lifecycle === "PREPARING" || state.day === 0) return;

  // RISK-01 库存风险（按 SKU）
  for (const sku of SKU_IDS) {
    const key = `RISK-01:${sku}`;
    const sellableCount = sellable(state, sku);
    const pendingSkuDemand = state.pendingDemand
      ? state.pendingDemand.groups
          .filter((g) => g.sku === sku)
          .reduce((s, g) => s + g.items.length, 0)
      : 0;
    const inboundCount = state.inbound[sku];
    if (
      (state.purchases.length > 0 && sellableCount === 0) ||
      (pendingSkuDemand > 0 && pendingSkuDemand > sellableCount)
    ) {
      upsertRisk(state, key, {
        code: "RISK-01",
        category: "库存风险",
        level: sellableCount === 0 && inboundCount === 0 ? "high" : "medium",
        sku,
        title: `色号 ${sku} 可售库存不足`,
        detail:
          pendingSkuDemand > sellableCount
            ? `色号 ${sku} 当前待处理需求 ${pendingSkuDemand} 单高于可售库存 ${sellableCount} 支（在途 ${inboundCount} 支）。`
            : `色号 ${sku} 当前可售库存为 0 支（在途 ${inboundCount} 支），需求到达时将产生缺货流失。`,
      });
    } else {
      resolveRisk(state, key);
    }
  }

  // RISK-02 资金风险
  const avail = availableCashFen(state);
  const minReorderCost = state.config.reorderMoq * (tierLandedCostFen(state.config.reorderMoq, state.config) ?? 650);
  if (avail < state.config.fulfillFen) {
    upsertRisk(state, "RISK-02:CASH", {
      code: "RISK-02",
      category: "资金风险",
      level: "high",
      title: "可用资金不足支付单笔履约预留",
      detail: `当前可用资金 ¥${fenToYuan(avail).toFixed(2)} 低于单笔发货预留 ¥${fenToYuan(state.config.fulfillFen).toFixed(2)}，无法继续承接新订单。`,
    });
  } else if (avail < minReorderCost) {
    upsertRisk(state, "RISK-02:CASH", {
      code: "RISK-02",
      category: "资金风险",
      level: "medium",
      title: "可用资金低于最低补货门槛",
      detail: `当前可用资金 ¥${fenToYuan(avail).toFixed(2)}，低于最低 100 支补货所需 ¥${fenToYuan(minReorderCost).toFixed(2)}。`,
    });
  } else {
    resolveRisk(state, "RISK-02:CASH");
  }

  // RISK-03 积压风险（合并动态重大事件展示，不重复弹窗）
  const backlog = pendingQty(state);
  const shipCap = state.config.shipPerDay;
  if (backlog > 0) {
    const clearDays = shipCap > 0 ? Math.ceil(backlog / shipCap) : null;
    const evt = activeEvent(state);
    upsertRisk(state, "RISK-03:BACKLOG", {
      code: "RISK-03",
      category: "积压风险",
      level: backlog > shipCap ? "high" : "medium",
      title: backlog > shipCap ? "待发货积压超出次日发货能力" : "存在待发货订单积压",
      detail:
        clearDays !== null
          ? `当前待发货 ${backlog} 单，预计清理需 ${clearDays} 天（假设无新增订单且每日发货能力 ${shipCap} 单不变）。`
          : `当前待发货 ${backlog} 单，发货能力为 0，当前能力下不可清理。`,
      estimatedClearDays: clearDays,
      mergedWithEventId: evt?.eventCode === "EV-D01" ? evt.instanceId : undefined,
    });
  } else {
    resolveRisk(state, "RISK-03:BACKLOG");
  }

  // RISK-04 营销风险（同日 CP03 后核对实际支出与付费来源承接，或资金不足跳过）
  const todayRec = state.dailyHistory[state.dailyHistory.length - 1];
  if (todayRec && todayRec.day === state.day) {
    if (todayRec.adSkippedReason === "INSUFFICIENT_CASH") {
      upsertRisk(state, "RISK-04:MKT", {
        code: "RISK-04",
        category: "营销风险",
        level: "medium",
        title: "可用资金不足跳过今日付费推广",
        detail: `今日计划推广 ¥${fenToYuan(todayRec.plannedAdSpendFen).toFixed(2)} 因可用资金不足整日跳过，不滚动至次日。`,
      });
    } else if (
      (state.cursor === "CP03_PRE" || state.cursor === "CP03_POST") &&
      todayRec.actualAdSpendFen > 0 &&
      todayRec.acceptedPaid === 0
    ) {
      upsertRisk(state, "RISK-04:MKT", {
        code: "RISK-04",
        category: "营销风险",
        level: "medium",
        title: "今日已发生推广支出但付费来源零承接",
        detail: `今日实际支出 ¥${fenToYuan(todayRec.actualAdSpendFen).toFixed(2)}，但付费来源实际承接为 0 单（仅核对来源标记，不代表因果关系）。`,
      });
    } else {
      resolveRisk(state, "RISK-04:MKT");
    }
  }

  // RISK-05 期末占用风险（D23 及之后或已结算时）
  if (state.day >= state.config.obs02Day || state.settled) {
    const onHandUnits = SKU_IDS.reduce((s, sku) => s + state.onHand[sku], 0);
    const inboundUnits = SKU_IDS.reduce((s, sku) => s + state.inbound[sku], 0);
    const openOrders = pendingQty(state) + shippedInTransitQty(state);
    if (onHandUnits > 0 || inboundUnits > 0 || openOrders > 0 || state.receivableFen > 0) {
      upsertRisk(state, "RISK-05:END_OCCUPANCY", {
        code: "RISK-05",
        category: "期末占用风险",
        level: "info",
        title: "期末库存、履约与待结算资金占用",
        detail: `仓内库存 ${onHandUnits} 支（¥${fenToYuan(warehouseAssetFen(state)).toFixed(2)}）、在途采购 ${inboundUnits} 支、未完成履约 ${openOrders} 单、平台待结算 ¥${fenToYuan(state.receivableFen).toFixed(2)}；第 30 天后预计事项不继续自动执行。`,
      });
    } else {
      resolveRisk(state, "RISK-05:END_OCCUPANCY");
    }
  }
}

// ==================== CP01 / CP02 / CP03 逐日核心步骤 ====================

/** 进入第 d 天并执行 CP01 自动入库、交付确认、回款入账与公开任务检查（幂等） */
export function enterDayCP01(state: SimState, day: number) {
  state.day = day;
  const stepKey = `D${day}:CP01`;
  if (!state.executedSteps.includes(stepKey)) {
    state.executedSteps.push(stepKey);
    state.acceptedTodayDay = day;
    state.acceptedTodayCount = 0;

    // 1. 到期采购入库（在途资产 -> 仓内成本池 V）
    let arrivedUnits = 0;
    for (const po of state.purchases) {
      if (po.status === "已到货" || po.arriveDay > day) continue;
      po.status = "已到货";
      po.arrivedDay = day;
      for (const sku of SKU_IDS) {
        const q = po.qty[sku];
        if (q <= 0) continue;
        state.inbound[sku] -= q;
        state.onHand[sku] += q;
        state.warehouseCostPoolFen[sku] += po.skuCostFen[sku];
        arrivedUnits += q;
      }
      if (po.isFirstPurchase && state.tasks.SYS01 !== "COMPLETED") {
        state.tasks.SYS01 = "COMPLETED";
      }
    }

    // 2. 到期有效交付确认（运输中 -> 已交付；确认收入、COGS、平台费、M02佣金、净待结算）
    let deliveredCount = 0;
    for (const order of state.orders) {
      if (order.status !== "已发货" || (order.deliverDay ?? 999) > day) continue;
      order.status = "已交付";
      const platFee = unitPlatformFeeFen(order.grossFen, state.config);
      const commFee = order.sourceChannel === "M02" ? unitM02CommissionFen(order.grossFen) : 0;
      const netReceivable = order.grossFen - platFee - commFee;
      order.platformFeeFen = platFee;
      order.commissionFen = commFee;
      order.receivableFen = netReceivable;

      state.revenueFen += order.grossFen;
      state.platformFeeFen += platFee;
      state.commissionFen += commFee;
      state.cogsFen += order.cogsFen ?? 0;
      state.receivableFen += netReceivable;
      deliveredCount += 1;
    }

    // 3. 到期实际资金到账（已交付 -> 已回款；待结算转现金，不重算损益）
    let collectedCount = 0;
    for (const order of state.orders) {
      if (order.status !== "已交付" || (order.payoutDay ?? 999) > day) continue;
      order.status = "已回款";
      const rec = order.receivableFen ?? 0;
      state.cashFen += rec;
      state.collectedFen += rec;
      state.receivableFen -= rec;
      collectedCount += 1;
    }

    // 4. 积压清零后若存在 EV-D01 暂停前保存状态且无活跃强制事件，保留给用户或 BASE 策略处理
    if (arrivedUnits > 0) {
      addMessage(state, "仓储", "通知", `采购批次共 ${arrivedUnits} 支已入库，转入仓内成本池与可售库存。`);
    }
    if (deliveredCount > 0) {
      addMessage(state, "平台", "商业", `${deliveredCount} 单完成有效交付，已确认营业收入并记入平台待结算款。`);
    }
    if (collectedCount > 0) {
      addMessage(state, "平台", "商业", `${collectedCount} 单待结算款已实际到账转入现金。`);
    }

    // 5. 公开节点任务触发检查
    if (day === 1 && state.tasks.D01 === "NOT_STARTED") {
      state.tasks.D01 = "PENDING";
    }
    if (
      day === state.config.d02Day &&
      state.tasks.D01 === "COMPLETED" &&
      state.tasks.D02 === "NOT_STARTED"
    ) {
      state.tasks.D02 = "PENDING";
    }
    if (day === state.config.obs01Day && state.tasks.OBS01 === "NOT_STARTED") {
      state.tasks.OBS01 = "PENDING";
      addMessage(state, "系统", "通知", "已到达第 13 天销售公开观察节点（OBS01），可核查承接与库存后确认。");
    }
    if (day === state.config.obs02Day && state.tasks.OBS02 === "NOT_STARTED") {
      state.tasks.OBS02 = "PENDING";
      // 保存 D23 独立观察快照（与 latestState 分离）
      state.d23Snapshot = buildSnapshot(state, "CP01_POST");
      addMessage(state, "系统", "通知", "已到达第 23 天履约与资金观察节点（OBS02），已生成 D23 独立快照。");
    }
  }

  const hasMandatoryCP01 = state.tasks.D01 === "PENDING" || state.tasks.D02 === "PENDING";
  state.cursor = hasMandatoryCP01 ? "CP01_PRE" : "CP01_POST";
  refreshRisks(state);
}

/** 执行当日 CP02：计算并扣除实际推广费，生成自然+付费+外部需求，检查 D03（EV-M01） */
export function runCP02Pre(state: SimState): { triggeredEvent: EventInstance | null } {
  const day = state.day;
  const stepKey = `D${day}:CP02`;
  if (state.executedSteps.includes(stepKey)) {
    return { triggeredEvent: activeEvent(state) };
  }
  state.executedSteps.push(stepKey);

  const cfg = state.config;
  const naturalBySku: Qty = {
    "01": cfg.naturalPerSku,
    "02": cfg.naturalPerSku,
    "03": cfg.naturalPerSku,
  };
  const isExternalDay = cfg.externalDemandDays.includes(day);
  const externalBySku: Qty = isExternalDay
    ? { ...cfg.externalDemandPerDay }
    : emptyQty();
  let paidBySku: Qty = emptyQty();

  let plannedAdSpendFen = 0;
  let actualAdSpendFen = 0;
  let adSkippedReason: DailyDemandRecord["adSkippedReason"] = "NONE";
  let paidUnits = 0;

  if (state.channel !== "M02" && state.channel !== "M03") {
    adSkippedReason = "M01_OR_UNSET";
  } else if (state.paused) {
    adSkippedReason = "PAUSED";
  } else {
    const remainingBudgetFen = Math.max(
      0,
      state.budgetTotalFen - state.marketingSpendFen - state.committedMarketingFen
    );
    plannedAdSpendFen = Math.min(cfg.dailyAdCapFen, remainingBudgetFen);
    if (plannedAdSpendFen <= 0) {
      adSkippedReason = "BUDGET_EXHAUSTED";
    } else if (availableCashFen(state) < plannedAdSpendFen) {
      adSkippedReason = "INSUFFICIENT_CASH";
      actualAdSpendFen = 0;
      addMessage(
        state,
        "市场",
        "风险",
        `可用资金不足支付今日计划推广 ¥${fenToYuan(plannedAdSpendFen).toFixed(2)}，今日跳过付费投入（不滚动至次日）。`
      );
    } else {
      actualAdSpendFen = plannedAdSpendFen;
      state.cashFen -= actualAdSpendFen;
      state.marketingSpendFen += actualAdSpendFen;
      const rateFen = CHANNELS[state.channel].rateFen;
      paidUnits = Math.floor(actualAdSpendFen / rateFen);
      paidBySku =
        state.focus.length === 1
          ? { ...emptyQty(), [state.focus[0]]: paidUnits }
          : largestRemainderAllocate(paidUnits, state.focus, cfg.skuWeights);
    }
  }

  // 构建固定六组队列：0=01自然+外部, 1=01付费, 2=02自然+外部, 3=02付费, 4=03自然+外部, 5=03付费
  const groups: PendingDemandQueues["groups"] = [];
  let generatedToday = 0;
  for (const sku of SKU_IDS) {
    const natItems: { sku: SkuId; sourceChannel: OrderSourceChannel; isExternal: boolean }[] = [];
    for (let i = 0; i < naturalBySku[sku]; i += 1) {
      natItems.push({ sku, sourceChannel: "M01", isExternal: false });
    }
    for (let i = 0; i < externalBySku[sku]; i += 1) {
      natItems.push({ sku, sourceChannel: "M01", isExternal: true });
    }
    const paidItems: { sku: SkuId; sourceChannel: OrderSourceChannel; isExternal: boolean }[] = [];
    const paidChannel: OrderSourceChannel = state.channel === "M02" ? "M02" : "M03";
    for (let i = 0; i < paidBySku[sku]; i += 1) {
      paidItems.push({ sku, sourceChannel: paidChannel, isExternal: false });
    }
    groups.push({ sku, groupType: "natural_ext", items: natItems });
    groups.push({ sku, groupType: "paid", items: paidItems });
    generatedToday += natItems.length + paidItems.length;
  }

  state.pendingDemand = { day, groups };
  state.generatedDemandTotal += generatedToday;
  state.generatedPaidDemandTotal += paidUnits;
  state.dailyHistory.push({
    day,
    naturalBySku,
    externalBySku,
    paidBySku,
    plannedAdSpendFen,
    actualAdSpendFen,
    adSkippedReason,
    generatedTotal: generatedToday,
    acceptedTotal: 0,
    acceptedPaid: 0,
    unmetByReason: { qualification: 0, stockout: 0, orderCap: 0, cash: 0 },
  });

  if (actualAdSpendFen > 0) {
    addMessage(
      state,
      "市场",
      "商业",
      `今日实际推广支出 ¥${fenToYuan(actualAdSpendFen).toFixed(2)}，新增付费潜需 ${paidUnits} 单，今日总潜需 ${generatedToday} 单。`
    );
  }

  // 检查主线隐藏事件 EV-M01 / D03（D18 CP02，每轮一次，即使库存/现金为 0 也触发）
  let triggered: EventInstance | null = null;
  if (day === cfg.d03Day && state.tasks.D03 === "NOT_STARTED") {
    state.tasks.D03 = "PENDING";
    state.cursor = "CP02_PRE";
    const ev: EventInstance = {
      instanceId: "EV-M01-1",
      eventCode: "EV-M01",
      taskId: "D03",
      triggerDay: day,
      triggerCheckpoint: "CP02_PRE",
      cycleNumber: 1,
      status: "ACTIVE",
      title: "主线市场事件 · 色号 01 外部流量突增（D03）",
      summary:
        "泰国本地美妆短视频带动色号 01 需求激增（今日起连续数日额外潜需显著上升）。今日推广费用与潜需已生成锁定，尚未正式接单。请评估仓内库存、补货交期（5 日）与每日发货能力（30 单），选择合法应对组合或确认保持现状。",
      triggerSnapshot: {
        availableCashFen: availableCashFen(state),
        pendingShipOrders: pendingQty(state),
        nextDayShipCapacity: cfg.shipPerDay,
        sellableBySku: {
          "01": sellable(state, "01"),
          "02": sellable(state, "02"),
          "03": sellable(state, "03"),
        },
        inboundBySku: { ...state.inbound },
        pendingDemandTotal: generatedToday,
        currentOrderCap: state.orderCap,
        channel: state.channel,
        budgetTotalFen: state.budgetTotalFen,
        marketingSpendFen: state.marketingSpendFen,
        paused: state.paused,
      },
    };
    state.events.push(ev);
    state.activeEventId = ev.instanceId;
    triggered = ev;
    addMessage(state, "事件", "事件", `触发主线事件：${ev.title}。时间已在接单前暂停，请作出应对决策。`);
  } else {
    state.cursor = "CP02_POST";
  }

  refreshRisks(state);
  return { triggeredEvent: triggered };
}

/** 执行当日 CP03：固定六组轮询接单 → 适用发货前取消 → FIFO 发货 → 原日末快照 → EV-D01 检查 */
export function runCP03Pre(state: SimState): { triggeredEvent: EventInstance | null } {
  const day = state.day;
  const stepKey = `D${day}:CP03`;
  if (state.executedSteps.includes(stepKey)) {
    return { triggeredEvent: activeEvent(state) };
  }
  state.executedSteps.push(stepKey);

  const cfg = state.config;
  const gross = unitGrossFen(cfg);
  if (state.acceptedTodayDay !== day) {
    state.acceptedTodayDay = day;
    state.acceptedTodayCount = 0;
  }

  const todayRec = state.dailyHistory.find((r) => r.day === day);
  const queues = state.pendingDemand?.groups ?? [];
  const startIdx = (day - 1) % 6;

  // 1. 固定六组逐单轮询承接
  let hasRemaining = queues.some((g) => g.items.length > 0);
  while (hasRemaining) {
    hasRemaining = false;
    for (let offset = 0; offset < 6; offset += 1) {
      const idx = (startIdx + offset) % 6;
      const group = queues[idx];
      if (!group || group.items.length === 0) continue;

      const item = group.items.shift()!;
      state.processedDemandTotal += 1;

      // 优先拒绝原因：1.销售资格 -> 2.对应SKU可售不足 -> 3.当日承接额度耗尽 -> 4.可用资金不足支付一单履约预留
      if (!state.salesQualified) {
        state.unmetByReason.qualification += 1;
        if (todayRec) todayRec.unmetByReason.qualification += 1;
      } else if (sellable(state, item.sku) <= 0) {
        state.unmetByReason.stockout += 1;
        if (todayRec) todayRec.unmetByReason.stockout += 1;
      } else if (state.orderCap !== null && state.acceptedTodayCount >= state.orderCap) {
        state.unmetByReason.orderCap += 1;
        if (todayRec) todayRec.unmetByReason.orderCap += 1;
      } else if (cfg.fulfillFen > 0 && availableCashFen(state) < cfg.fulfillFen) {
        state.unmetByReason.cash += 1;
        if (todayRec) todayRec.unmetByReason.cash += 1;
      } else {
        // 承接成功
        state.acceptedTodayCount += 1;
        state.reserved[item.sku] += 1;
        state.fulfillReserveFen += cfg.fulfillFen;
        state.cumulativeGmvFen += gross;
        state.netGmvFen += gross;
        const order: Order = {
          id: nextId(state, "so"),
          n: state.seq,
          day,
          sku: item.sku,
          source: item.sourceChannel === "M01" ? "natural" : "paid",
          sourceChannel: item.sourceChannel,
          isExternal: item.isExternal,
          grossFen: gross,
          lockedFulfillFen: cfg.fulfillFen,
          status: "待发货",
        };
        state.orders.push(order);
        if (todayRec) {
          todayRec.acceptedTotal += 1;
          if (item.sourceChannel !== "M01") todayRec.acceptedPaid += 1;
        }
      }

      if (group.items.length > 0) hasRemaining = true;
    }
  }
  state.pendingDemand = null;

  // 2. 适用发货前取消（主测试默认关闭；独立取消测试仅对已明确确认且等待满 2 个完整自然日的待发货订单在 FIFO 前释放资源）
  if (state.confirmedCancelOrderIds.length > 0) {
    for (const order of state.orders) {
      if (order.status !== "待发货") continue;
      if (!state.confirmedCancelOrderIds.includes(order.id)) continue;
      if (day <= order.day + cfg.cancelWaitFullDays) continue;
      order.status = "发货前取消";
      order.cancelledDay = day;
      state.reserved[order.sku] -= 1;
      state.fulfillReserveFen -= order.lockedFulfillFen;
      state.netGmvFen -= order.grossFen;
    }
  }

  // 3. FIFO 发货（逐笔锁定移动加权平均成本，末件吸收成本池尾差）
  let shippedToday = 0;
  const pendingOrders = state.orders
    .filter((o) => o.status === "待发货")
    .sort((a, b) => (a.day !== b.day ? a.day - b.day : a.n - b.n));

  for (const order of pendingOrders) {
    if (shippedToday >= cfg.shipPerDay) break;
    const sku = order.sku;
    const qBefore = state.onHand[sku];
    const vBefore = state.warehouseCostPoolFen[sku];
    const unitCogsFen = qBefore <= 1 ? vBefore : roundHalfUpDiv(vBefore, qBefore);

    state.warehouseCostPoolFen[sku] -= unitCogsFen;
    state.onHand[sku] -= 1;
    state.reserved[sku] -= 1;
    state.cashFen -= order.lockedFulfillFen;
    state.fulfillReserveFen -= order.lockedFulfillFen;
    state.fulfillmentFen += order.lockedFulfillFen;

    order.cogsFen = unitCogsFen;
    order.status = "已发货";
    order.shipDay = day;
    order.deliverDay = day + cfg.deliverDays;
    order.payoutDay = day + cfg.deliverDays + cfg.payoutDays;
    shippedToday += 1;
  }

  const unmetToday = todayRec
    ? todayRec.unmetByReason.qualification +
      todayRec.unmetByReason.stockout +
      todayRec.unmetByReason.orderCap +
      todayRec.unmetByReason.cash
    : 0;
  addMessage(
    state,
    "履约",
    "通知",
    `今日承接 ${state.acceptedTodayCount} 单，FIFO 发货 ${shippedToday} 单，未满足潜需 ${unmetToday} 单（不结转次日）。`
  );

  // 4. 保存不可覆盖的 CP03_PRE 原始日末快照
  state.cursor = "CP03_PRE";
  const rawEodSnapshot = buildSnapshot(state, "CP03_PRE");
  state.cp03PreSnapshots.push(rawEodSnapshot);

  // 5. 动态重大事件 EV-D01 检查（D1–D29：backlog > next_day_capacity；清零后允许新周期；D30 仅保留普通风险）
  const backlog = rawEodSnapshot.pendingShipOrders;
  if (backlog === 0 && state.riskCycleActive) {
    state.riskCycleActive = false;
  }

  let triggered: EventInstance | null = null;
  const nextDayCap = cfg.shipPerDay;
  const shouldTriggerEvD01 =
    day >= 1 &&
    day < cfg.horizonDays &&
    !state.riskCycleActive &&
    ((nextDayCap > 0 && backlog > nextDayCap) || (nextDayCap === 0 && backlog > 0));

  if (shouldTriggerEvD01) {
    state.riskCycleActive = true;
    state.riskCycleCount += 1;
    state.evD01TriggerCount += 1;
    state.tasks["EVT-01"] = "PENDING";
    const ev: EventInstance = {
      instanceId: `EV-D01-${state.riskCycleCount}`,
      eventCode: "EV-D01",
      taskId: "EVT-01",
      triggerDay: day,
      triggerCheckpoint: "CP03_PRE",
      cycleNumber: state.riskCycleCount,
      status: "ACTIVE",
      title: `动态重大事件 · 待发货积压超限（第 ${state.riskCycleCount} 周期）`,
      summary: `第 ${day} 天日末待发货积压达 ${backlog} 单，已超过次日发货能力（${nextDayCap} 单/日）。请选择降低/归零接单上限、调减/暂停后续付费推广，或明确确认保持现状承担履约延迟风险。`,
      triggerSnapshot: {
        availableCashFen: availableCashFen(state),
        pendingShipOrders: backlog,
        nextDayShipCapacity: nextDayCap,
        sellableBySku: {
          "01": sellable(state, "01"),
          "02": sellable(state, "02"),
          "03": sellable(state, "03"),
        },
        inboundBySku: { ...state.inbound },
        pendingDemandTotal: 0,
        currentOrderCap: state.orderCap,
        channel: state.channel,
        budgetTotalFen: state.budgetTotalFen,
        marketingSpendFen: state.marketingSpendFen,
        paused: state.paused,
      },
    };
    state.events.push(ev);
    state.activeEventId = ev.instanceId;
    triggered = ev;
    addMessage(state, "事件", "事件", `触发动态重大事件：${ev.title}。请先处理日末风险应对。`);
  } else {
    state.cursor = "CP03_POST";
    state.completedDays = day;
  }

  refreshRisks(state);
  return { triggeredEvent: triggered };
}

function finalizeDayTransition(state: SimState) {
  // 越过公开观察节点未确认则自动标记 SKIPPED
  if (state.day === state.config.obs01Day && state.tasks.OBS01 === "PENDING") {
    state.tasks.OBS01 = "SKIPPED";
  }
  if (state.day === state.config.obs02Day && state.tasks.OBS02 === "PENDING") {
    state.tasks.OBS02 = "SKIPPED";
  }
}

function settleRound(state: SimState, early: boolean) {
  state.settled = true;
  state.early = early;
  state.fastForwardTargetDay = null;
  state.lifecycle = early ? "TERMINATED" : "COMPLETED";
  state.tasks.SYS02 = "COMPLETED";
  if (state.day > 0) {
    state.tasks.REV01 = "PENDING";
  } else {
    state.tasks.REV01 = "SKIPPED";
  }
  if (early) {
    for (const id of ["PRE01", "PRE02", "PRE03", "D01", "SYS01", "D02", "OBS01", "D03", "EVT-01", "OBS02"] as const) {
      if (state.tasks[id] === "PENDING" || state.tasks[id] === "PROCESSING") {
        state.tasks[id] = "SKIPPED";
      }
    }
    if (state.activeEventId) {
      const ev = state.events.find((e) => e.instanceId === state.activeEventId);
      if (ev && ev.status === "ACTIVE") ev.status = "RESOLVED";
      state.activeEventId = null;
    }
  } else {
    finalizeDayTransition(state);
    state.d30Snapshot = buildSnapshot(state, "CP03_POST");
  }
  refreshRisks(state);
  addMessage(
    state,
    "系统",
    "通知",
    early
      ? state.day === 0
        ? "已在准备阶段提前终止，未产生任何经营账本记录。"
        : `已在第 ${state.day} 天（${state.cursor}）提前结束，当前真实库存、在途、未完成订单与待结算状态已冻结保留。`
      : "第 30 天全部经营业务已完成，账本正式结算冻结。"
  );
}

// ==================== 操作校验、预览与原子执行（OP01–OP08 及组合） ====================

export function previewPurchase(state: SimState, qty: Qty): PurchasePreview {
  const first = state.purchases.length === 0;
  const errors: string[] = [];
  let total = 0;

  if (state.lifecycle !== "ACTIVE" || state.settled) {
    errors.push("当前不在可采购的活跃经营阶段");
  }
  if (first && state.day !== 1) {
    errors.push("首次采购仅在第 1 天执行");
  }

  for (const sku of SKU_IDS) {
    const val = qty[sku];
    if (!Number.isInteger(val) || val < 0) {
      errors.push(`色号 ${sku} 必须填写非负整数`);
      continue;
    }
    total += val;
  }

  const minMoq = first ? state.config.firstMoq : state.config.reorderMoq;
  if (errors.length === 0 && total <= 0) {
    errors.push("采购总量必须为正整数");
  } else if (errors.length === 0 && total < minMoq) {
    errors.push(first ? `首次采购整单至少 ${minMoq} 支` : `追加补货整单至少 ${minMoq} 支`);
  }
  if (total > state.config.orderMax) {
    errors.push(`单次采购最多 ${state.config.orderMax} 支`);
  }

  const bareFen = tierBareCostFen(total);
  const landedFen = tierLandedCostFen(total, state.config);
  if (errors.length === 0 && (bareFen === null || landedFen === null)) {
    errors.push("数量不在合法阶梯价格档位内");
  }

  const unitFen = landedFen ?? 0;
  const spendFen = total > 0 && unitFen > 0 ? total * unitFen : 0;
  const skuCostFen =
    total > 0 && spendFen > 0
      ? largestRemainderAllocate(spendFen, SKU_IDS, qty)
      : emptyQty();

  if (errors.length === 0 && spendFen > availableCashFen(state)) {
    errors.push(
      `可用资金不足（需 ¥${fenToYuan(spendFen).toFixed(2)}，当前可用 ¥${availableCash(state).toFixed(2)}）`
    );
  }

  return {
    ok: errors.length === 0,
    errors,
    total,
    bareUnitCostYuan: bareFen !== null ? bareFen / 100 : 0,
    landedUnitCostYuan: landedFen !== null ? landedFen / 100 : 0,
    spendFen,
    spendCny: fenToYuan(spendFen),
    skuCostFen,
    arriveDay: state.day + state.config.leadDays,
    kind: first ? "首次采购" : "追加采购",
  };
}

function isValidFocus(focus: SkuId[]): boolean {
  const unique = Array.from(new Set(focus));
  if (unique.length !== focus.length) return false;
  if (!unique.every((s) => SKU_IDS.includes(s))) return false;
  // 规范：ALL（全部 3 个 SKU）或指定单 SKU（1 个 SKU）
  return unique.length === 3 || unique.length === 1;
}

export type OpsSubmissionPreview = {
  ok: boolean;
  errors: string[];
  lines: string[];
  normalizedOps: DraftOp[];
};

/**
 * 统一校验与预览单笔或事件组合操作（手动表单、任务面板、AI 草案共用唯一权威校验）
 */
export function previewOpsSubmission(
  state: SimState,
  ops: DraftOp[],
  options?: { eventInstanceId?: string }
): OpsSubmissionPreview {
  const errors: string[] = [];
  const lines: string[] = [];

  if (state.lifecycle !== "ACTIVE" || state.settled) {
    return { ok: false, errors: ["当前轮次未开始或已结算冻结，无法执行经营操作。"], lines, normalizedOps: [] };
  }
  if (!ops || ops.length === 0) {
    return { ok: false, errors: ["未提供任何操作内容。"], lines, normalizedOps: [] };
  }

  const evt = activeEvent(state);
  const linkedEventId = options?.eventInstanceId;

  // 若携带 eventInstanceId，必须匹配当前有效事件
  if (linkedEventId && (!evt || evt.instanceId !== linkedEventId)) {
    return {
      ok: false,
      errors: ["关联的事件实例不存在或已解除，请刷新状态后重试。"],
      lines,
      normalizedOps: [],
    };
  }

  const isEventResponse = Boolean(linkedEventId && evt);
  const opCodes = ops.map((o) => o.op);
  const uniqueCodes = new Set(opCodes);
  if (uniqueCodes.size !== opCodes.length) {
    errors.push("同一提交中不能重复包含相同类型的操作编号。");
  }

  if (!isEventResponse && ops.length > 1) {
    errors.push("普通日常经营每次提交一项操作；多操作组合仅用于事件应对。");
  }

  // OP08 独占且必须关联当前有效事件
  if (uniqueCodes.has("OP08")) {
    if (!isEventResponse || !evt) {
      errors.push("「保持现状」（OP08）仅在当前存在待处理强制事件时可关联提交。");
    }
    if (ops.length > 1) {
      errors.push("「保持现状」（OP08）具有独占性，不能与其他调整操作同时提交。");
    }
  }

  // 事件组合合法操作集与互斥检查
  if (isEventResponse && evt) {
    if (evt.eventCode === "EV-M01") {
      const allowed = new Set(["OP02", "OP04", "OP05", "OP06", "OP07", "OP08"]);
      for (const c of opCodes) {
        if (!allowed.has(c)) errors.push(`主线事件 D03 不支持操作 ${c}`);
      }
      if (uniqueCodes.has("OP05") && uniqueCodes.has("OP06")) {
        errors.push("暂停推广（OP05）与修改推广重点（OP06）互斥，不能同时提交。");
      }
      if (uniqueCodes.has("OP04") && uniqueCodes.has("OP05")) {
        errors.push("调减预算（OP04）与暂停推广（OP05）互斥，不能同时提交。");
      }
    } else if (evt.eventCode === "EV-D01") {
      const allowed = new Set(["OP04", "OP05", "OP07", "OP08"]);
      for (const c of opCodes) {
        if (!allowed.has(c)) errors.push(`动态积压事件 EVT-01 不支持操作 ${c}（仅允许限单、减/停推广或保持现状）`);
      }
      if (uniqueCodes.has("OP04") && uniqueCodes.has("OP05")) {
        errors.push("调减预算（OP04）与暂停推广（OP05）互斥，不能同时提交。");
      }
    }
  } else if (evt) {
    // 当前存在未处理强制事件，但用户未通过事件关联提交
    // 允许不冲突的合法查看，但若提交 OP08 等直接拦截；若是事件期间禁增的 OP04/OP07 同样受事件约束
  }

  if (errors.length > 0) {
    return { ok: false, errors, lines, normalizedOps: [] };
  }

  // 在克隆沙盒上逐项模拟验证（确保组合如 OP02 扣现金等原子一致）
  const sim = clone(state);
  const normalized: DraftOp[] = [];
  const underActiveEvent = Boolean(evt); // 事件未解除前均遵守事件方向限制

  for (const item of ops) {
    if (item.op === "OP01" || item.op === "OP02") {
      const first = sim.purchases.length === 0;
      if (item.op === "OP01" && !first) {
        errors.push("已完成首次采购，后续补货请使用 OP02。");
        break;
      }
      if (item.op === "OP02" && first) {
        errors.push("尚未完成首次采购，请先使用 OP01。");
        break;
      }
      const p = previewPurchase(sim, item.qty);
      if (!p.ok) {
        errors.push(...p.errors);
        break;
      }
      sim.cashFen -= p.spendFen;
      for (const sku of SKU_IDS) sim.inbound[sku] += item.qty[sku];
      sim.purchases.push({
        id: "preview-po",
        batchIndex: sim.purchases.length + 1,
        day: sim.day,
        qty: { ...item.qty },
        totalQty: p.total,
        bareUnitCostFen: Math.round(p.bareUnitCostYuan * 100),
        landedUnitCostFen: Math.round(p.landedUnitCostYuan * 100),
        spendFen: p.spendFen,
        skuCostFen: p.skuCostFen,
        arriveDay: p.arriveDay,
        status: "在途",
        isFirstPurchase: first,
      });
      lines.push(
        `${p.kind} ${p.total} 支（01:${item.qty["01"]} / 02:${item.qty["02"]} / 03:${item.qty["03"]}），含到仓单价 ¥${p.landedUnitCostYuan.toFixed(2)}（裸价 ¥${p.bareUnitCostYuan.toFixed(2)} + 到仓 ¥1.00），支付 ¥${p.spendCny.toFixed(2)}，预计第 ${p.arriveDay} 天到仓。`
      );
      if (p.arriveDay > sim.config.horizonDays) {
        lines.push(`提示：预计到仓日（第 ${p.arriveDay} 天）晚于第 ${sim.config.horizonDays} 天，本轮结算前无法入库。`);
      }
      normalized.push({ op: item.op, qty: { ...item.qty } });
    } else if (item.op === "OP03") {
      if (sim.channel !== null) {
        errors.push("营销渠道已选定，本轮不可更换渠道。");
        break;
      }
      if (sim.day < sim.config.d02Day || sim.tasks.D02 !== "PENDING") {
        errors.push(`首次营销（D02）需在第 ${sim.config.d02Day} 天节点确认。`);
        break;
      }
      const sortedFocus = SKU_IDS.filter((s) => item.focus.includes(s));
      if (!isValidFocus(sortedFocus)) {
        errors.push("推广重点必须选择「全部色号（ALL）」或「单一指定色号」。");
        break;
      }
      let budgetFen = 0;
      if (item.channel !== "M01") {
        budgetFen = yuanToFen(item.budgetYuan);
        if (
          !Number.isFinite(budgetFen) ||
          budgetFen < sim.config.budgetMinFen ||
          budgetFen > sim.config.budgetMaxFen
        ) {
          errors.push(
            `初次付费推广预算须在 ¥${fenToYuan(sim.config.budgetMinFen).toFixed(0)}–¥${fenToYuan(sim.config.budgetMaxFen).toFixed(0)} 之间。`
          );
          break;
        }
      }
      const focusLabel = sortedFocus.length === 3 ? "全部色号（ALL）" : `单色号 ${sortedFocus[0]}`;
      lines.push(
        item.channel === "M01"
          ? `选定「自然流量（M01）」，零付费推广支出，维持每色每日 ${sim.config.naturalPerSku} 单自然需求。`
          : `选定「${CHANNELS[item.channel].name}（${item.channel}）」，总预算上限 ¥${fenToYuan(budgetFen).toFixed(2)}（日上限 ¥50.00，每 ¥${CHANNELS[item.channel].rateYuan.toFixed(2)} 生成 1 潜需${item.channel === "M02" ? "，归属交付单另计 10% 佣金" : ""}），推广重点：${focusLabel}。`
      );
      normalized.push({
        op: "OP03",
        channel: item.channel,
        budgetYuan: fenToYuan(budgetFen),
        focus: sortedFocus,
      });
    } else if (item.op === "OP04") {
      if (sim.channel !== "M02" && sim.channel !== "M03") {
        errors.push("仅已选定的付费渠道（M02/M03）可调整推广预算。");
        break;
      }
      const minAllowedFen = sim.marketingSpendFen + sim.committedMarketingFen;
      const newBudgetFen = yuanToFen(item.budgetYuan);
      if (!Number.isFinite(newBudgetFen) || newBudgetFen > sim.config.budgetMaxFen) {
        errors.push(`预算上限不能超过 ¥${fenToYuan(sim.config.budgetMaxFen).toFixed(2)}。`);
        break;
      }
      if (newBudgetFen < minAllowedFen) {
        errors.push(
          `新预算不能低于已发生支出与不可撤销承诺之和（¥${fenToYuan(minAllowedFen).toFixed(2)}）。`
        );
        break;
      }
      if (underActiveEvent) {
        if (item.resume) {
          errors.push("当前强制事件应对期间禁止恢复已暂停的推广。");
          break;
        }
        if (newBudgetFen >= sim.budgetTotalFen) {
          errors.push(
            `当前强制事件应对期间禁止增加预算（须低于当前预算 ¥${fenToYuan(sim.budgetTotalFen).toFixed(2)}）。`
          );
          break;
        }
      } else if (newBudgetFen === sim.budgetTotalFen && !(item.resume && sim.paused)) {
        errors.push("预算金额与推广状态均无变化。");
        break;
      }
      const cp02Done = sim.executedSteps.includes(`D${sim.day}:CP02`);
      lines.push(
        `付费总预算从 ¥${fenToYuan(sim.budgetTotalFen).toFixed(2)} 调整为 ¥${fenToYuan(newBudgetFen).toFixed(2)}（已发生 ¥${fenToYuan(sim.marketingSpendFen).toFixed(2)}）${item.resume && sim.paused ? "，并恢复后续推广" : ""}。${cp02Done ? "今日推广已结算锁定，新预算自次日起生效。" : "将应用于今日及后续推广计划。"}`
      );
      normalized.push({ op: "OP04", budgetYuan: fenToYuan(newBudgetFen), resume: item.resume });
    } else if (item.op === "OP05") {
      if (sim.channel !== "M02" && sim.channel !== "M03") {
        errors.push("当前未启用付费渠道，无需暂停推广。");
        break;
      }
      if (sim.paused) {
        errors.push("付费推广已处于暂停状态。");
        break;
      }
      const cp02Done = sim.executedSteps.includes(`D${sim.day}:CP02`);
      lines.push(
        `暂停后续付费推广投入。${cp02Done ? "今日已发生费用与已生成需求锁定不退回，自次日起停止付费投入。" : "今日及后续不再发生付费推广支出。"}`
      );
      normalized.push({ op: "OP05" });
    } else if (item.op === "OP06") {
      if (sim.channel !== "M02" && sim.channel !== "M03") {
        errors.push("仅付费推广渠道（M02/M03）支持调整推广重点色号。");
        break;
      }
      const sortedFocus = SKU_IDS.filter((s) => item.focus.includes(s));
      if (!isValidFocus(sortedFocus)) {
        errors.push("推广重点必须为「全部色号（ALL）」或「单一指定色号」。");
        break;
      }
      if (
        sortedFocus.length === sim.focus.length &&
        sortedFocus.every((s, idx) => s === sim.focus[idx])
      ) {
        errors.push("推广重点色号与当前设置相同，无需变更。");
        break;
      }
      const cp02Done = sim.executedSteps.includes(`D${sim.day}:CP02`);
      const focusLabel = sortedFocus.length === 3 ? "全部色号（ALL）" : `单色号 ${sortedFocus[0]}`;
      lines.push(
        `付费推广重点改为「${focusLabel}」（自然与外部需求不跨色转移）。${cp02Done ? "今日需求已锁定，自次日推广起生效。" : "自今日尚未执行的推广起生效。"}`
      );
      normalized.push({ op: "OP06", focus: sortedFocus });
    } else if (item.op === "OP07") {
      const cap = item.cap;
      if (cap !== null && (!Number.isInteger(cap) || cap < 0 || cap > 10_000)) {
        errors.push("每日接单上限须为非负整数或设为「不限」。");
        break;
      }
      if (underActiveEvent) {
        if (cap === null) {
          errors.push("强制事件应对期间仅允许设置或调低接单上限，禁止恢复为「不限」。");
          break;
        }
        if (sim.orderCap !== null && cap > sim.orderCap) {
          errors.push(`强制事件应对期间禁止提高接单上限（当前上限为 ${sim.orderCap} 单/日）。`);
          break;
        }
      } else if (cap === sim.orderCap) {
        errors.push("接单上限与当前设置相同。");
        break;
      }
      const beforeLabel = sim.orderCap === null ? "不限" : `${sim.orderCap} 单/日`;
      const afterLabel = cap === null ? "不限" : `${cap} 单/日`;
      const cp03Done = sim.executedSteps.includes(`D${sim.day}:CP03`);
      lines.push(
        `每日共享接单上限从「${beforeLabel}」调整为「${afterLabel}」（仓库发货能力仍为 ${sim.config.shipPerDay} 单/日，已承接订单保留）。${cp03Done ? "今日接单已结束，自次日起生效。" : "将应用于今日接单环节。"}`
      );
      normalized.push({ op: "OP07", cap });
    } else if (item.op === "OP08") {
      lines.push(
        `确认对当前事件「${evt?.title ?? ""}」保持现状：不改变采购、预算、推广重点或接单上限，继续承担后续真实库存与积压风险。`
      );
      normalized.push({ op: "OP08" });
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    lines,
    normalizedOps: errors.length === 0 ? normalized : [],
  };
}

/** 原子提交单笔或事件组合操作（提交成功不自动推进下一天） */
export function submitOps(
  state: SimState,
  ops: DraftOp[],
  options?: { eventInstanceId?: string }
): EngineResult {
  const preview = previewOpsSubmission(state, ops, options);
  if (!preview.ok) {
    return {
      ok: false,
      code: "VALIDATION_FAILED",
      message: preview.errors[0] ?? "操作未通过规则校验",
      state,
    };
  }

  const next = clone(state);
  const evt = options?.eventInstanceId
    ? next.events.find((e) => e.instanceId === options.eventInstanceId && e.status === "ACTIVE") ?? null
    : null;

  for (const item of preview.normalizedOps) {
    if (item.op === "OP01" || item.op === "OP02") {
      const p = previewPurchase(next, item.qty);
      const beforeCash = `可用 ¥${availableCash(next).toFixed(2)}`;
      next.cashFen -= p.spendFen;
      for (const sku of SKU_IDS) next.inbound[sku] += item.qty[sku];
      next.purchases.push({
        id: nextId(next, "po"),
        batchIndex: next.purchases.length + 1,
        day: next.day,
        qty: { ...item.qty },
        totalQty: p.total,
        bareUnitCostFen: Math.round(p.bareUnitCostYuan * 100),
        landedUnitCostFen: Math.round(p.landedUnitCostYuan * 100),
        spendFen: p.spendFen,
        skuCostFen: p.skuCostFen,
        arriveDay: p.arriveDay,
        status: "在途",
        isFirstPurchase: item.op === "OP01",
      });
      if (item.op === "OP01") {
        next.tasks.D01 = "COMPLETED";
        next.tasks.SYS01 = "PENDING";
        if (next.cursor === "CP01_PRE" && next.tasks.D02 !== "PENDING") {
          next.cursor = "CP01_POST";
        }
      }
      addDecision(
        next,
        [item.op],
        p.kind,
        beforeCash,
        `采购 ${p.total} 支，支付 ¥${p.spendCny.toFixed(2)}，预计第 ${p.arriveDay} 天到仓`,
        evt?.instanceId
      );
      addMessage(
        next,
        "供应商",
        "商业",
        `${p.kind} ${p.total} 支已全额预付 ¥${p.spendCny.toFixed(2)}（在途资产增加），预计第 ${p.arriveDay} 天入库。`
      );
    } else if (item.op === "OP03") {
      next.channel = item.channel;
      next.focus = [...item.focus];
      next.paused = false;
      next.budgetTotalFen = item.channel === "M01" ? 0 : yuanToFen(item.budgetYuan);
      next.tasks.D02 = "COMPLETED";
      if (next.cursor === "CP01_PRE" && next.tasks.D01 !== "PENDING") {
        next.cursor = "CP01_POST";
      }
      const focusLabel = item.focus.length === 3 ? "ALL" : `色号 ${item.focus[0]}`;
      addDecision(
        next,
        ["OP03"],
        "确认首次营销路线",
        "未选定渠道",
        item.channel === "M01"
          ? "自然流量（M01）"
          : `${CHANNELS[item.channel].name}（预算 ¥${fenToYuan(next.budgetTotalFen).toFixed(2)}，重点 ${focusLabel}）`
      );
      addMessage(
        next,
        "系统",
        "商业",
        `首次营销已确认为「${CHANNELS[item.channel].name}」。点击推进后将执行今日推广与接单。`
      );
    } else if (item.op === "OP04") {
      const before = `预算 ¥${fenToYuan(next.budgetTotalFen).toFixed(2)}${next.paused ? "（暂停）" : ""}`;
      next.budgetTotalFen = yuanToFen(item.budgetYuan);
      if (item.resume) next.paused = false;
      addDecision(
        next,
        ["OP04"],
        "调整推广预算",
        before,
        `预算 ¥${fenToYuan(next.budgetTotalFen).toFixed(2)}${next.paused ? "（暂停）" : "（启用）"}`,
        evt?.instanceId
      );
    } else if (item.op === "OP05") {
      next.paused = true;
      addDecision(next, ["OP05"], "暂停付费推广", "付费推广启用中", "后续付费推广暂停", evt?.instanceId);
    } else if (item.op === "OP06") {
      const before = next.focus.join("/");
      next.focus = [...item.focus];
      addDecision(next, ["OP06"], "调整推广重点色号", before, next.focus.join("/"), evt?.instanceId);
    } else if (item.op === "OP07") {
      const before = next.orderCap === null ? "不限" : `${next.orderCap} 单/日`;
      if (evt?.eventCode === "EV-D01") {
        if (next.evD01PrePauseCap === undefined) {
          next.evD01PrePauseCap = next.orderCap;
        }
        next.orderCap = item.cap;
      } else {
        next.orderCap = item.cap;
        next.strategyOrderCap = item.cap;
        if (item.cap !== 0) {
          next.evD01PrePauseCap = undefined;
        }
      }
      const after = next.orderCap === null ? "不限" : `${next.orderCap} 单/日`;
      addDecision(next, ["OP07"], "调整每日接单上限", before, after, evt?.instanceId);
    } else if (item.op === "OP08") {
      addDecision(
        next,
        ["OP08"],
        "事件应对：保持现状",
        evt?.title ?? "当前状态",
        "不调整参数，继续承担后续风险",
        evt?.instanceId
      );
    }
  }

  // 若关联了当前有效事件，标记事件与对应强制任务完成，推进检查点 PRE -> POST（但不自动进入下一天）
  if (evt) {
    evt.status = "RESOLVED";
    evt.resolvedDay = next.day;
    evt.resolvedOps = preview.normalizedOps.map((o) => o.op);
    evt.resolutionSummary = preview.lines.join(" ");
    next.activeEventId = null;

    if (evt.eventCode === "EV-M01") {
      next.tasks.D03 = "COMPLETED";
      next.cursor = "CP02_POST";
      addMessage(
        next,
        "事件",
        "事件",
        `已完成主线事件 D03 应对（${evt.resolvedOps.join("+")}），点击继续将执行第 ${next.day} 天接单与发货。`
      );
    } else if (evt.eventCode === "EV-D01") {
      next.tasks["EVT-01"] = "COMPLETED";
      next.cursor = "CP03_POST";
      next.completedDays = next.day;
      addMessage(
        next,
        "事件",
        "事件",
        `已完成动态积压事件应对（${evt.resolvedOps.join("+")}），调整自次日起生效。`
      );
    }
  }

  refreshRisks(next);
  return {
    ok: true,
    code: "OK",
    message: evt ? "事件应对已确认提交。" : "经营操作已确认提交。",
    state: next,
  };
}

/** 确认公开观察项 OBS01 / OBS02 / REV01，或明确跳过 REV01 */
export function confirmObserve(
  state: SimState,
  id: "OBS01" | "OBS02" | "REV01",
  skip = false
): EngineResult {
  if (state.tasks[id] !== "PENDING") {
    return { ok: false, code: "TASK_NOT_PENDING", message: "当前观察/复盘项不在待确认状态。", state };
  }
  if (skip && id !== "REV01") {
    return { ok: false, code: "CANNOT_MANUAL_SKIP", message: "仅期末复盘（REV01）支持主动点击跳过。", state };
  }
  const next = clone(state);
  next.tasks[id] = skip ? "SKIPPED" : "COMPLETED";
  addDecision(
    next,
    [id],
    TASK_DEFS[id].title,
    "待处理",
    skip ? "主动跳过复盘确认" : "已阅读确认"
  );
  return {
    ok: true,
    code: "OK",
    message: `${TASK_DEFS[id].title}${skip ? "已跳过" : "已确认"}。`,
    state: next,
  };
}

/** 独立取消测试专用：登记指定待发货订单进入取消确认列表（与 CP03 FIFO 配合） */
export function registerConfirmedPreShipCancel(state: SimState, orderId: string): EngineResult {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order || order.status !== "待发货") {
    return { ok: false, code: "ORDER_NOT_ELIGIBLE", message: "仅未发货的待发货订单可登记发货前取消确认。", state };
  }
  const next = clone(state);
  if (!next.confirmedCancelOrderIds.includes(orderId)) {
    next.confirmedCancelOrderIds.push(orderId);
  }
  return { ok: true, code: "OK", message: `订单 ${orderId} 已登记发货前取消确认。`, state: next };
}

// ==================== 时间推进：推进一天 & 推进至下一公开节点 ====================

/**
 * 推进一天（或继续完成当前日剩余检查点并进入下一日初）：
 * - 若在 CP01_POST：执行当日 CP02 -> (若触发 D03 则停在 CP02_PRE) -> 执行当日 CP03 -> (若触发 EV-D01 则停在 CP03_PRE) -> 若为 D30 则结算，否则进入 d+1 CP01
 * - 若在 CP02_POST（刚处理完 D03）：执行当日 CP03 -> (若触发 EV-D01 则停在 CP03_PRE) -> 进入 d+1 CP01
 * - 若在 CP03_POST（刚处理完 EV-D01）：进入 d+1 CP01（若 d===30 则结算）
 */
export function advanceDay(state: SimState): EngineResult {
  const blocker = advanceBlocker(state);
  if (blocker) {
    return { ok: false, code: "BLOCKED_BY_GATE", message: blocker, state };
  }

  const next = clone(state);
  next.fastForwardTargetDay = null;

  if (next.cursor === "CP01_POST") {
    const cp02 = runCP02Pre(next);
    if (cp02.triggeredEvent) {
      return {
        ok: true,
        code: "PAUSED_AT_EVENT",
        message: `第 ${next.day} 天触发主线事件「${cp02.triggeredEvent.title}」，已在接单前暂停。`,
        state: next,
        interruptedByEvent: cp02.triggeredEvent,
      };
    }
  }

  if (next.cursor === "CP02_POST") {
    const cp03 = runCP03Pre(next);
    if (cp03.triggeredEvent) {
      return {
        ok: true,
        code: "PAUSED_AT_EVENT",
        message: `第 ${next.day} 天日末触发重大风险事件「${cp03.triggeredEvent.title}」，请先应对。`,
        state: next,
        interruptedByEvent: cp03.triggeredEvent,
      };
    }
  }

  // 此时当前日已到达 CP03_POST
  if (next.day >= next.config.horizonDays) {
    settleRound(next, false);
    return { ok: true, code: "SETTLED", message: "第 30 天业务已完成，账本正式结算冻结。", state: next };
  }

  finalizeDayTransition(next);
  enterDayCP01(next, next.day + 1);
  return {
    ok: true,
    code: "OK",
    message: `已进入第 ${next.day} 天。`,
    state: next,
  };
}

export function nextPublicNodeDay(state: SimState): number {
  const cfg = state.config;
  const publicNodes = [cfg.d02Day, cfg.obs01Day, cfg.obs02Day, cfg.horizonDays];
  for (const nodeDay of publicNodes) {
    if (nodeDay > state.day) return nodeDay;
  }
  return cfg.horizonDays;
}

/**
 * 推进至下一公开交互节点（D08 -> D13 -> D23 -> D30）：
 * 同一引擎逐日运行，不跳过自然日；途中如遇 D03 或 EV-D01 等隐藏/动态强制事项立即中断暂停。
 */
export function advanceToNextPublicNode(state: SimState): EngineResult {
  const blocker = advanceBlocker(state);
  if (blocker) {
    return { ok: false, code: "BLOCKED_BY_GATE", message: blocker, state };
  }

  const targetDay = nextPublicNodeDay(state);
  let cur = clone(state);
  cur.fastForwardTargetDay = targetDay;

  let guard = 0;
  while (guard < 40 && !cur.settled) {
    guard += 1;
    // 若已到达目标公开节点日（且不是 D30 期末需要跑完当日 CP03 结算）
    if (cur.day === targetDay && targetDay < cur.config.horizonDays && (cur.cursor === "CP01_PRE" || cur.cursor === "CP01_POST")) {
      cur.fastForwardTargetDay = null;
      return {
        ok: true,
        code: "REACHED_PUBLIC_NODE",
        message: `已逐日推进至第 ${cur.day} 天公开节点。`,
        state: cur,
      };
    }

    const step = advanceDay(cur);
    cur = step.state;
    if (!step.ok) {
      cur.fastForwardTargetDay = null;
      return step;
    }
    if (step.interruptedByEvent) {
      cur.fastForwardTargetDay = null;
      return {
        ok: true,
        code: "INTERRUPTED_BY_EVENT",
        message: `快进途中在第 ${cur.day} 天触发强制事件「${step.interruptedByEvent.title}」，已自动中断暂停。`,
        state: cur,
        interruptedByEvent: step.interruptedByEvent,
      };
    }
    if (cur.settled) {
      cur.fastForwardTargetDay = null;
      return {
        ok: true,
        code: "SETTLED",
        message: "已逐日推进至第 30 天并完成期末结算。",
        state: cur,
      };
    }
    if (cur.day === targetDay && targetDay < cur.config.horizonDays) {
      cur.fastForwardTargetDay = null;
      return {
        ok: true,
        code: "REACHED_PUBLIC_NODE",
        message: `已逐日推进至第 ${cur.day} 天公开节点。`,
        state: cur,
      };
    }
  }

  cur.fastForwardTargetDay = null;
  return { ok: true, code: "OK", message: `当前位于第 ${cur.day} 天。`, state: cur };
}

/** 合法提前结束（支持 D00 准备态及任意活跃经营时点，保留已发生状态，不跑完当日未执行步骤） */
export function endEarly(state: SimState): EngineResult {
  if (state.settled) {
    return { ok: false, code: "ALREADY_SETTLED", message: "本轮已经结束冻结。", state };
  }
  const next = clone(state);
  // 注意：依据《经营计算说明》第 3 节与第 6 节：CP02 早停保留未处理需求（未处理不可当未满足），不清空已生成的 pendingDemand！
  settleRound(next, true);
  addDecision(
    next,
    ["END_EARLY"],
    "提前结束本轮经营",
    state.day === 0 ? "D00 准备阶段" : `第 ${state.day} 天（${state.cursor}）`,
    "真实状态冻结保留，不清算库存或虚构回款"
  );
  return { ok: true, code: "TERMINATED", message: "本轮已提前结束并冻结。", state: next };
}

// ==================== 兼容快捷辅助函数 ====================

export function confirmPurchase(state: SimState, qty: Qty): EngineResult {
  const op = state.purchases.length === 0 ? "OP01" : "OP02";
  return submitOps(state, [{ op, qty }]);
}

export function confirmMarketing(
  state: SimState,
  channel: ChannelId,
  budgetYuan: number,
  focus: SkuId[]
): EngineResult {
  return submitOps(state, [{ op: "OP03", channel, budgetYuan, focus }]);
}

export function advance(state: SimState): EngineResult {
  return advanceDay(state);
}

export function shadeName(sku: SkuId, config: SimConfig = TEST_CONFIG): string {
  return config.shades.find((s) => s.id === sku)?.name ?? `色号 ${sku}`;
}

export function channelName(channel: ChannelId | null): string {
  return channel ? CHANNELS[channel].name : "未选择";
}
