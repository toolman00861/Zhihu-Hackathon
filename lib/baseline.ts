import {
  availableCashFen,
  buildSnapshot,
  cancelledPreShipQty,
  clone,
  confirmObserve,
  confirmPrepareStep,
  createPreparingState,
  deliveredQty,
  endEarly,
  enterDayCP01,
  fenToYuan,
  netAssetsFen,
  pendingDemandCount,
  pendingQty,
  previewPurchase,
  profitFen,
  runCP02Pre,
  runCP03Pre,
  startRoundFromPreparing,
  submitOps,
  totalPurchasedUnits,
  warehouseAssetFen,
  type CheckpointCursor,
  type DraftOp,
  type Qty,
  type SimState,
} from "./sim";
import { SKU_IDS, type SimConfig } from "./test-params";

export type EvalCategory =
  | "盈利表现"
  | "资金周转"
  | "市场承接"
  | "库存效率"
  | "履约表现"
  | "营销投入";

export type MetricUnit = "CNY" | "PCT" | "COUNT" | "TIMES";

export type CmpMetricRow = {
  id: string;
  category: EvalCategory;
  name: string;
  unit: MetricUnit;
  formulaNote: string;
  userValue: number | null;
  userDisplay: string;
  baseValue: number | null;
  baseDisplay: string;
  diffValue: number | null;
  diffDisplay: string;
};

export type TrendPoint = {
  day: number;
  userAvailableCashYuan: number;
  userProfitYuan: number;
  userBacklog: number;
  baseAvailableCashYuan: number | null;
  baseProfitYuan: number | null;
  baseBacklog: number | null;
};

export type BaselineComparisonResult = {
  available: boolean;
  reason?: string;
  alignedBoundary: {
    day: number;
    cursor: CheckpointCursor;
    isNormalCompletion: boolean;
  };
  metrics: CmpMetricRow[]; // CMP-01 .. CMP-18
  supplementary: CmpMetricRow[]; // 3 补充指标
  unmetBreakdown: {
    user: { total: number; qualification: number; stockout: number; orderCap: number; cash: number };
    base: { total: number; qualification: number; stockout: number; orderCap: number; cash: number } | null;
  };
  trends: TrendPoint[];
  baselineDecisions: { day: number; checkpoint: CheckpointCursor; title: string; after: string }[];
  baselineStateSummary?: {
    acceptedOrders: number;
    deliveredOrders: number;
    gmvYuan: number;
    availableCashYuan: number;
    profitYuan: number;
    netAssetsYuan: number;
    maxBacklog: number | null;
  };
};

/**
 * 若正式配置下预设 200/200/200 首购不合法，从所有合法分色方案中搜索：
 * 1. 总成本（分）最低 -> 2. 总数量最少 -> 3. 与公开权重距离最小 -> 4. 固定 SKU 字典序稳定升序
 */
function findFallbackFirstPurchase(initialState: SimState): Qty | null {
  const preset: Qty = { "01": 200, "02": 200, "03": 200 };
  if (previewPurchase(initialState, preset).ok) return preset;

  const cfg = initialState.config;
  const sumW = cfg.skuWeights["01"] + cfg.skuWeights["02"] + cfg.skuWeights["03"];
  let best: {
    qty: Qty;
    spendFen: number;
    total: number;
    weightDist: number;
  } | null = null;

  for (let total = cfg.firstMoq; total <= cfg.orderMax; total += 1) {
    // 先快速检查该总量在整单层面是否有合法单价与足够资金
    const quick = previewPurchase(initialState, { "01": total, "02": 0, "03": 0 });
    if (!quick.ok) continue;
    if (best && quick.spendFen > best.spendFen) continue;

    // 对该总量寻找最接近公开权重比的分色组合
    const target01 = Math.round((total * cfg.skuWeights["01"]) / sumW);
    const target02 = Math.round((total * cfg.skuWeights["02"]) / sumW);
    const candidates01 = Array.from(
      new Set([target01, Math.max(0, target01 - 1), Math.min(total, target01 + 1), 0, total])
    ).filter((v) => v >= 0 && v <= total);

    for (const q1 of candidates01) {
      const remAfter1 = total - q1;
      const candidates02 = Array.from(
        new Set([
          Math.min(remAfter1, target02),
          Math.max(0, Math.min(remAfter1, target02 - 1)),
          Math.min(remAfter1, target02 + 1),
          0,
          remAfter1,
        ])
      ).filter((v) => v >= 0 && v <= remAfter1);

      for (const q2 of candidates02) {
        const q3 = total - q1 - q2;
        const qty: Qty = { "01": q1, "02": q2, "03": q3 };
        const check = previewPurchase(initialState, qty);
        if (!check.ok) continue;
        const dist =
          Math.abs(q1 * sumW - total * cfg.skuWeights["01"]) +
          Math.abs(q2 * sumW - total * cfg.skuWeights["02"]) +
          Math.abs(q3 * sumW - total * cfg.skuWeights["03"]);

        if (
          !best ||
          check.spendFen < best.spendFen ||
          (check.spendFen === best.spendFen && total < best.total) ||
          (check.spendFen === best.spendFen && total === best.total && dist < best.weightDist) ||
          (check.spendFen === best.spendFen &&
            total === best.total &&
            dist === best.weightDist &&
            (q1 < best.qty["01"] || (q1 === best.qty["01"] && q2 < best.qty["02"])))
        ) {
          best = { qty, spendFen: check.spendFen, total, weightDist: dist };
        }
      }
    }
  }

  return best ? best.qty : null;
}

