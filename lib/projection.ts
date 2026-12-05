import type { BaselineComparisonResult } from "./baseline";
import {
  activeEvent,
  advanceBlocker,
  availableCash,
  cancelledPreShipQty,
  channelName,
  collectedQty,
  coreDecisionProgress,
  currentTask,
  deliveredQty,
  fenToYuan,
  guideStageCode,
  inboundAssetFen,
  netAssetsFen,
  nextPublicNodeDay,
  pendingDemandCount,
  pendingQty,
  profitCny,
  purchaseSpendFen,
  sellable,
  shippedInTransitQty,
  shippedUndeliveredAssetFen,
  TASK_DEFS,
  TASK_ORDER,
  TASK_STATUS_LABEL,
  totalAssetsFen,
  warehouseAssetFen,
  type CheckpointCursor,
  type DailyDemandRecord,
  type DailySnapshot,
  type Decision,
  type EventInstance,
  type Order,
  type Purchase,
  type Qty,
  type RiskRecord,
  type RoundLifecycle,
  type SimMessage,
  type SimState,
  type TaskId,
  type TaskStatus,
  type TaskStatusCode,
  type UnmetReasons,
} from "./sim";
import {
  CHANNELS,
  PUBLIC_EVIDENCE_CARDS,
  type ChannelId,
  type EvidenceRecord,
  type SkuId,
} from "./test-params";

/** 脱敏后的客户端/AI 可见配置（绝不包含 d03Day、externalDemandDays、externalDemandPerDay 等隐藏事件脚本） */
export type PublicConfigView = {
  configId: string;
  configVersion: string;
  engineVersion: string;
  caseId: string;
  nature: string;
  caseName: string;
  horizonDays: number;
  openingFundsYuan: number;
  prepFeeYuan: number;
  depositYuan: number;
  openingCashYuan: number;
  fxCnyPerThb: number;
  priceThb: number;
  unitGrossYuan: number;
  firstMoq: number;
  reorderMoq: number;
  orderMax: number;
  inboundDirectCostYuan: number;
  leadDays: number;
  fulfillYuan: number;
  shipPerDay: number;
  deliverDays: number;
  payoutDays: number;
  platformRate: number;
  naturalPerSku: number;
  dailyAdCapYuan: number;
  budgetMinYuan: number;
  budgetMaxYuan: number;
  publicNodes: { d01Day: number; d02Day: number; obs01Day: number; obs02Day: number; settleDay: number };
  shades: readonly { id: SkuId; name: string; subtitle: string }[];
};

export type PublicTaskRow = {
  id: TaskId;
  title: string;
  brief: string;
  gate: "START" | "TIME" | "RESULT" | "NONE";
  statusCode: TaskStatusCode;
  statusLabel: TaskStatus;
};

