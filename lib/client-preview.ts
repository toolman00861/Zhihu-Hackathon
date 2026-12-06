import type { ClientRoundView } from "./projection";
import { type DraftOp, type Qty, yuanToFen, fenToYuan } from "./sim";
import {
  CHANNELS,
  SKU_IDS,
  tierBareCostFen,
  type SkuId,
} from "./test-params";

export type ClientPreviewResult = {
  ok: boolean;
  errors: string[];
  lines: string[];
};

function isValidFocusList(focus: SkuId[]): boolean {
  const unique = Array.from(new Set(focus));
  if (unique.length !== focus.length) return false;
  if (!unique.every((s) => SKU_IDS.includes(s))) return false;
  return unique.length === 3 || unique.length === 1;
}

/** 前端只读即时影响预览（不修改任何状态；真正提交仍由服务端引擎权威复验） */
export function previewClientOps(
  round: ClientRoundView,
  ops: DraftOp[],
  options?: { eventInstanceId?: string }
): ClientPreviewResult {
  const errors: string[] = [];
  const lines: string[] = [];

  if (round.lifecycle !== "ACTIVE" || round.settled || round.readOnly) {
    return { ok: false, errors: ["当前轮次未开始或已冻结，不可提交经营操作。"], lines };
  }
  if (ops.length === 0) {
    return { ok: false, errors: ["请至少选择一项操作。"], lines };
  }

  const activeEvt = round.activeGate?.eventInstance ?? null;
  const isEventMode = Boolean(options?.eventInstanceId);
  if (isEventMode && (!activeEvt || activeEvt.instanceId !== options?.eventInstanceId)) {
    return { ok: false, errors: ["关联的事件实例已变更，请刷新工作台后重试。"], lines };
  }

  const codes = ops.map((o) => o.op);
  const uniq = new Set(codes);
  if (uniq.size !== codes.length) {
    errors.push("不能在同一组合中重复选择相同操作。");
  }
  if (!isEventMode && ops.length > 1) {
    errors.push("日常经营单次提交一项操作；多操作组合仅用于强制事件应对。");
  }
  if (uniq.has("OP08")) {
    if (!isEventMode || !activeEvt) errors.push("「保持现状」（OP08）仅能关联当前待处理强制事件提交。");
    if (ops.length > 1) errors.push("「保持现状」（OP08）独占，不能与其他调整项同批提交。");
  }

  if (isEventMode && activeEvt) {
    if (activeEvt.eventCode === "EV-M01") {
      if (uniq.has("OP05") && uniq.has("OP06")) {
        errors.push("暂停推广（OP05）与修改推广重点（OP06）互斥。");
      }
      if (uniq.has("OP04") && uniq.has("OP05")) {
        errors.push("调减预算（OP04）与暂停推广（OP05）互斥。");
      }
    } else if (activeEvt.eventCode === "EV-D01") {
      for (const c of codes) {
        if (!["OP04", "OP05", "OP07", "OP08"].includes(c)) {
          errors.push(`动态积压事件 EVT-01 不支持 ${c}。`);
        }
      }
      if (uniq.has("OP04") && uniq.has("OP05")) {
        errors.push("调减预算（OP04）与暂停推广（OP05）互斥。");
      }
    }
  }

  if (errors.length > 0) return { ok: false, errors, lines };

  let availFen = yuanToFen(round.finance.availableCashYuan);
  const underEvent = Boolean(activeEvt);
  const cfg = round.config;

  for (const item of ops) {
    if (item.op === "OP01" || item.op === "OP02") {
      const first = round.purchases.length === 0;
      if (item.op === "OP01" && !first) {
        errors.push("已完成首次采购，补货请使用追加采购（OP02）。");
        break;
      }
      if (item.op === "OP02" && first) {
        errors.push("尚未完成首次采购，请先使用首次采购（OP01）。");
        break;
      }
      let total = 0;
      for (const sku of SKU_IDS) {
        const v = item.qty[sku];
        if (!Number.isInteger(v) || v < 0) {
          errors.push(`色号 ${sku} 数量须为非负整数。`);
          break;
        }
        total += v;
      }
      if (errors.length > 0) break;
      const minMoq = first ? cfg.firstMoq : cfg.reorderMoq;
      if (total <= 0) {
        errors.push("采购总量须大于 0。");
        break;
      }
      if (total < minMoq) {
        errors.push(first ? `首次采购整单至少 ${minMoq} 支。` : `追加补货整单至少 ${minMoq} 支。`);
        break;
      }
      if (total > cfg.orderMax) {
        errors.push(`单次采购上限为 ${cfg.orderMax} 支。`);
        break;
      }
      const bareFen = tierBareCostFen(total);
      if (bareFen === null) {
        errors.push("数量不在合法价格阶梯内。");
        break;
      }
      const landedFen = bareFen + yuanToFen(cfg.inboundDirectCostYuan);
      const spendFen = total * landedFen;
      if (spendFen > availFen) {
        errors.push(
          `可用资金不足（需 ¥${fenToYuan(spendFen).toFixed(2)}，当前可用 ¥${fenToYuan(availFen).toFixed(2)}）。`
        );
        break;
      }
      availFen -= spendFen;
      const eta = round.day + cfg.leadDays;
      lines.push(
        `${first ? "首次采购" : "追加补货"} ${total} 支（01:${item.qty["01"]} / 02:${item.qty["02"]} / 03:${item.qty["03"]}）· 阶梯含到仓单价 ¥${fenToYuan(landedFen).toFixed(2)}/支（裸价 ¥${fenToYuan(bareFen).toFixed(2)} + 到仓 ¥${cfg.inboundDirectCostYuan.toFixed(2)}）· 预付 ¥${fenToYuan(spendFen).toFixed(2)}（后剩余可用 ¥${fenToYuan(availFen).toFixed(2)}）· 预计第 ${eta} 天入库`
      );
      if (eta > cfg.horizonDays) {
        lines.push(`提示：预计到仓日（第 ${eta} 天）晚于第 ${cfg.horizonDays} 天期末，本轮结束前无法入库。`);
      }
    } else if (item.op === "OP03") {
      if (round.marketing.channel !== null) {
        errors.push("营销渠道已选定，不可中途更换。");
        break;
      }
      if (round.day < cfg.publicNodes.d02Day) {
        errors.push(`首次营销将在第 ${cfg.publicNodes.d02Day} 天（D02）开放确认。`);
        break;
      }
      const focus = SKU_IDS.filter((s) => item.focus.includes(s));
      if (!isValidFocusList(focus)) {
        errors.push("推广重点请选择「全部色号（ALL）」或「单一指定色号」。");
        break;
      }
      if (item.channel !== "M01") {
        const bFen = yuanToFen(item.budgetYuan);
        if (
          !Number.isFinite(bFen) ||
          bFen < yuanToFen(cfg.budgetMinYuan) ||
          bFen > yuanToFen(cfg.budgetMaxYuan)
        ) {
          errors.push(`初次付费预算须在 ¥${cfg.budgetMinYuan}–¥${cfg.budgetMaxYuan} 之间。`);
          break;
        }
        const planToday = Math.min(cfg.dailyAdCapYuan, fenToYuan(bFen));
        const expectedUnits = Math.floor(planToday / CHANNELS[item.channel].rateYuan);
        lines.push(
          `选定「${CHANNELS[item.channel].name}」· 总预算上限 ¥${fenToYuan(bFen).toFixed(2)}（不立即扣款，日上限 ¥${cfg.dailyAdCapYuan.toFixed(2)}，满额约增 ${expectedUnits} 潜需/日${item.channel === "M02" ? "，归属交付单另扣 10% 达人佣金" : ""}）· 重点：${focus.length === 3 ? "ALL" : `色号 ${focus[0]}`}`
        );
      } else {
        lines.push(`选定「自然流量（M01）」· 零推广支出 · 维持每色每日 ${cfg.naturalPerSku} 单自然需求`);
      }
    } else if (item.op === "OP04") {
      if (round.marketing.channel !== "M02" && round.marketing.channel !== "M03") {
        errors.push("仅付费推广渠道（M02/M03）可调整预算。");
        break;
      }
      const spentFen = yuanToFen(round.finance.marketingSpendYuan);
      const curBudgetFen = yuanToFen(round.finance.budgetTotalYuan);
      const newBudgetFen = yuanToFen(item.budgetYuan);
      if (!Number.isFinite(newBudgetFen) || newBudgetFen > yuanToFen(cfg.budgetMaxYuan)) {
        errors.push(`总预算不能超过 ¥${cfg.budgetMaxYuan}。`);
        break;
      }
      if (newBudgetFen < spentFen) {
        errors.push(`新预算不能低于已实际发生支出（¥${round.finance.marketingSpendYuan.toFixed(2)}）。`);
        break;
      }
      if (underEvent) {
        if (item.resume) {
          errors.push("强制事件应对期间禁止恢复已暂停的推广。");
          break;
        }
        if (newBudgetFen >= curBudgetFen) {
          errors.push(`强制事件应对期间仅允许调减预算（须低于当前 ¥${round.finance.budgetTotalYuan.toFixed(2)}）。`);
          break;
        }
      } else if (newBudgetFen === curBudgetFen && !(item.resume && round.marketing.paused)) {
        errors.push("预算金额与推广启用状态均未改变。");
        break;
      }
      lines.push(
        `付费总预算调整为 ¥${fenToYuan(newBudgetFen).toFixed(2)}（已发生 ¥${round.finance.marketingSpendYuan.toFixed(2)}，剩余可执行 ¥${fenToYuan(newBudgetFen - spentFen).toFixed(2)}）${item.resume && round.marketing.paused ? " · 同时恢复后续推广" : ""}`
      );
    } else if (item.op === "OP05") {
      if (round.marketing.channel !== "M02" && round.marketing.channel !== "M03") {
        errors.push("当前未启用付费推广渠道。");
        break;
      }
      if (round.marketing.paused) {
        errors.push("付费推广已处于暂停状态。");
        break;
      }
      lines.push("暂停未来付费推广投入（今日若已发生推广扣费则不退回，自然需求不受影响）。");
    } else if (item.op === "OP06") {
      if (round.marketing.channel !== "M02" && round.marketing.channel !== "M03") {
        errors.push("仅付费渠道（M02/M03）可修改推广重点色号。");
        break;
      }
      const focus = SKU_IDS.filter((s) => item.focus.includes(s));
      if (!isValidFocusList(focus)) {
        errors.push("推广重点请选择「全部色号（ALL）」或「单一指定色号」。");
        break;
      }
      if (
        focus.length === round.marketing.focus.length &&
        focus.every((s, i) => s === round.marketing.focus[i])
      ) {
        errors.push("推广重点色号未发生变化。");
        break;
      }
      lines.push(`后续付费推广重点切换为：${focus.length === 3 ? "全部色号（ALL）" : `单色号 ${focus[0]}`}`);
    } else if (item.op === "OP07") {
      const cap = item.cap;
      if (cap !== null && (!Number.isInteger(cap) || cap < 0 || cap > 10_000)) {
        errors.push("接单上限须为非负整数或设为「不限」。");
        break;
      }
      if (underEvent) {
        if (cap === null) {
          errors.push("强制事件应对期间禁止将接单上限恢复为「不限」。");
          break;
        }
        if (round.marketing.orderCap !== null && cap > round.marketing.orderCap) {
          errors.push(`强制事件应对期间禁止提高接单上限（当前 ${round.marketing.orderCap} 单/日）。`);
          break;
        }
      } else if (cap === round.marketing.orderCap) {
        errors.push("接单上限与当前设置相同，确认不会改变经营状态。");
        break;
      }
      lines.push(
        `每日共享接单上限调整为：${cap === null ? "不限" : `${cap} 单/日`}（每日仓库发货能力仍为 ${cfg.shipPerDay} 单/日）`
      );
    } else if (item.op === "OP08") {
      lines.push("明确确认保持现状：不修改任何经营参数，承担后续真实库存与积压影响。");
    }
  }

  return { ok: errors.length === 0, errors, lines };
}

export function parseQtyInputs(inputs: Record<SkuId, string>): Qty {
  const out: Qty = { "01": 0, "02": 0, "03": 0 };
  for (const sku of SKU_IDS) {
    const raw = inputs[sku]?.trim() ?? "";
    const numVal = Number(raw);
    out[sku] = raw === "" || !Number.isInteger(numVal) ? Number.NaN : numVal;
  }
  return out;
}