function minFiniteCap(candidates: (number | null | undefined)[]): number {
  const nums = candidates.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  return nums.length > 0 ? Math.min(...nums) : 30;
}

/**
 * 在同一配置与同一引擎上独立回放 BASE-001 路线，精确对齐指定的 (stopDay, stopCursor, isNormalEnd)
 * 绝不读取用户的任何决策或状态。
 */
export function runBaselineReplay(
  config: SimConfig,
  stopDay: number,
  stopCursor: CheckpointCursor,
  isNormalEnd: boolean
): { ok: boolean; error?: string; state?: SimState } {
  if (stopDay <= 0 || stopCursor === "D00") {
    return { ok: false, error: "D00 准备阶段提前结束，不执行经营基准比较。" };
  }

  let base = createPreparingState(clone(config));
  base = confirmPrepareStep(base, "PRE01").state;
  base = confirmPrepareStep(base, "PRE02").state;
  base = confirmPrepareStep(base, "PRE03").state;
  const started = startRoundFromPreparing(base);
  if (!started.ok) return { ok: false, error: started.message };
  base = started.state;

  const finalDay = Math.min(stopDay, config.horizonDays);

  for (let d = 1; d <= finalDay; d += 1) {
    if (d > 1) {
      if (base.day === config.obs01Day && base.tasks.OBS01 === "PENDING") base.tasks.OBS01 = "SKIPPED";
      if (base.day === config.obs02Day && base.tasks.OBS02 === "PENDING") base.tasks.OBS02 = "SKIPPED";
      enterDayCP01(base, d);
    }

    // 对齐点 1：CP01_PRE（日初自动业务已完成，当日必要决策执行前）
    if (d === finalDay && stopCursor === "CP01_PRE") {
      base.cursor = "CP01_PRE";
      base = endEarly(base).state;
      return { ok: true, state: base };
    }

    // BASE-001 CP01 策略动作
    if (d === 1 && base.tasks.D01 === "PENDING") {
      const firstQty = findFallbackFirstPurchase(base);
      if (!firstQty) {
        return { ok: false, error: "当前配置下不存在可负担的合法首购方案，无法生成基准路线。" };
      }
      const res = submitOps(base, [{ op: "OP01", qty: firstQty }]);
      if (!res.ok) return { ok: false, error: res.message };
      base = res.state;
    }

    if (d === config.d02Day && base.tasks.D02 === "PENDING") {
      const tryM02 = submitOps(base, [
        { op: "OP03", channel: "M02", budgetYuan: 300, focus: [...SKU_IDS] },
      ]);
      if (tryM02.ok) {
        base = tryM02.state;
      } else {
        const fallbackM01 = submitOps(base, [
          { op: "OP03", channel: "M01", budgetYuan: 0, focus: [...SKU_IDS] },
        ]);
        if (!fallbackM01.ok) return { ok: false, error: fallbackM01.message };
        base = fallbackM01.state;
      }
    }

    // 若此前触发过 EV-D01 临时归零限单，且积压已实际清零，则在 d < 30 恢复有限接单（推广保持暂停）
    if (
      d < config.horizonDays &&
      base.evD01PrePauseCap !== undefined &&
      pendingQty(base) === 0 &&
      base.orderCap === 0
    ) {
      const targetRestore = minFiniteCap([
        base.evD01PrePauseCap,
        base.strategyOrderCap,
        config.shipPerDay,
      ]);
      if (targetRestore !== base.orderCap) {
        const restoreRes = submitOps(base, [{ op: "OP07", cap: targetRestore }]);
        if (restoreRes.ok) base = restoreRes.state;
      }
      base.evD01PrePauseCap = undefined;
    }

    if (base.tasks.OBS01 === "PENDING") {
      base = confirmObserve(base, "OBS01").state;
    }
    if (base.tasks.OBS02 === "PENDING") {
      base = confirmObserve(base, "OBS02").state;
    }
    base.cursor = "CP01_POST";

    // 对齐点 2：CP01_POST
    if (d === finalDay && stopCursor === "CP01_POST") {
      base = endEarly(base).state;
      return { ok: true, state: base };
    }

    // 执行当日 CP02
    const cp02 = runCP02Pre(base);

    // 对齐点 3：CP02_PRE（当日推广与潜需已生成锁定，D03 事件决策前）
    if (d === finalDay && stopCursor === "CP02_PRE") {
      base.cursor = "CP02_PRE";
      base = endEarly(base).state;
      return { ok: true, state: base };
    }

    // BASE-001 应对 D03（EV-M01）：cap = min(原cap, max(0, 当日发货能力 - 历史积压))，不补货、不增预算
    if (cp02.triggeredEvent && cp02.triggeredEvent.eventCode === "EV-M01") {
      const residualCap = Math.max(0, config.shipPerDay - pendingQty(base));
      const targetCap =
        base.orderCap === null ? residualCap : Math.min(base.orderCap, residualCap);
      const op: DraftOp =
        targetCap === base.orderCap ? { op: "OP08" } : { op: "OP07", cap: targetCap };
      const evRes = submitOps(base, [op], {
        eventInstanceId: cp02.triggeredEvent.instanceId,
      });
      if (!evRes.ok) return { ok: false, error: evRes.message };
      base = evRes.state;
    }
    base.cursor = "CP02_POST";

    // 对齐点 4：CP02_POST
    if (d === finalDay && stopCursor === "CP02_POST") {
      base = endEarly(base).state;
      return { ok: true, state: base };
    }

    // 执行当日 CP03
    const cp03 = runCP03Pre(base);

    // 对齐点 5：CP03_PRE（当日接单、FIFO、原日末快照已完成，EV-D01 事件应对前）
    if (d === finalDay && stopCursor === "CP03_PRE") {
      base.cursor = "CP03_PRE";
      base = endEarly(base).state;
      return { ok: true, state: base };
    }

    // BASE-001 应对 EV-D01：cap = 0，暂停后续有效推广
    if (cp03.triggeredEvent && cp03.triggeredEvent.eventCode === "EV-D01") {
      const evOps: DraftOp[] = [];
      if (base.orderCap !== 0) evOps.push({ op: "OP07", cap: 0 });
      if ((base.channel === "M02" || base.channel === "M03") && !base.paused) {
        evOps.push({ op: "OP05" });
      }
      if (evOps.length === 0) evOps.push({ op: "OP08" });
      const evRes = submitOps(base, evOps, {
        eventInstanceId: cp03.triggeredEvent.instanceId,
      });
      if (!evRes.ok) return { ok: false, error: evRes.message };
      base = evRes.state;
    }
    base.cursor = "CP03_POST";
    base.completedDays = d;

    // 对齐点 6：CP03_POST（期末正常完成或该日末早停）
    if (d === finalDay && stopCursor === "CP03_POST") {
      if (isNormalEnd && d === config.horizonDays) {
        base.settled = true;
        base.early = false;
        base.lifecycle = "COMPLETED";
        base.tasks.SYS02 = "COMPLETED";
        base.tasks.REV01 = "COMPLETED";
        base.d30Snapshot = buildSnapshot(base, "CP03_POST");
      } else {
        base = endEarly(base).state;
      }
      return { ok: true, state: base };
    }
  }

  return { ok: true, state: base };
}