/** 下发给浏览器前端的安全轮次视图（不含隐藏事件未来配置，保证客户端缓存无可剧透数据） */
export type ClientRoundView = {
  roundId: string;
  stateVersion: number;
  createdAt: string;
  updatedAt: string;
  readOnly: boolean;
  config: PublicConfigView;
  lifecycle: RoundLifecycle;
  day: number;
  completedDays: number;
  cursor: CheckpointCursor;
  guideStage: string;
  coreDecisions: { completed: number; total: 3 };
  settled: boolean;
  early: boolean;
  advanceBlocker: string | null;
  nextPublicNodeDay: number;

  // 财务视图（精确到分换算元）
  finance: {
    openingFundsYuan: number;
    prepFeeYuan: number;
    depositYuan: number;
    cashYuan: number;
    fulfillReserveYuan: number;
    availableCashYuan: number;
    inboundAssetYuan: number;
    warehouseAssetYuan: number;
    shippedUndeliveredAssetYuan: number;
    receivableYuan: number;
    collectedYuan: number;
    totalAssetsYuan: number;
    netAssetsYuan: number;
    purchaseSpendYuan: number;
    marketingSpendYuan: number;
    budgetTotalYuan: number;
    budgetRemainingYuan: number;
    cumulativeGmvYuan: number;
    cumulativeSalesThb: number;
    netGmvYuan: number;
    revenueYuan: number;
    cogsYuan: number;
    grossMarginYuan: number;
    platformFeeYuan: number;
    commissionYuan: number;
    fulfillmentFeeYuan: number;
    profitYuan: number;
  };

  // 库存与商品
  inventory: {
    onHand: Qty;
    reserved: Qty;
    sellable: Qty;
    inbound: Qty;
    nonSellable: Qty;
    warehouseCostYuan: Record<SkuId, number>;
    avgUnitCostYuan: Record<SkuId, number | null>;
  };

  // 营销、接单与需求
  marketing: {
    salesQualified: boolean;
    channel: ChannelId | null;
    channelName: string;
    paused: boolean;
    focus: SkuId[];
    orderCap: number | null;
    acceptedTodayCount: number;
    pendingDemandCount: number;
    pendingDemandBySku: Qty;
    generatedDemandTotal: number;
    generatedPaidDemandTotal: number;
    processedDemandTotal: number;
    unmetByReason: UnmetReasons;
    dailyHistory: DailyDemandRecord[];
  };

  // 订单、采购、任务、事件与风险
  purchases: Purchase[];
  ordersSummary: {
    totalAccepted: number;
    cancelledPreShip: number;
    pendingShip: number;
    shippedInTransit: number;
    delivered: number;
    collected: number;
    deliveryCompletionRatio: number | null;
  };
  recentOrders: Order[];
  tasks: PublicTaskRow[];
  activeGate: ReturnType<typeof currentTask>;
  events: EventInstance[]; // 仅包含已实际触发的事件实例
  evD01TriggerCount: number;
  risks: RiskRecord[];
  d23Snapshot: DailySnapshot | null;
  d30Snapshot: DailySnapshot | null;
  cp03PreSnapshots: DailySnapshot[];
  decisions: Decision[];
  messages: SimMessage[];
  evidenceCards: EvidenceRecord[];
  baselineComparison: BaselineComparisonResult | null;
};

export function toPublicConfig(state: SimState): PublicConfigView {
  const c = state.config;
  const unitGrossFenVal = Math.floor((c.priceThb * 100 * c.fxNum * 2 + c.fxDen) / (c.fxDen * 2));
  return {
    configId: c.configId,
    configVersion: c.configVersion,
    engineVersion: c.engineVersion,
    caseId: c.caseId,
    nature: c.nature,
    caseName: c.caseName,
    horizonDays: c.horizonDays,
    openingFundsYuan: fenToYuan(c.openingFundsFen),
    prepFeeYuan: fenToYuan(c.prepFeeFen),
    depositYuan: fenToYuan(c.depositFen),
    openingCashYuan: fenToYuan(c.openingCashFen),
    fxCnyPerThb: c.fxCnyPerThb,
    priceThb: c.priceThb,
    unitGrossYuan: fenToYuan(unitGrossFenVal),
    firstMoq: c.firstMoq,
    reorderMoq: c.reorderMoq,
    orderMax: c.orderMax,
    inboundDirectCostYuan: fenToYuan(c.inboundDirectCostFenPerUnit),
    leadDays: c.leadDays,
    fulfillYuan: fenToYuan(c.fulfillFen),
    shipPerDay: c.shipPerDay,
    deliverDays: c.deliverDays,
    payoutDays: c.payoutDays,
    platformRate: c.platformRate,
    naturalPerSku: c.naturalPerSku,
    dailyAdCapYuan: fenToYuan(c.dailyAdCapFen),
    budgetMinYuan: fenToYuan(c.budgetMinFen),
    budgetMaxYuan: fenToYuan(c.budgetMaxFen),
    publicNodes: {
      d01Day: 1,
      d02Day: c.d02Day,
      obs01Day: c.obs01Day,
      obs02Day: c.obs02Day,
      settleDay: c.horizonDays,
    },
    shades: c.shades,
  };
}

