"use client";

import { useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/visitor-browser";
import { AlertCircleIcon, BotIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SourceMark } from "@/components/source-mark";
import {
  FinanceAnalyticsPanel,
  InventoryAnalyticsPanel,
  ViewModeSwitch,
  type PageViewMode,
} from "@/components/workbench/analytics-charts";
import { useDraftBridge } from "@/components/workbench/draft-bridge";
import {
  draftModule,
  parseAgentDraft,
  type AiDraftPayload,
} from "@/lib/ai-draft";
import {
  EventResponseBox,
  MarketingInitialBox,
  PurchaseBox,
  RoutineOpsBox,
} from "@/components/workbench/task-form";
import { cny, pctRatio, thb } from "@/lib/format";
import type { ClientRoundView } from "@/lib/projection";
import { SKU_IDS, TEST_DATA_LABEL } from "@/lib/test-params";

export type ModuleId =
  | "overview"
  | "product"
  | "purchase"
  | "inventory"
  | "marketing"
  | "orders"
  | "logistics"
  | "finance"
  | "tasks"
  | "history"
  | "ai";

export function ModulePanel({
  round,
  module,
}: {
  round: ClientRoundView;
  module: ModuleId;
}) {
  switch (module) {
    case "product":
      return <ProductView round={round} />;
    case "purchase":
      return <PurchaseView round={round} />;
    case "inventory":
      return <InventoryView round={round} />;
    case "marketing":
      return <MarketingView round={round} />;
    case "orders":
      return <OrdersView round={round} />;
    case "logistics":
      return <LogisticsView round={round} />;
    case "finance":
      return <FinanceView round={round} />;
    case "tasks":
      return <TasksMessagesView round={round} />;
    case "history":
      return <EventsHistoryView round={round} />;
    case "ai":
      return <AiCoPilotSlotView round={round} />;
    default:
      return <OverviewView round={round} />;
  }
}

function OverviewView({ round }: { round: ClientRoundView }) {
  const totalSellable = SKU_IDS.reduce((s, k) => s + round.inventory.sellable[k], 0);
  const totalInbound = SKU_IDS.reduce((s, k) => s + round.inventory.inbound[k], 0);
  const activeRisks = round.risks.filter(
    (r) => r.active && !r.mergedWithEventId
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <KpiCard label="可用资金" value={cny(round.finance.availableCashYuan)} sub={`现金 ${cny(round.finance.cashYuan)} − 预留 ${cny(round.finance.fulfillReserveYuan)}`} />
        <KpiCard label="经营利润" value={cny(round.finance.profitYuan)} sub={`净资产 ${cny(round.finance.netAssetsYuan)}`} />
        <KpiCard label="累计 GMV / 营业收入" value={cny(round.finance.cumulativeGmvYuan)} sub={`已确认收入 ${cny(round.finance.revenueYuan)}`} />
        <KpiCard label="平台待结算款" value={cny(round.finance.receivableYuan)} sub={`累计已回款 ${cny(round.finance.collectedYuan)}`} />
        <KpiCard label="可售库存" value={`${totalSellable} 支`} sub={`01:${round.inventory.sellable["01"]} / 02:${round.inventory.sellable["02"]} / 03:${round.inventory.sellable["03"]}`} />
        <KpiCard label="采购在途" value={`${totalInbound} 支`} sub={`在途资产 ${cny(round.finance.inboundAssetYuan)}`} />
        <KpiCard label="待发货积压" value={`${round.ordersSummary.pendingShip} 单`} sub={`日发货上限 ${round.config.shipPerDay} 单`} />
        <KpiCard label="今日待处理潜需" value={`${round.marketing.pendingDemandCount} 单`} sub={`今日已承接 ${round.marketing.acceptedTodayCount} 单`} />
      </div>
      <p className="text-xs leading-5 text-muted-foreground">
        这里的累计 GMV 和营业收入不是同一口径。财务页的累计承接 GMV、净 GMV 仍标为参考，物流页单独显示交付完成比例。
      </p>

      {round.activeGate?.eventInstance ? (
        <EventResponseBox key={round.activeGate.eventInstance.instanceId} round={round} />
      ) : null}

      <section className="rounded-xl border bg-background p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">系统风险监控（RISK-01 至 RISK-05）</h2>
          <Badge variant="outline">普通风险不锁时间</Badge>
        </div>
        {activeRisks.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            当前检查点未触发需要提醒的库存、资金、积压、营销或期末占用风险。
          </p>
        ) : (
          <div className="mt-3 grid gap-2">
            {activeRisks.map((risk) => (
              <div
                key={risk.id}
                className="flex items-start gap-2.5 rounded-lg border bg-muted/40 p-3 text-xs leading-5"
              >
                <AlertCircleIcon className="mt-0.5 size-4 shrink-0 text-amber-600" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold">{risk.code}</span>
                    <span className="font-semibold text-foreground">{risk.title}</span>
                    <Badge variant={risk.level === "high" ? "destructive" : "secondary"}>
                      {risk.category}
                    </Badge>
                  </div>
                  <p className="mt-1 text-muted-foreground">{risk.detail}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border bg-background p-4 text-xs leading-5 text-muted-foreground">
        <div className="flex items-center justify-between">
          <span className="font-medium text-foreground">当前检查点说明（{round.cursor}）</span>
          <span className="font-mono">已完成完整经营日：{round.completedDays} / {round.config.horizonDays}</span>
        </div>
        <p className="mt-1.5">
          每日按 CP01（入库→交付确认→回款→公开节点）→ CP02（推广扣费→生成自然/付费/外部潜需→检查市场事件）→ CP03（固定六组轮询接单→FIFO 发货→保存原日末快照→检查动态积压风险）顺序严格执行。浏览左侧各业务视图不会改变模拟时间或账本。
        </p>
      </section>
    </div>
  );
}

function ProductView({ round }: { round: ClientRoundView }) {
  return (
    <div className="flex flex-col gap-3">
      <SectionHeader
        title="商品与 SKU 档案（固定案例）"
        extra={<SourceMark title="商品与售价参数" evidenceIds={["EVD-CASE-01", "EVD-FEE-01"]} />}
      />
      <p className="text-xs leading-5 text-muted-foreground">
        本轮固定唯一商品 SPU 与三个示例色号，不可新增、删除、替换色号或擅自修改售价。真实进口备案与美妆合规资质待核定，此处不虚构认证结论。
      </p>
      <div className="grid gap-3 sm:grid-cols-3">
        {round.config.shades.map((shade) => (
          <article key={shade.id} className="rounded-xl border bg-background p-4 text-sm">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{shade.name}</h3>
              <Badge variant="secondary">SKU-{shade.id}</Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{shade.subtitle}</p>
            <dl className="mt-3 space-y-1 text-xs">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">终端售价</dt>
                <dd className="font-medium">{thb(round.config.priceThb)} / 支</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">折算单笔毛收入</dt>
                <dd className="font-medium">{cny(round.config.unitGrossYuan)} / 单</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">自然基础潜需</dt>
                <dd className="font-medium">{round.config.naturalPerSku} 单 / 日</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}

function PurchaseView({ round }: { round: ClientRoundView }) {
  return (
    <div className="flex flex-col gap-4">
      <SectionHeader
        title="供应链采购（OP01 / OP02）"
        extra={<SourceMark title="采购阶梯与到仓成本" evidenceIds={["EVD-PUR-01"]} />}
      />
      <div className="grid gap-2 rounded-xl border bg-background p-3 text-xs sm:grid-cols-3">
        <div>
          <p className="font-medium text-foreground">100–599 支档位</p>
          <p className="mt-0.5 text-muted-foreground">裸价 ¥5.50 + 到仓 ¥1.00 = ¥6.50/支</p>
        </div>
        <div>
          <p className="font-medium text-foreground">600–899 支档位</p>
          <p className="mt-0.5 text-muted-foreground">裸价 ¥5.00 + 到仓 ¥1.00 = ¥6.00/支</p>
        </div>
        <div>
          <p className="font-medium text-foreground">900–1,200 支档位</p>
          <p className="mt-0.5 text-muted-foreground">裸价 ¥4.50 + 到仓 ¥1.00 = ¥5.50/支</p>
        </div>
      </div>

      <PurchaseBox round={round} />

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-medium">已提交采购批次记录</h3>
        {round.purchases.length === 0 ? (
          <p className="rounded-xl border p-4 text-xs text-muted-foreground">暂无采购批次记录。</p>
        ) : (
          round.purchases.map((po) => (
            <article key={po.id} className="rounded-xl border bg-background p-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-sm">
                  批次 #{po.batchIndex}（{po.isFirstPurchase ? "首次采购" : "追加补货"} · 第 {po.day} 天下单）
                </span>
                <Badge variant={po.status === "已到货" ? "secondary" : "default"}>{po.status}</Badge>
              </div>
              <p className="mt-1.5">
                总计 {po.totalQty} 支：色号 01 × {po.qty["01"]} · 色号 02 × {po.qty["02"]} · 色号 03 ×{" "}
                {po.qty["03"]}
              </p>
              <p className="mt-1 text-muted-foreground">
                含到仓单价 {cny(po.landedUnitCostFen / 100)} · 预付总额 {cny(po.spendFen / 100)} · 预计第{" "}
                {po.arriveDay} 天入库{po.arrivedDay ? `（实际第 ${po.arrivedDay} 天入库）` : ""}
              </p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}

function InventoryView({ round }: { round: ClientRoundView }) {
  const [viewMode, setViewMode] = useState<PageViewMode>("detail");

  return (
    <div className="flex flex-col gap-4">
      <SectionHeader
        title="仓内库存与精确成本池"
        extra={<ViewModeSwitch mode={viewMode} onChange={setViewMode} />}
      />
      {viewMode === "chart" ? (
        <InventoryAnalyticsPanel
          round={round}
          onBackToDetail={() => setViewMode("detail")}
        />
      ) : (
        <>
          <p className="text-xs leading-5 text-muted-foreground">
            采用逐 SKU 移动加权平均成本池核算：入库将资本化采购成本注入对应色号成本池；发货按 ROUND_HALF_UP 逐件锁定出库成本，最后一件吸收剩余尾差。不可手动修改库存。
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {SKU_IDS.map((sku) => (
              <article key={sku} className="rounded-xl border bg-background p-4 text-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">色号 {sku}</h3>
                  <Badge variant="outline">可售 {round.inventory.sellable[sku]} 支</Badge>
                </div>
                <dl className="mt-3 space-y-1.5">
                  <Row label="仓内总数量（含预留）" value={`${round.inventory.onHand[sku]} 支`} />
                  <Row label="待发货锁定预留" value={`${round.inventory.reserved[sku]} 支`} />
                  <Row label="可售库存" value={`${round.inventory.sellable[sku]} 支`} />
                  <Row label="采购在途数量" value={`${round.inventory.inbound[sku]} 支`} />
                  <Row label="不可售数量（TEST）" value={`${round.inventory.nonSellable[sku]} 支`} />
                  <Row label="仓内成本池余额" value={cny(round.inventory.warehouseCostYuan[sku])} />
                  <Row
                    label="当前单件参考均价"
                    value={
                      round.inventory.avgUnitCostYuan[sku] !== null
                        ? cny(round.inventory.avgUnitCostYuan[sku])
                        : "无仓内库存"
                    }
                  />
                </dl>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function MarketingView({ round }: { round: ClientRoundView }) {
  const u = round.marketing.unmetByReason;
  const unmetTotal = u.qualification + u.stockout + u.orderCap + u.cash;
  return (
    <div className="flex flex-col gap-4">
      <SectionHeader
        title="营销推广、潜需分配与接单控制"
        extra={<SourceMark title="营销与接单规则" evidenceIds={["EVD-MKT-01"]} />}
      />

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <KpiCard
          label="当前营销路线"
          value={round.marketing.channelName}
          sub={round.marketing.paused ? "状态：已暂停后续付费" : "状态：正常"}
        />
        <KpiCard
          label="累计实际推广支出"
          value={cny(round.finance.marketingSpendYuan)}
          sub={`总预算上限 ${cny(round.finance.budgetTotalYuan)}（剩余 ${cny(round.finance.budgetRemainingYuan)}）`}
        />
        <KpiCard
          label="每日共享接单上限"
          value={round.marketing.orderCap === null ? "不限" : `${round.marketing.orderCap} 单/日`}
          sub={`推广重点：${round.marketing.focus.length === 3 ? "ALL" : `单色 ${round.marketing.focus[0]}`}`}
        />
        <KpiCard
          label="累计潜需 / 未满足"
          value={`${round.marketing.generatedDemandTotal} / ${unmetTotal} 单`}
          sub={`缺货 ${u.stockout} · 限单 ${u.orderCap} · 资金 ${u.cash}`}
        />
      </div>

      <MarketingInitialBox round={round} />
      <RoutineOpsBox round={round} />

      <section className="rounded-xl border bg-background p-3">
        <h3 className="text-sm font-medium">近期逐日推广与需求承接记录</h3>
        {round.marketing.dailyHistory.length === 0 ? (
          <p className="mt-2 text-xs text-muted-foreground">尚未执行当日推广与需求生成（CP02）。</p>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b text-muted-foreground">
                <tr>
                  <th className="py-1.5 pr-2">日期</th>
                  <th className="py-1.5 pr-2">实付推广</th>
                  <th className="py-1.5 pr-2">自然+外部</th>
                  <th className="py-1.5 pr-2">付费潜需</th>
                  <th className="py-1.5 pr-2">实际承接</th>
                  <th className="py-1.5">未满足（缺货/限单/资金）</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {round.marketing.dailyHistory
                  .slice(-10)
                  .reverse()
                  .map((rec) => {
                    const natExt =
                      rec.naturalBySku["01"] +
                      rec.naturalBySku["02"] +
                      rec.naturalBySku["03"] +
                      rec.externalBySku["01"] +
                      rec.externalBySku["02"] +
                      rec.externalBySku["03"];
                    const paid =
                      rec.paidBySku["01"] + rec.paidBySku["02"] + rec.paidBySku["03"];
                    return (
                      <tr key={rec.day}>
                        <td className="py-1.5 pr-2 font-mono">D{rec.day}</td>
                        <td className="py-1.5 pr-2 tabular-nums">{cny(rec.actualAdSpendFen / 100)}</td>
                        <td className="py-1.5 pr-2 tabular-nums">{natExt}</td>
                        <td className="py-1.5 pr-2 tabular-nums">{paid}</td>
                        <td className="py-1.5 pr-2 tabular-nums font-medium">{rec.acceptedTotal}</td>
                        <td className="py-1.5 tabular-nums text-muted-foreground">
                          {rec.unmetByReason.stockout} / {rec.unmetByReason.orderCap} / {rec.unmetByReason.cash}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function OrdersView({ round }: { round: ClientRoundView }) {
  const s = round.ordersSummary;
  return (
    <div className="flex flex-col gap-4">
      <SectionHeader title="订单 FIFO 账本明细" />
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        <KpiCard label="累计承接" value={`${s.totalAccepted} 单`} />
        <KpiCard label="待发货" value={`${s.pendingShip} 单`} />
        <KpiCard label="运输中" value={`${s.shippedInTransit} 单`} />
        <KpiCard label="有效交付" value={`${s.delivered} 单`} />
        <KpiCard label="已回款" value={`${s.collected} 单`} />
        <KpiCard label="发货前取消" value={`${s.cancelledPreShip} 单`} />
      </div>
      <p className="text-xs text-muted-foreground">
        订单严格由六组轮询承接并按承接先后顺序执行 FIFO 发货，禁止手工虚构订单、强制完成或批量取消。下方展示最近 80 笔订单明细：
      </p>
      {round.recentOrders.length === 0 ? (
        <p className="rounded-xl border p-4 text-xs text-muted-foreground">暂无已承接订单。</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-background">
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-muted/40 text-muted-foreground">
              <tr>
                <th className="px-3 py-2">单号</th>
                <th className="px-3 py-2">承接日</th>
                <th className="px-3 py-2">色号</th>
                <th className="px-3 py-2">来源</th>
                <th className="px-3 py-2">状态</th>
                <th className="px-3 py-2">锁定成本</th>
                <th className="px-3 py-2">净待结算</th>
                <th className="px-3 py-2">发/交/回日</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {round.recentOrders.map((o) => (
                <tr key={o.id}>
                  <td className="px-3 py-1.5 font-mono">{o.id}</td>
                  <td className="px-3 py-1.5 font-mono">D{o.day}</td>
                  <td className="px-3 py-1.5">SKU-{o.sku}</td>
                  <td className="px-3 py-1.5">
                    {o.sourceChannel}
                    {o.isExternal ? "·外部" : ""}
                  </td>
                  <td className="px-3 py-1.5">
                    <Badge variant="outline" className="text-[10px]">
                      {o.status}
                    </Badge>
                  </td>
                  <td className="px-3 py-1.5 tabular-nums">
                    {o.cogsFen !== undefined ? cny(o.cogsFen / 100) : "—"}
                  </td>
                  <td className="px-3 py-1.5 tabular-nums">
                    {o.receivableFen !== undefined ? cny(o.receivableFen / 100) : "—"}
                  </td>
                  <td className="px-3 py-1.5 font-mono text-muted-foreground">
                    {o.shipDay ? `D${o.shipDay}/D${o.deliverDay}/D${o.payoutDay}` : "待排期"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function LogisticsView({ round }: { round: ClientRoundView }) {
  return (
    <div className="flex flex-col gap-4">
      <SectionHeader title="头程入库、尾程履约与历史节点快照" />
      <div className="grid gap-3 sm:grid-cols-2">
        <article className="rounded-xl border bg-background p-4 text-xs">
          <h3 className="text-sm font-semibold">自动履约与结算链路</h3>
          <ul className="mt-2 space-y-1.5 text-muted-foreground">
            <li>• 头程到仓：下单日 + {round.config.leadDays} 日于 CP01 自动入库</li>
            <li>• 每日发货上限：{round.config.shipPerDay} 单/日（FIFO，每单支付 ¥3.00 履约费）</li>
            <li>• 尾程有效交付：发货日 + {round.config.deliverDays} 日确认收入与平台待结算</li>
            <li>• 实际资金到账：交付日 + {round.config.payoutDays} 日转入可用现金（D30 后预计事项保留展示但不执行）</li>
            <li>
              • 交付完成比例：
              {round.ordersSummary.deliveryCompletionRatio !== null
                ? pctRatio(round.ordersSummary.deliveryCompletionRatio)
                : "N/A"}
            </li>
          </ul>
        </article>

        <article className="rounded-xl border bg-background p-4 text-xs">
          <h3 className="text-sm font-semibold">D23 / D30 独立历史快照（与实时状态分离）</h3>
          <div className="mt-2 space-y-2">
            {round.d23Snapshot ? (
              <div className="rounded-lg bg-muted/50 p-2">
                <p className="font-medium">D23（OBS02）独立快照：</p>
                <p className="mt-0.5 text-muted-foreground">
                  仓内 {round.d23Snapshot.onHandTotal} 支 · 待发货 {round.d23Snapshot.pendingShipOrders} 单 · 运输中{" "}
                  {round.d23Snapshot.shippedInTransitOrders} 单 · 待结算{" "}
                  {cny(round.d23Snapshot.receivableFen / 100)}
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground">D23 历史快照：尚未到达第 23 天节点，暂不可读取。</p>
            )}
            {round.d30Snapshot ? (
              <div className="rounded-lg bg-muted/50 p-2">
                <p className="font-medium">D30（SYS02）最终冻结快照：</p>
                <p className="mt-0.5 text-muted-foreground">
                  仓内 {round.d30Snapshot.onHandTotal} 支 · 待发货 {round.d30Snapshot.pendingShipOrders} 单 · 运输中{" "}
                  {round.d30Snapshot.shippedInTransitOrders} 单 · 待结算{" "}
                  {cny(round.d30Snapshot.receivableFen / 100)}
                </p>
              </div>
            ) : (
              <p className="text-muted-foreground">D30 最终快照：尚未完成第 30 天正常结算，暂不可读取。</p>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}

function FinanceView({ round }: { round: ClientRoundView }) {
  const [viewMode, setViewMode] = useState<PageViewMode>("detail");
  const f = round.finance;
  const assetRows: [string, string, string][] = [
    ["现金余额（含预留）", cny(f.cashYuan), "初始投入 + 累计回款 − 实际现金支出"],
    ["减：履约资金预留", cny(f.fulfillReserveYuan), "待发货订单 × ¥3.00/单"],
    ["当前可用资金", cny(f.availableCashYuan), "可用于采购或推广的自由现金（非额外资产项）"],
    ["采购在途资产", cny(f.inboundAssetYuan), "已全额预付尚未入库的批次成本"],
    ["仓内商品资产", cny(f.warehouseAssetYuan), "三色号仓内成本池合计（含预留）"],
    ["已发货未交付资产", cny(f.shippedUndeliveredAssetYuan), "运输中订单已锁定出库成本合计"],
    ["平台待结算权益", cny(f.receivableYuan), "已有效交付扣除平台费/达人佣金后待回款净额"],
    ["受限保证金资产", cny(f.depositYuan), "开局独立受限资产（不计入可用现金）"],
    ["总资产 / 净资产", cny(f.netAssetsYuan), "守恒校验：严格等于初始投入 ¥12,000 + 累计经营利润"],
  ];

  const pnlRows: [string, string, string][] = [
    ["累计承接 GMV（参考）", `${cny(f.cumulativeGmvYuan)}（${thb(f.cumulativeSalesThb)}）`, "承接不等于营业收入或到账现金"],
    ["净 GMV（参考）", cny(f.netGmvYuan), "累计 GMV − 发货前取消金额"],
    ["营业收入", cny(f.revenueYuan), "仅对已完成有效交付的订单确认收入（¥15.46/单）"],
    ["减：已结转出库成本（COGS）", cny(f.cogsYuan), "有效交付订单对应锁定移动平均成本"],
    ["销售毛利", cny(f.grossMarginYuan), "营业收入 − COGS"],
    ["减：开局准备费用", cny(f.prepFeeYuan), "D01 初始化一次性计入损益"],
    ["减：累计实际推广支出", cny(f.marketingSpendYuan), "预算内已实际支付的付费推广费"],
    ["减：综合平台费（15%）", cny(f.platformFeeYuan), "有效交付时按 ¥2.32/单确认"],
    ["减：M02 达人交付佣金（10%）", cny(f.commissionYuan), "仅对达人来源有效交付单按 ¥1.55/单确认"],
    ["减：发货履约费", cny(f.fulfillmentFeeYuan), "FIFO 实际发货时按 ¥3.00/单计入费用"],
    ["累计经营利润", cny(f.profitYuan), "毛利 − 准备/推广/平台/达人/发货已发生费用"],
  ];

  return (
    <div className="flex flex-col gap-4">
      <SectionHeader
        title="权责发生制损益与资产负债核对表"
        extra={
          <div className="flex flex-wrap items-center gap-2">
            <ViewModeSwitch mode={viewMode} onChange={setViewMode} />
            <SourceMark title="财务核算规则" evidenceIds={["EVD-CAP-01", "EVD-FEE-01"]} />
          </div>
        }
      />
      {viewMode === "chart" ? (
        <FinanceAnalyticsPanel
          round={round}
          onBackToDetail={() => setViewMode("detail")}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="overflow-hidden rounded-xl border bg-background">
            <div className="border-b bg-muted/40 px-3 py-2 text-xs font-semibold">
              资金与资产结构（单位：CNY）
            </div>
            <dl className="divide-y text-xs">
              {assetRows.map(([label, val, note]) => (
                <div key={label} className="px-3 py-2">
                  <div className="flex items-center justify-between">
                    <dt className="font-medium">{label}</dt>
                    <dd className="font-semibold tabular-nums">{val}</dd>
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{note}</p>
                </div>
              ))}
            </dl>
          </div>

          <div className="overflow-hidden rounded-xl border bg-background">
            <div className="border-b bg-muted/40 px-3 py-2 text-xs font-semibold">
              GMV 与经营损益表（单位：CNY）
            </div>
            <dl className="divide-y text-xs">
              {pnlRows.map(([label, val, note]) => (
                <div key={label} className="px-3 py-2">
                  <div className="flex items-center justify-between">
                    <dt className="font-medium">{label}</dt>
                    <dd className="font-semibold tabular-nums">{val}</dd>
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{note}</p>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}

function TasksMessagesView({ round }: { round: ClientRoundView }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold">任务状态清单（12 项模板）</h2>
        <div className="divide-y rounded-xl border bg-background">
          {round.tasks.map((t) => (
            <div key={t.id} className="p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">
                  <span className="font-mono mr-1.5">{t.id}</span>
                  {t.title}
                </span>
                <Badge variant={t.statusCode === "PENDING" ? "default" : "outline"}>
                  {t.statusLabel}
                </Badge>
              </div>
              <p className="mt-1 text-muted-foreground">{t.brief}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="text-sm font-semibold">系统与市场消息流水</h2>
        {round.messages.length === 0 ? (
          <p className="rounded-xl border p-4 text-xs text-muted-foreground">暂无消息记录。</p>
        ) : (
          <div className="space-y-2">
            {round.messages.map((m) => (
              <article key={m.id} className="rounded-xl border bg-background p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{m.from}</span>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline" className="text-[10px]">
                      {m.kind}
                    </Badge>
                    <span className="font-mono text-muted-foreground">
                      D{m.day} · {m.checkpoint}
                    </span>
                  </div>
                </div>
                <p className="mt-1.5 leading-5 text-muted-foreground">{m.text}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function EventsHistoryView({ round }: { round: ClientRoundView }) {
  return (
    <div className="flex flex-col gap-4">
      <SectionHeader title="事件触发快照、风险演变与决策审计日志" />

      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-semibold text-muted-foreground">
          已触发事件记录（动态重大事件累计触发 {round.evD01TriggerCount} 次）
        </h3>
        {round.events.length === 0 ? (
          <p className="rounded-xl border p-4 text-xs text-muted-foreground">
            截至第 {round.day} 天尚未触发重大事件实例（隐藏事件在触发前不提前剧透）。
          </p>
        ) : (
          round.events.map((ev) => (
            <article key={ev.instanceId} className="rounded-xl border bg-background p-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-sm">{ev.title}</span>
                <Badge variant={ev.status === "ACTIVE" ? "default" : "secondary"}>
                  {ev.status === "ACTIVE" ? "待应对" : `第 ${ev.resolvedDay} 天已应对`}
                </Badge>
              </div>
              <p className="mt-1 text-muted-foreground">{ev.summary}</p>
              {ev.resolutionSummary ? (
                <p className="mt-2 rounded-lg bg-muted/60 p-2 text-foreground">
                  已提交应对（{ev.resolvedOps?.join(" + ")}）：{ev.resolutionSummary}
                </p>
              ) : null}
            </article>
          ))
        )}
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-xs font-semibold text-muted-foreground">只读决策审计时间线</h3>
        {round.decisions.length === 0 ? (
          <p className="rounded-xl border p-4 text-xs text-muted-foreground">暂无已确认的决策。</p>
        ) : (
          <div className="divide-y rounded-xl border bg-background">
            {[...round.decisions].reverse().map((d) => (
              <div key={d.id} className="p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold">{d.title}</span>
                  <span className="font-mono text-muted-foreground">
                    D{d.day} · {d.checkpoint} · [{d.opCodes.join("+")}]
                  </span>
                </div>
                <p className="mt-1 text-muted-foreground">
                  {d.before} → <span className="text-foreground">{d.after}</span>
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/** 自然语言建议。公网 Agent 只生成草案，写入仍走现有表单预览和确认。 */
function AiCoPilotSlotView({ round }: { round: ClientRoundView }) {
  const bridge = useDraftBridge();
  const [instruction, setInstruction] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [boundVersion, setBoundVersion] = useState<number | null>(null);
  const [result, setResult] = useState<AiDraftPayload | null>(null);
  const replyRef = useRef<HTMLDivElement>(null);

  const draft = result ? parseAgentDraft(result.draft) : null;
  const versionMismatch =
    (boundVersion !== null && boundVersion !== round.stateVersion) ||
    Boolean(result?.roundId && result.roundId !== round.roundId);

  useEffect(() => {
    if (!error && !result) return;
    replyRef.current?.scrollIntoView({ block: "nearest" });
  }, [error, result]);

  async function askDraft() {
    const text = instruction.trim();
    if (!text || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/rounds/${encodeURIComponent(round.roundId)}/ai-draft`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instruction: text }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        bound?: { stateVersion?: number | null; roundId?: string };
        agent?: AiDraftPayload;
      };
      if (!res.ok || !data.agent) {
        setResult(null);
        setBoundVersion(null);
        setError(data.message ?? data.agent?.message ?? "公网 Agent 没有返回建议。手动表单仍可继续使用。");
        return;
      }
      setResult({
        ...data.agent,
        roundId: data.agent.roundId ?? data.bound?.roundId ?? round.roundId,
        stateVersion: data.agent.stateVersion ?? data.bound?.stateVersion ?? round.stateVersion,
      });
      setBoundVersion(data.bound?.stateVersion ?? data.agent.stateVersion ?? round.stateVersion);
    } catch {
      setResult(null);
      setBoundVersion(null);
      setError("网络中断，没有拿到建议。右侧手动表单不受影响。");
    } finally {
      setLoading(false);
    }
  }

  function carryIntoForm() {
    if (!bridge || !draft || versionMismatch) return;
    bridge.apply({
      token: Date.now(),
      roundId: round.roundId,
      stateVersion: boundVersion ?? round.stateVersion,
      draft,
      previewText: result?.previewText ?? null,
    });
    bridge.focusModule(draftModule(draft.op));
    if (window.innerWidth < 1024) bridge.openTask();
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-3 rounded-xl border bg-background p-4">
        <BotIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
        <div className="flex min-w-0 flex-1 flex-col gap-2 text-xs leading-5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold">AI 经营建议</h2>
            <Badge variant="outline">只建议，不入账</Badge>
            <Badge variant="secondary">绑定 v{round.stateVersion}</Badge>
          </div>
          <p className="text-muted-foreground">
            描述当前要判断的采购、推广、接单或事件应对。建议来自公网模型，必须带入现有表单，看只读预览后由你确认，才会写入经营状态。
          </p>
          <Textarea
            value={instruction}
            maxLength={1000}
            className="max-h-40 overflow-y-auto"
            placeholder="例如：首购每个色号 200 支，还是先少买一些？"
            onChange={(event) => setInstruction(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
              event.preventDefault();
              void askDraft();
            }}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" disabled={loading || instruction.trim().length === 0} onClick={() => void askDraft()}>
              {loading ? "正在询问模型…" : "生成行动建议"}
            </Button>
            <span className="text-muted-foreground">Enter 发送 · {TEST_DATA_LABEL} · 模型失败时手动表单仍可用</span>
          </div>
          <div ref={replyRef}>
            {error ? <p className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-destructive">{error}</p> : null}
            {result ? <DraftReply result={result} draft={draft} versionMismatch={versionMismatch} onCarry={carryIntoForm} spoken={spokenOf(result)} /> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

function spokenOf(result: AiDraftPayload): string | null {
  const line = [result.clarify, result.reason, result.previewText, result.message].find(
    (item) => typeof item === "string" && item.trim().length > 0
  );
  return line ?? null;
}

function DraftReply({
  result,
  draft,
  versionMismatch,
  onCarry,
  spoken,
}: {
  result: AiDraftPayload;
  draft: ReturnType<typeof parseAgentDraft>;
  versionMismatch: boolean;
  onCarry: () => void;
  spoken: string | null;
}) {
  const modeLabel =
    result.mode === "llm"
      ? "真实模型"
      : result.mode === "degraded"
        ? "降级输出"
        : result.mode === "rejected"
          ? "未采纳"
          : null;

  return (
    <section className="flex flex-col gap-3 rounded-lg border bg-muted/30 p-3 text-xs leading-5">
      <div className="flex flex-wrap items-center gap-2">
        {modeLabel ? <Badge variant={result.degraded || result.mode !== "llm" ? "secondary" : "default"}>{modeLabel}</Badge> : null}
        {result.model ? <span className="font-mono text-muted-foreground">{result.model}</span> : null}
        {versionMismatch ? <Badge variant="destructive">建议已过期，请重新生成</Badge> : null}
      </div>
      {spoken ? <p className="text-sm leading-6 text-foreground">{spoken}</p> : <p>模型没有返回可阅读的建议。可以换一种说法，或继续用右侧手动表单。</p>}
      {result.clarify && result.clarify !== spoken ? <p>{result.clarify}</p> : null}
      {result.reason && result.reason !== spoken ? <p className="text-muted-foreground">{result.reason}</p> : null}
      {result.previewText && result.previewText !== spoken ? <p className="font-medium text-foreground">{result.previewText}</p> : null}
      {result.previewLines && result.previewLines.length > 0 ? (
        <ul className="space-y-1">
          {result.previewLines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : null}
      {result.warnings && result.warnings.length > 0 ? (
        <ul className="space-y-1 text-muted-foreground">
          {result.warnings.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : null}
      {result.degraded ? <p className="text-muted-foreground">这次不是完整的真实模型结果，已按降级结果标出。</p> : null}
      <Button type="button" size="sm" variant="outline" disabled={!draft || versionMismatch} onClick={onCarry}>
        {draft ? "带入现有操作表单" : "没有可带入的结构化操作"}
      </Button>
    </section>
  );
}

function SectionHeader({ title, extra }: { title: string; extra?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-base font-semibold">{title}</h2>
      {extra}
    </div>
  );
}

function KpiCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border bg-background px-3 py-2.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-base font-semibold tabular-nums">{value}</p>
      {sub ? <p className="mt-0.5 text-[11px] text-muted-foreground">{sub}</p> : null}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
    </div>
  );
}