// ==================== 18 项 CMP 指标与 3 项补充指标计算 ====================

export type RawMetrics = {
  cmp01ProfitYuan: number | null;
  cmp02RoiPct: number | null;
  cmp03NetAssetsYuan: number | null;
  cmp04AvailableCashYuan: number | null;
  cmp05FulfillReserveYuan: number | null;
  cmp06PendingSettlementYuan: number | null;
  cmp07CumulativeGmvYuan: number | null;
  cmp08RevenueYuan: number | null;
  cmp09AcceptedOrders: number | null;
  cmp10DeliveredOrders: number | null;
  cmp11UnmetDemand: number | null;
  cmp11MainReasonLabel: string;
  cmp12AcceptanceRatePct: number | null;
  cmp13PurchaseConversionPct: number | null;
  cmp14WarehouseAssetYuan: number | null;
  cmp15MaxEodBacklog: number | null;
  cmp16EndingPendingShip: number | null;
  cmp17EvD01Count: number | null;
  cmp18MarketingSpendYuan: number | null;
  sup01OperatingMarginPct: number | null;
  sup02DeliveryCompletionPct: number | null;
  sup03SimulatedIncrementalDemandCostYuan: number | null;
};

function unmetMainReasonText(state: SimState): string {
  const u = state.unmetByReason;
  const total = u.qualification + u.stockout + u.orderCap + u.cash;
  if (total === 0) return "无未满足需求";
  const parts: string[] = [];
  if (u.qualification > 0) parts.push(`资格 ${u.qualification}`);
  if (u.stockout > 0) parts.push(`缺货 ${u.stockout}`);
  if (u.orderCap > 0) parts.push(`限单 ${u.orderCap}`);
  if (u.cash > 0) parts.push(`资金 ${u.cash}`);
  return parts.join(" / ");
}