export function buildClientRoundView(params: {
  roundId: string;
  stateVersion: number;
  createdAt: string;
  updatedAt: string;
  readOnly?: boolean;
  state: SimState;
  baselineComparison: BaselineComparisonResult | null;
}): ClientRoundView {
  const { roundId, stateVersion, createdAt, updatedAt, state, baselineComparison } = params;
  const sellableMap: Qty = {
    "01": sellable(state, "01"),
    "02": sellable(state, "02"),
    "03": sellable(state, "03"),
  };
  const warehouseCostYuan: Record<SkuId, number> = {
    "01": fenToYuan(state.warehouseCostPoolFen["01"]),
    "02": fenToYuan(state.warehouseCostPoolFen["02"]),
    "03": fenToYuan(state.warehouseCostPoolFen["03"]),
  };
  const avgUnitCostYuan: Record<SkuId, number | null> = {
    "01":
      state.onHand["01"] > 0
        ? fenToYuan(Math.round(state.warehouseCostPoolFen["01"] / state.onHand["01"]))
        : null,
    "02":
      state.onHand["02"] > 0
        ? fenToYuan(Math.round(state.warehouseCostPoolFen["02"] / state.onHand["02"]))
        : null,
    "03":
      state.onHand["03"] > 0
        ? fenToYuan(Math.round(state.warehouseCostPoolFen["03"] / state.onHand["03"]))
        : null,
  };

  const pendingDemandBySku: Qty = { "01": 0, "02": 0, "03": 0 };
  if (state.pendingDemand) {
    for (const g of state.pendingDemand.groups) {
      pendingDemandBySku[g.sku] += g.items.length;
    }
  }

  const totalAccepted = state.orders.length;
  const cancelledPreShip = cancelledPreShipQty(state);
  const netAccepted = totalAccepted - cancelledPreShip;
  const delivered = deliveredQty(state);

  const tasks: PublicTaskRow[] = TASK_ORDER.map((id) => {
    const def = TASK_DEFS[id];
    // 未触发前不剧透隐藏事件具体触发日
    const brief =
      id === "D03" && state.tasks.D03 === "NOT_STARTED"
        ? "潜在外部市场波动事项（仅在实际触发时公开详情）。"
        : def.brief;
    return {
      id,
      title: def.title,
      brief,
      gate: def.gate,
      statusCode: state.tasks[id],
      statusLabel: TASK_STATUS_LABEL[state.tasks[id]],
    };
  });

  const budgetRemainingFen = Math.max(
    0,
    state.budgetTotalFen - state.marketingSpendFen - state.committedMarketingFen
  );

  return {
    roundId,
    stateVersion,
    createdAt,
    updatedAt,
    readOnly: Boolean(params.readOnly || state.settled),
    config: toPublicConfig(state),
    lifecycle: state.lifecycle,
    day: state.day,
    completedDays: state.completedDays,
    cursor: state.cursor,
    guideStage: guideStageCode(state),
    coreDecisions: coreDecisionProgress(state),
    settled: state.settled,
    early: state.early,
    advanceBlocker: advanceBlocker(state),
    nextPublicNodeDay: nextPublicNodeDay(state),

    finance: {
      openingFundsYuan: fenToYuan(state.openingFundsFen),
      prepFeeYuan: fenToYuan(state.prepFeeFen),
      depositYuan: fenToYuan(state.depositFen),
      cashYuan: fenToYuan(state.cashFen),
      fulfillReserveYuan: fenToYuan(state.fulfillReserveFen),
      availableCashYuan: availableCash(state),
      inboundAssetYuan: fenToYuan(inboundAssetFen(state)),
      warehouseAssetYuan: fenToYuan(warehouseAssetFen(state)),
      shippedUndeliveredAssetYuan: fenToYuan(shippedUndeliveredAssetFen(state)),
      receivableYuan: fenToYuan(state.receivableFen),
      collectedYuan: fenToYuan(state.collectedFen),
      totalAssetsYuan: fenToYuan(totalAssetsFen(state)),
      netAssetsYuan: fenToYuan(netAssetsFen(state)),
      purchaseSpendYuan: fenToYuan(purchaseSpendFen(state)),
      marketingSpendYuan: fenToYuan(state.marketingSpendFen),
      budgetTotalYuan: fenToYuan(state.budgetTotalFen),
      budgetRemainingYuan: fenToYuan(budgetRemainingFen),
      cumulativeGmvYuan: fenToYuan(state.cumulativeGmvFen),
      cumulativeSalesThb: totalAccepted * state.config.priceThb,
      netGmvYuan: fenToYuan(state.netGmvFen),
      revenueYuan: fenToYuan(state.revenueFen),
      cogsYuan: fenToYuan(state.cogsFen),
      grossMarginYuan: fenToYuan(state.revenueFen - state.cogsFen),
      platformFeeYuan: fenToYuan(state.platformFeeFen),
      commissionYuan: fenToYuan(state.commissionFen),
      fulfillmentFeeYuan: fenToYuan(state.fulfillmentFen),
      profitYuan: profitCny(state),
    },

    inventory: {
      onHand: { ...state.onHand },
      reserved: { ...state.reserved },
      sellable: sellableMap,
      inbound: { ...state.inbound },
      nonSellable: { ...state.nonSellable },
      warehouseCostYuan,
      avgUnitCostYuan,
    },

    marketing: {
      salesQualified: state.salesQualified,
      channel: state.channel,
      channelName: channelName(state.channel),
      paused: state.paused,
      focus: [...state.focus],
      orderCap: state.orderCap,
      acceptedTodayCount: state.acceptedTodayCount,
      pendingDemandCount: pendingDemandCount(state),
      pendingDemandBySku,
      generatedDemandTotal: state.generatedDemandTotal,
      generatedPaidDemandTotal: state.generatedPaidDemandTotal,
      processedDemandTotal: state.processedDemandTotal,
      unmetByReason: { ...state.unmetByReason },
      dailyHistory: state.dailyHistory,
    },

    purchases: state.purchases,
    ordersSummary: {
      totalAccepted,
      cancelledPreShip,
      pendingShip: pendingQty(state),
      shippedInTransit: shippedInTransitQty(state),
      delivered,
      collected: collectedQty(state),
      deliveryCompletionRatio: netAccepted > 0 ? Number((delivered / netAccepted).toFixed(4)) : null,
    },
    recentOrders: state.orders.slice(-80).reverse(),
    tasks,
    activeGate: currentTask(state),
    events: state.events,
    evD01TriggerCount: state.evD01TriggerCount,
    risks: state.risks,
    d23Snapshot: state.d23Snapshot,
    d30Snapshot: state.d30Snapshot,
    cp03PreSnapshots: state.cp03PreSnapshots,
    decisions: state.decisions,
    messages: state.messages,
    evidenceCards: PUBLIC_EVIDENCE_CARDS,
    baselineComparison: state.settled ? baselineComparison : null,
  };
}