export function extractCmpMetrics(state: SimState): RawMetrics {
  if (state.day === 0 && state.lifecycle === "PREPARING") {
    return {
      cmp01ProfitYuan: null,
      cmp02RoiPct: null,
      cmp03NetAssetsYuan: null,
      cmp04AvailableCashYuan: null,
      cmp05FulfillReserveYuan: null,
      cmp06PendingSettlementYuan: null,
      cmp07CumulativeGmvYuan: null,
      cmp08RevenueYuan: null,
      cmp09AcceptedOrders: null,
      cmp10DeliveredOrders: null,
      cmp11UnmetDemand: null,
      cmp11MainReasonLabel: "D00 不适用",
      cmp12AcceptanceRatePct: null,
      cmp13PurchaseConversionPct: null,
      cmp14WarehouseAssetYuan: null,
      cmp15MaxEodBacklog: null,
      cmp16EndingPendingShip: null,
      cmp17EvD01Count: null,
      cmp18MarketingSpendYuan: null,
      sup01OperatingMarginPct: null,
      sup02DeliveryCompletionPct: null,
      sup03SimulatedIncrementalDemandCostYuan: null,
    };
  }

  const profit = profitFen(state);
  const accepted = state.orders.length;
  const cancelled = cancelledPreShipQty(state);
  const delivered = deliveredQty(state);
  const processed = state.processedDemandTotal;
  const unmet = processed - accepted;
  const totalPurchased = totalPurchasedUnits(state);

  const maxBacklog =
    state.cp03PreSnapshots.length > 0
      ? Math.max(...state.cp03PreSnapshots.map((s) => s.pendingShipOrders))
      : null;

  const roiPct = state.openingFundsFen > 0 ? (profit / state.openingFundsFen) * 100 : null;
  const acceptanceRatePct = processed > 0 ? (accepted / processed) * 100 : null;
  const purchaseConvPct = totalPurchased > 0 ? (delivered / totalPurchased) * 100 : null;

  const operatingMarginPct = state.revenueFen > 0 ? (profit / state.revenueFen) * 100 : null;
  const netAccepted = accepted - cancelled;
  const deliveryCompPct = netAccepted > 0 ? (delivered / netAccepted) * 100 : null;
  const simIncrementalCostYuan =
    state.generatedPaidDemandTotal > 0
      ? fenToYuan(state.marketingSpendFen) / state.generatedPaidDemandTotal
      : null;

  return {
    cmp01ProfitYuan: fenToYuan(profit),
    cmp02RoiPct: roiPct !== null ? Number(roiPct.toFixed(2)) : null,
    cmp03NetAssetsYuan: fenToYuan(netAssetsFen(state)),
    cmp04AvailableCashYuan: fenToYuan(availableCashFen(state)),
    cmp05FulfillReserveYuan: fenToYuan(state.fulfillReserveFen),
    cmp06PendingSettlementYuan: fenToYuan(state.receivableFen),
    cmp07CumulativeGmvYuan: fenToYuan(state.cumulativeGmvFen),
    cmp08RevenueYuan: fenToYuan(state.revenueFen),
    cmp09AcceptedOrders: accepted,
    cmp10DeliveredOrders: delivered,
    cmp11UnmetDemand: unmet,
    cmp11MainReasonLabel: unmetMainReasonText(state),
    cmp12AcceptanceRatePct: acceptanceRatePct !== null ? Number(acceptanceRatePct.toFixed(2)) : null,
    cmp13PurchaseConversionPct: purchaseConvPct !== null ? Number(purchaseConvPct.toFixed(2)) : null,
    cmp14WarehouseAssetYuan: fenToYuan(warehouseAssetFen(state)),
    cmp15MaxEodBacklog: maxBacklog,
    cmp16EndingPendingShip: pendingQty(state),
    cmp17EvD01Count: state.evD01TriggerCount,
    cmp18MarketingSpendYuan: fenToYuan(state.marketingSpendFen),
    sup01OperatingMarginPct: operatingMarginPct !== null ? Number(operatingMarginPct.toFixed(2)) : null,
    sup02DeliveryCompletionPct: deliveryCompPct !== null ? Number(deliveryCompPct.toFixed(2)) : null,
    sup03SimulatedIncrementalDemandCostYuan:
      simIncrementalCostYuan !== null ? Number(simIncrementalCostYuan.toFixed(2)) : null,
  };
}

function fmtValue(val: number | null, unit: MetricUnit, extraSuffix = ""): string {
  if (val === null || !Number.isFinite(val)) return "N/A";
  if (unit === "CNY") {
    const sign = val < 0 ? "-" : "";
    return `${sign}¥${Math.abs(val).toFixed(2)}${extraSuffix}`;
  }
  if (unit === "PCT") {
    return `${val.toFixed(2)}%${extraSuffix}`;
  }
  if (unit === "TIMES") {
    return `${val} 次${extraSuffix}`;
  }
  return `${val} 单${extraSuffix}`;
}

function fmtDiff(userVal: number | null, baseVal: number | null, unit: MetricUnit): { diff: number | null; text: string } {
  if (userVal === null || baseVal === null) return { diff: null, text: "N/A" };
  const raw = Number((userVal - baseVal).toFixed(2));
  const sign = raw > 0 ? "+" : raw < 0 ? "-" : "";
  const abs = Math.abs(raw);
  if (unit === "CNY") return { diff: raw, text: `${sign}¥${abs.toFixed(2)}` };
  if (unit === "PCT") return { diff: raw, text: `${sign}${abs.toFixed(2)} pp` };
  if (unit === "TIMES") return { diff: raw, text: `${sign}${abs} 次` };
  return { diff: raw, text: `${sign}${abs} 单` };
}

function makeRow(
  id: string,
  category: EvalCategory,
  name: string,
  unit: MetricUnit,
  formulaNote: string,
  uVal: number | null,
  bVal: number | null,
  uExtra = "",
  bExtra = ""
): CmpMetricRow {
  const { diff, text } = fmtDiff(uVal, bVal, unit);
  return {
    id,
    category,
    name,
    unit,
    formulaNote,
    userValue: uVal,
    userDisplay: fmtValue(uVal, unit, uExtra),
    baseValue: bVal,
    baseDisplay: bVal === null && uVal !== null ? "N/A" : fmtValue(bVal, unit, bExtra),
    diffValue: diff,
    diffDisplay: text,
  };
}