/**
 * 供 AI 队友对接的可信可见状态快照（AI-FINAL 边界）：
 * - 绑定 roundId、stateVersion、当前日期/CP/任务、已公开事件、允许的 OP 列表
 * - 严格剥离未触发隐藏事件脚本、其他轮次与未结束前的 BASE-001 私有答案
 * - 同时附带兼容现有 agent/schemas.py SimState 的 legacySimState 字段，降低队友联调改造成本
 */
export function buildAiVisibleSnapshot(view: ClientRoundView, rawState: SimState) {
  const evt = activeEvent(rawState);
  const allowedOps: string[] = [];
  if (rawState.lifecycle === "ACTIVE" && !rawState.settled) {
    if (evt?.eventCode === "EV-M01") {
      allowedOps.push("OP02", "OP04(仅减预算)", "OP05", "OP06", "OP07(仅设或降上限)", "OP08(独占)");
    } else if (evt?.eventCode === "EV-D01") {
      allowedOps.push("OP04(仅减预算)", "OP05", "OP07(仅设或降上限)", "OP08(独占)");
    } else {
      if (rawState.purchases.length === 0 && rawState.day === 1) allowedOps.push("OP01");
      if (rawState.purchases.length > 0) allowedOps.push("OP02");
      if (rawState.tasks.D02 === "PENDING" && rawState.channel === null) allowedOps.push("OP03");
      if (rawState.channel === "M02" || rawState.channel === "M03") {
        allowedOps.push("OP04", "OP06");
        if (!rawState.paused) allowedOps.push("OP05");
      }
      allowedOps.push("OP07");
    }
  }

  return {
    contractVersion: "DELIVERY-V1.0-AI-SNAPSHOT",
    roundId: view.roundId,
    stateVersion: view.stateVersion,
    lifecycle: view.lifecycle,
    day: view.day,
    completedDays: view.completedDays,
    checkpoint: view.cursor,
    guideStage: view.guideStage,
    settled: view.settled,
    activeEventInstanceId: evt?.instanceId ?? null,
    allowedOps,
    publicConfig: view.config,
    finance: view.finance,
    inventory: view.inventory,
    marketing: {
      channel: view.marketing.channel,
      channelLabel: view.marketing.channel ? CHANNELS[view.marketing.channel].name : "未选择",
      paused: view.marketing.paused,
      focus: view.marketing.focus,
      orderCap: view.marketing.orderCap,
      acceptedTodayCount: view.marketing.acceptedTodayCount,
      pendingDemandCount: view.marketing.pendingDemandCount,
    },
    ordersSummary: view.ordersSummary,
    activeGate: view.activeGate,
    publicEvents: view.events,
    activeRisks: view.risks.filter((r) => r.active),
    recentDecisions: view.decisions.slice(-10),
    evidenceData: PUBLIC_EVIDENCE_CARDS,
    settlementComparison:
      view.settled && view.baselineComparison?.available ? view.baselineComparison : null,
    // 兼容队友现有 agent/schemas.py SimState 结构的投影（只含当前可见数值）
    legacyAgentSimState: {
      version: 3,
      day: Math.max(1, view.day),
      settled: view.settled,
      early: view.early,
      cp02Day: rawState.executedSteps.includes(`D${view.day}:CP02`) ? view.day : 0,
      cashCny: view.finance.cashYuan,
      fulfillReserveCny: view.finance.fulfillReserveYuan,
      marketingSpendCny: view.finance.marketingSpendYuan,
      budgetTotal: view.finance.budgetTotalYuan,
      budgetLeft: view.finance.budgetRemainingYuan,
      channel: view.marketing.channel,
      paused: view.marketing.paused,
      focus: view.marketing.focus,
      orderCap: view.marketing.orderCap ?? 9999,
      onHand: view.inventory.onHand,
      reserved: view.inventory.reserved,
      inbound: view.inventory.inbound,
      avgCost: {
        "01": view.inventory.avgUnitCostYuan["01"] ?? 0,
        "02": view.inventory.avgUnitCostYuan["02"] ?? 0,
        "03": view.inventory.avgUnitCostYuan["03"] ?? 0,
      },
      purchases: view.purchases.map((p) => ({
        id: p.id,
        day: p.day,
        qty: p.qty,
        spendCny: fenToYuan(p.spendFen),
        unitCost: fenToYuan(p.landedUnitCostFen),
        arriveDay: p.arriveDay,
        status: p.status,
      })),
      orders: view.recentOrders.map((o) => ({
        id: o.id,
        n: o.n,
        day: o.day,
        sku: o.sku,
        source: o.source,
        grossCny: fenToYuan(o.grossFen),
        status: o.status === "发货前取消" ? "待发货" : o.status,
        shipDay: o.shipDay,
        deliverDay: o.deliverDay,
        payoutDay: o.payoutDay,
        cogsCny: o.cogsFen !== undefined ? fenToYuan(o.cogsFen) : undefined,
        receivableCny: o.receivableFen !== undefined ? fenToYuan(o.receivableFen) : undefined,
      })),
      revenueCny: view.finance.revenueYuan,
      platformFeeCny: view.finance.platformFeeYuan,
      commissionCny: view.finance.commissionYuan,
      cogsCny: view.finance.cogsYuan,
      fulfillmentCny: view.finance.fulfillmentFeeYuan,
      collectedCny: view.finance.collectedYuan,
      receivableCny: view.finance.receivableYuan,
      tasks: Object.fromEntries(view.tasks.map((t) => [t.id, t.statusLabel])),
      decisions: view.decisions.slice(-15),
      messages: view.messages.slice(0, 15),
      seq: rawState.seq,
    },
  };
}