/** 生成完整的用户 vs BASE-001 比较报告（基准若因极端配置失败仅隐藏比较，不影响实际结算） */
export function buildBaselineComparison(userState: SimState): BaselineComparisonResult {
  const isNormalCompletion = userState.lifecycle === "COMPLETED" && !userState.early;
  const alignedBoundary = {
    day: userState.day,
    cursor: userState.cursor,
    isNormalCompletion,
  };

  if (userState.day === 0) {
    return {
      available: false,
      reason: "本轮在 D00 准备阶段提前终止，尚未产生经营记录，不适用基准路线比较。",
      alignedBoundary,
      metrics: [],
      supplementary: [],
      unmetBreakdown: {
        user: { total: 0, ...userState.unmetByReason },
        base: null,
      },
      trends: [],
      baselineDecisions: [],
    };
  }

  const replay = runBaselineReplay(
    userState.config,
    userState.day,
    userState.cursor,
    isNormalCompletion
  );

  const u = extractCmpMetrics(userState);
  const baseState = replay.ok ? replay.state ?? null : null;
  const b = baseState ? extractCmpMetrics(baseState) : null;

  const uUnmetExtra = u.cmp11UnmetDemand && u.cmp11UnmetDemand > 0 ? `（${u.cmp11MainReasonLabel}）` : "";
  const bUnmetExtra = b && b.cmp11UnmetDemand && b.cmp11UnmetDemand > 0 ? `（${b.cmp11MainReasonLabel}）` : "";

  const metrics: CmpMetricRow[] = [
    makeRow("CMP-01", "盈利表现", "经营利润", "CNY", "累计营业收入 − COGS − 准备/推广/平台/达人/发货已发生费用", u.cmp01ProfitYuan, b?.cmp01ProfitYuan ?? null),
    makeRow("CMP-02", "盈利表现", "经营资本回报率", "PCT", "累计经营利润 / 初始投入（¥12,000）× 100%", u.cmp02RoiPct, b?.cmp02RoiPct ?? null),
    makeRow("CMP-03", "盈利表现", "净资产", "CNY", "总资产 − 实际负债（守恒等于初始投入 + 累计经营利润）", u.cmp03NetAssetsYuan, b?.cmp03NetAssetsYuan ?? null),
    makeRow("CMP-04", "资金周转", "期末可用资金", "CNY", "期末现金 − 履约资金预留", u.cmp04AvailableCashYuan, b?.cmp04AvailableCashYuan ?? null),
    makeRow("CMP-05", "资金周转", "期末履约预留", "CNY", "有效待发货订单锁定履约费合计", u.cmp05FulfillReserveYuan, b?.cmp05FulfillReserveYuan ?? null),
    makeRow("CMP-06", "资金周转", "平台待结算款", "CNY", "已有效交付尚未实际到账净额", u.cmp06PendingSettlementYuan, b?.cmp06PendingSettlementYuan ?? null),
    makeRow("CMP-07", "市场承接", "累计 GMV", "CNY", "全部历史承接订单商品总额（含发货前取消）", u.cmp07CumulativeGmvYuan, b?.cmp07CumulativeGmvYuan ?? null),
    makeRow("CMP-08", "市场承接", "营业收入", "CNY", "已有效交付订单确认商品收入合计", u.cmp08RevenueYuan, b?.cmp08RevenueYuan ?? null),
    makeRow("CMP-09", "市场承接", "实际承接订单", "COUNT", "累计正式承接订单数", u.cmp09AcceptedOrders, b?.cmp09AcceptedOrders ?? null),
    makeRow("CMP-10", "履约表现", "有效交付", "COUNT", "累计已完成交付订单数（含已回款）", u.cmp10DeliveredOrders, b?.cmp10DeliveredOrders ?? null),
    makeRow("CMP-11", "市场承接", "未满足需求", "COUNT", "已处理潜需 − 累计承接（不含早停未处理潜需）", u.cmp11UnmetDemand, b?.cmp11UnmetDemand ?? null, uUnmetExtra, bUnmetExtra),
    makeRow("CMP-12", "市场承接", "承接率", "PCT", "累计承接 / 已处理潜需 × 100%", u.cmp12AcceptanceRatePct, b?.cmp12AcceptanceRatePct ?? null),
    makeRow("CMP-13", "库存效率", "商品采购转化率", "PCT", "有效交付件数 / 累计成功采购件数（含在途）× 100%", u.cmp13PurchaseConversionPct, b?.cmp13PurchaseConversionPct ?? null),
    makeRow("CMP-14", "库存效率", "仓内商品资产", "CNY", "期末仓内成本池合计（含预留，不含在途与运输中）", u.cmp14WarehouseAssetYuan, b?.cmp14WarehouseAssetYuan ?? null),
    makeRow("CMP-15", "履约表现", "最大日末积压", "COUNT", "已完成 CP03 原始日末快照最大待发货单数", u.cmp15MaxEodBacklog, b?.cmp15MaxEodBacklog ?? null),
    makeRow("CMP-16", "履约表现", "期末待发货", "COUNT", "冻结状态待发货订单数", u.cmp16EndingPendingShip, b?.cmp16EndingPendingShip ?? null),
    makeRow("CMP-17", "履约表现", "动态重大事件次数", "TIMES", "实际触发 EV-D01 重大积压事件实例次数", u.cmp17EvD01Count, b?.cmp17EvD01Count ?? null),
    makeRow("CMP-18", "营销投入", "累计实际营销支出", "CNY", "预算内实际支付推广费（不含 M02 交付达人佣金）", u.cmp18MarketingSpendYuan, b?.cmp18MarketingSpendYuan ?? null),
  ];

  const supplementary: CmpMetricRow[] = [
    makeRow("SUP-01", "盈利表现", "经营利润率", "PCT", "经营利润 / 营业收入 × 100%", u.sup01OperatingMarginPct, b?.sup01OperatingMarginPct ?? null),
    makeRow("SUP-02", "履约表现", "交付完成比例", "PCT", "有效交付 / (累计承接 − 发货前取消) × 100%（非准时交付率）", u.sup02DeliveryCompletionPct, b?.sup02DeliveryCompletionPct ?? null),
    makeRow("SUP-03", "营销投入", "模拟增量需求成本", "CNY", "累计实际推广支出 / 生成营销增量潜需（非真实广告 CPA）", u.sup03SimulatedIncrementalDemandCostYuan, b?.sup03SimulatedIncrementalDemandCostYuan ?? null),
  ];

  // 逐日 CP03_PRE 原日末快照趋势对齐（若早停在当日未完成 CP03，附加最终冻结边界点）
  const baseByDay = new Map<number, (typeof userState.cp03PreSnapshots)[number]>();
  if (baseState) {
    for (const s of baseState.cp03PreSnapshots) baseByDay.set(s.day, s);
  }
  const trends: TrendPoint[] = userState.cp03PreSnapshots.map((us) => {
    const bs = baseByDay.get(us.day);
    return {
      day: us.day,
      userAvailableCashYuan: fenToYuan(us.availableCashFen),
      userProfitYuan: fenToYuan(us.profitFen),
      userBacklog: us.pendingShipOrders,
      baseAvailableCashYuan: bs ? fenToYuan(bs.availableCashFen) : null,
      baseProfitYuan: bs ? fenToYuan(bs.profitFen) : null,
      baseBacklog: bs ? bs.pendingShipOrders : null,
    };
  });

  if (
    userState.day > 0 &&
    !userState.cp03PreSnapshots.some((s) => s.day === userState.day)
  ) {
    trends.push({
      day: userState.day,
      userAvailableCashYuan: fenToYuan(availableCashFen(userState)),
      userProfitYuan: fenToYuan(profitFen(userState)),
      userBacklog: pendingQty(userState),
      baseAvailableCashYuan: baseState ? fenToYuan(availableCashFen(baseState)) : null,
      baseProfitYuan: baseState ? fenToYuan(profitFen(baseState)) : null,
      baseBacklog: baseState ? pendingQty(baseState) : null,
    });
  }

  return {
    available: Boolean(replay.ok && baseState),
    reason: replay.ok ? undefined : replay.error,
    alignedBoundary,
    metrics,
    supplementary,
    unmetBreakdown: {
      user: {
        total:
          userState.unmetByReason.qualification +
          userState.unmetByReason.stockout +
          userState.unmetByReason.orderCap +
          userState.unmetByReason.cash,
        ...userState.unmetByReason,
      },
      base: baseState
        ? {
            total:
              baseState.unmetByReason.qualification +
              baseState.unmetByReason.stockout +
              baseState.unmetByReason.orderCap +
              baseState.unmetByReason.cash,
            ...baseState.unmetByReason,
          }
        : null,
    },
    trends,
    baselineDecisions: baseState
      ? baseState.decisions
          .filter((d) => !["PRE01", "PRE02", "PRE03", "START"].includes(d.opCodes[0] ?? ""))
          .map((d) => ({
            day: d.day,
            checkpoint: d.checkpoint,
            title: d.title,
            after: d.after,
          }))
      : [],
    baselineStateSummary:
      baseState && b
        ? {
            acceptedOrders: b.cmp09AcceptedOrders ?? 0,
            deliveredOrders: b.cmp10DeliveredOrders ?? 0,
            gmvYuan: b.cmp07CumulativeGmvYuan ?? 0,
            availableCashYuan: b.cmp04AvailableCashYuan ?? 0,
            profitYuan: b.cmp01ProfitYuan ?? 0,
            netAssetsYuan: b.cmp03NetAssetsYuan ?? 0,
            maxBacklog: b.cmp15MaxEodBacklog,
          }
        : undefined,
  };
}

export { pendingDemandCount };
