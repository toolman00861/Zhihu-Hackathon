"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BotIcon, RefreshCwIcon } from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSim } from "@/components/sim-provider";
import { SourceMark } from "@/components/source-mark";
import type { TrendPoint } from "@/lib/baseline";
import { cny } from "@/lib/format";
import { replayStrategyRoutes } from "@/lib/strategy-routes";
import { TEST_DATA_LABEL } from "@/lib/test-params";

export function ReviewScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedRoundId = searchParams.get("roundId");

  const {
    ready,
    busy,
    activeRound,
    latestSettledRound,
    viewingRound,
    history,
    loadHistoryRound,
    ensurePreparingRound,
    sendCommand,
  } = useSim();

  useEffect(() => {
    if (!ready || !requestedRoundId) return;
    if (
      viewingRound?.roundId === requestedRoundId ||
      latestSettledRound?.roundId === requestedRoundId ||
      activeRound?.roundId === requestedRoundId
    ) {
      return;
    }
    void loadHistoryRound(requestedRoundId);
  }, [
    activeRound?.roundId,
    latestSettledRound?.roundId,
    loadHistoryRound,
    ready,
    requestedRoundId,
    viewingRound?.roundId,
  ]);

  const strategyRoutes = useMemo(() => replayStrategyRoutes(), []);

  if (!ready) {
    return <p className="p-6 text-sm text-muted-foreground">正在读取结算复盘档案…</p>;
  }

  const round =
    (requestedRoundId
      ? viewingRound?.roundId === requestedRoundId
        ? viewingRound
        : latestSettledRound?.roundId === requestedRoundId
          ? latestSettledRound
          : activeRound?.roundId === requestedRoundId
            ? activeRound
            : null
      : null) ??
    viewingRound ??
    latestSettledRound ??
    activeRound;

  if (!round) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-4 px-4">
        <h1 className="text-xl font-semibold">暂无可复盘的经营轮次</h1>
        <p className="text-sm text-muted-foreground">
          完成一轮 30 日经营或提前结束后，将在此冻结账本并展示 18 项基准比较指标。
        </p>
        <div className="flex gap-2">
          <Button
            className="h-11"
            disabled={busy}
            onClick={async () => {
              const created = await ensurePreparingRound();
              if (created) router.push("/prepare");
            }}
          >
            开始新轮次准备
          </Button>
          <Link href="/" className={cn(buttonVariants({ variant: "outline", className: "h-11" }))}>
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  const rev01Task = round.tasks.find((t) => t.id === "REV01");
  const cmp = round.baselineComparison;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col lg:max-w-5xl">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3.5 lg:px-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
            ← 首页
          </Link>
          {!round.settled ? (
            <Link href="/play" className="text-sm font-medium hover:underline">
              返回工作台继续经营
            </Link>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{TEST_DATA_LABEL}</Badge>
          <Badge variant={round.settled ? "default" : "secondary"}>
            {round.settled
              ? round.early
                ? `提前结束冻结（D${round.day} ${round.cursor}）`
                : "D30 期末完整结算冻结"
              : `进行中（第 ${round.day} 天）`}
          </Badge>
        </div>
      </header>

      <main className="flex flex-col gap-5 px-4 py-5 pb-32 lg:px-8">
        {/* 顶部标题与 REV01 确认 */}
        <section className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-mono text-xs text-muted-foreground">
              轮次 {round.roundId} · 冻结修订 v{round.stateVersion} · 只读保护开启
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">
              {round.settled ? "经营结算与公平基准对照复盘" : "经营尚未结束（实时预览态）"}
            </h1>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              不设无依据综合评分、排行榜或单一利润胜负。差值 = 用户实际 − 基准参考（金额/单数用原单位，比率用百分点 pp）。
              A/B/C/D 与 BASE-001 都是 TEST-V1 合成模拟，不是原作者真实经营记录，真实经验来源尚未接入。
            </p>
          </div>
          {round.settled && rev01Task?.statusCode === "PENDING" ? (
            <div className="flex shrink-0 gap-2">
              <Button
                size="sm"
                disabled={busy}
                onClick={() =>
                  void sendCommand(
                    { type: "CONFIRM_OBSERVE", taskId: "REV01", skip: false },
                    "确认完成复盘（REV01）",
                    round.roundId
                  )
                }
              >
                确认完成复盘（REV01）
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() =>
                  void sendCommand(
                    { type: "CONFIRM_OBSERVE", taskId: "REV01", skip: true },
                    "跳过复盘确认（REV01）",
                    round.roundId
                  )
                }
              >
                跳过
              </Button>
            </div>
          ) : null}
        </section>

        {/* 一区：实际经营核心冻结状态 */}
        <section className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <SummaryCard label="经营利润（CMP-01）" value={cny(round.finance.profitYuan)} sub={`准备费 ¥1,500 已入损益`} />
          <SummaryCard label="净资产（CMP-03）" value={cny(round.finance.netAssetsYuan)} sub={`初始投入 ¥12,000 + 累计利润`} />
          <SummaryCard label="期末可用资金（CMP-04）" value={cny(round.finance.availableCashYuan)} sub={`履约预留 ${cny(round.finance.fulfillReserveYuan)}`} />
          <SummaryCard label="平台待结算款（CMP-06）" value={cny(round.finance.receivableYuan)} sub={`累计已回款 ${cny(round.finance.collectedYuan)}`} />
          <SummaryCard label="累计 GMV（CMP-07）" value={cny(round.finance.cumulativeGmvYuan)} sub={`净 GMV ${cny(round.finance.netGmvYuan)}`} />
          <SummaryCard label="营业收入（CMP-08）" value={cny(round.finance.revenueYuan)} sub={`COGS ${cny(round.finance.cogsYuan)}`} />
          <SummaryCard
            label="实际承接 / 有效交付"
            value={`${round.ordersSummary.totalAccepted} / ${round.ordersSummary.delivered} 单`}
            sub={`待发货 ${round.ordersSummary.pendingShip} · 运输中 ${round.ordersSummary.shippedInTransit}`}
          />
          <SummaryCard
            label="仓内商品资产（CMP-14）"
            value={cny(round.finance.warehouseAssetYuan)}
            sub={`营销支出 ${cny(round.finance.marketingSpendYuan)}`}
          />
        </section>

        {/* 二区：BASE-001 18 项比较指标与 3 项补充指标 */}
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">
                基准路线对照（BASE-001 · 18 项标准指标 CMP-01 至 CMP-18）
              </CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                同一冻结配置与同一市场情景下独立运行，对齐边界：第 {round.day} 天（{round.cursor}）
              </p>
            </div>
            {round.settled ? (
              <Button
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() =>
                  void sendCommand(
                    { type: "RETRY_BASELINE" },
                    "重新核验基准回放",
                    round.roundId
                  )
                }
              >
                <RefreshCwIcon className="mr-1.5 size-3.5" />
                重新核验基准
              </Button>
            ) : null}
          </CardHeader>
          <CardContent>
            {!round.settled ? (
              <p className="text-sm text-muted-foreground">
                为防止提前泄露隐藏情景与参考策略答案，BASE-001 独立回放仅在本轮结算冻结后生成展示。
              </p>
            ) : !cmp || !cmp.available ? (
              <p className="text-sm text-muted-foreground">
                {cmp?.reason ?? "当前未生成基准对比结果（不影响本轮实际经营账本结算）。"}
              </p>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b bg-muted/50 text-muted-foreground">
                      <tr>
                        <th className="px-3 py-2">编号</th>
                        <th className="px-3 py-2">维度</th>
                        <th className="px-3 py-2">指标名称与口径</th>
                        <th className="px-3 py-2 text-right">本轮实际</th>
                        <th className="px-3 py-2 text-right">BASE-001 基准</th>
                        <th className="px-3 py-2 text-right">差值（用户−基准）</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {cmp.metrics.map((m) => (
                        <tr key={m.id}>
                          <td className="px-3 py-2 font-mono text-muted-foreground">{m.id}</td>
                          <td className="px-3 py-2">
                            <Badge variant="outline" className="text-[10px]">
                              {m.category}
                            </Badge>
                          </td>
                          <td className="px-3 py-2">
                            <p className="font-medium text-foreground">{m.name}</p>
                            <p className="text-[11px] text-muted-foreground">{m.formulaNote}</p>
                          </td>
                          <td className="px-3 py-2 text-right font-semibold tabular-nums">
                            {m.userDisplay}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">
                            {m.baseDisplay}
                          </td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums">
                            {m.diffDisplay}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="overflow-x-auto rounded-lg border">
                  <div className="border-b bg-muted/40 px-3 py-1.5 text-xs font-medium">
                    补充参考指标（非真实 CPA 或准时交付率预测）
                  </div>
                  <table className="w-full text-left text-xs">
                    <tbody className="divide-y">
                      {cmp.supplementary.map((m) => (
                        <tr key={m.id}>
                          <td className="px-3 py-2 font-medium">{m.name}</td>
                          <td className="px-3 py-2 text-muted-foreground">{m.formulaNote}</td>
                          <td className="px-3 py-2 text-right font-semibold tabular-nums">
                            {m.userDisplay}
                          </td>
                          <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">
                            基准 {m.baseDisplay}
                          </td>
                          <td className="px-3 py-2 text-right font-mono tabular-nums">
                            {m.diffDisplay}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 三区：逐日资金与利润趋势图 */}
        {round.settled && cmp && cmp.trends.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                逐日可用资金与经营利润趋势对照（基于 CP03 原日末不可变快照）
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 lg:grid-cols-2">
              <TrendSvgChart
                title="可用资金趋势（元）"
                points={cmp.trends}
                getUser={(p) => p.userAvailableCashYuan}
                getBase={(p) => p.baseAvailableCashYuan}
              />
              <TrendSvgChart
                title="累计经营利润趋势（元）"
                points={cmp.trends}
                getUser={(p) => p.userProfitYuan}
                getBase={(p) => p.baseProfitYuan}
              />
            </CardContent>
          </Card>
        ) : null}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">TEST-V1 策略路线只读摘要（A / B / C / D）</CardTitle>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              四条路线由现有引擎按固定测试动作回放，不改本轮账本，也不替代上面的 BASE-001 对照。
            </p>
          </CardHeader>
          <CardContent>
            {!round.settled ? (
              <p className="text-sm text-muted-foreground">
                结算前不展示路线数字和具体动作，避免把测试策略当成当前回合的答案。本轮冻结后可在这里查看。
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {strategyRoutes.map((route) => (
                  <article key={route.id} className="rounded-lg border p-3 text-xs leading-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">{route.name}</p>
                      <Badge variant="outline">{route.ok ? "引擎回放" : "回放未完成"}</Badge>
                    </div>
                    <p className="mt-1 text-muted-foreground">
                      {route.channelLabel} · 预算 ¥{route.budgetYuan} · D03 {route.d03Label}
                    </p>
                    <p className="mt-1">{route.thesis}</p>
                    {route.ok ? (
                      <p className="mt-2 tabular-nums">
                        承接 {route.accepted} 单 · 交付 {route.delivered} 单 · GMV {cny(route.gmv ?? 0)} · 可用资金{" "}
                        {cny(route.availableCash ?? 0)} · 利润 {cny(route.profit ?? 0)} · 净资产 {cny(route.netAssets ?? 0)} ·
                        最大积压 {route.maxBacklog} 单
                      </p>
                    ) : (
                      <p className="mt-2 text-destructive">{route.error}</p>
                    )}
                    {route.differsFromRecord.length > 0 ? (
                      <p className="mt-1 text-amber-700 dark:text-amber-400">
                        与既有回归记录不一致：{route.differsFromRecord.join("；")}
                      </p>
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 四区：关键决策记录、来源证据与 AI 复盘预留 */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">本轮关键决策时间线（只读）</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {round.decisions.length === 0 ? (
                <p className="text-muted-foreground">无经营决策记录。</p>
              ) : (
                round.decisions.map((d) => (
                  <div key={d.id} className="border-b pb-2 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span className="font-semibold text-foreground">{d.title}</span>
                      <span className="font-mono">
                        D{d.day} · {d.checkpoint}
                      </span>
                    </div>
                    <p className="mt-0.5 text-muted-foreground">
                      {d.before} → <span className="text-foreground">{d.after}</span>
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <div className="flex flex-col gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="text-base">真实经验与模拟证据披露</CardTitle>
                <SourceMark title="ARCHIVE-V1.0 来源披露" />
              </CardHeader>
              <CardContent className="text-xs leading-5 text-muted-foreground space-y-2">
                <p>
                  • 本轮复盘展示的所有财务差异均为时间先后与规则会计核算结果，不冒充现实市场因果证明；基准路线亏损也不代表真实创业必然亏损。
                </p>
                <p>
                  • 原作者真实跨境经验摘录与测试合成参数（TEST-V1）严格区分，正式商业费率与税务口径需经独立核验批准。
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <BotIcon className="size-4 text-muted-foreground" />
                  <CardTitle className="text-base">AI 经营复盘辅助（队友对接预留）</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="text-xs leading-5 text-muted-foreground">
                AI 复盘模块由队友独立推进。本轮结算后的完整 18 项对比数据已通过{" "}
                <code className="font-mono">/api/rounds/{round.roundId}/ai-snapshot</code>{" "}
                中的 <code className="font-mono">settlementComparison</code> 字段就绪输出；AI 失败或未接入绝不阻塞实际结算复盘。
              </CardContent>
            </Card>
          </div>
        </div>

        {/* 历史切换列表 */}
        {history.length > 1 ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">切换查看其他历史轮次</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {history.map((h) => (
                <Link
                  key={h.roundId}
                  href={`/review?roundId=${encodeURIComponent(h.roundId)}`}
                  className={cn(
                    buttonVariants({
                      variant: h.roundId === round.roundId ? "default" : "outline",
                      size: "sm",
                    })
                  )}
                >
                  {h.roundId.slice(0, 10)}（D{h.day} · {cny(h.profitYuan)}）
                </Link>
              ))}
            </CardContent>
          </Card>
        ) : null}
      </main>

      <div className="fixed inset-x-0 bottom-0 border-t bg-background/95 p-3 backdrop-blur">
        <div className="mx-auto grid max-w-lg grid-cols-2 gap-2 lg:max-w-5xl">
          {activeRound && !activeRound.settled ? (
            <Link href="/play" className={cn(buttonVariants({ className: "h-11" }))}>
              返回进行中轮次（第 {activeRound.day} 天）
            </Link>
          ) : (
            <Button
              className="h-11"
              disabled={busy}
              onClick={async () => {
                const created = await ensurePreparingRound();
                if (created) router.push("/prepare");
              }}
            >
              开启新轮次（D00 准备）
            </Button>
          )}
          <Link href="/" className={cn(buttonVariants({ variant: "outline", className: "h-11" }))}>
            返回首页
          </Link>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-xl border bg-background px-3.5 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-base font-semibold tabular-nums">{value}</p>
      <p className="mt-0.5 text-[11px] text-muted-foreground">{sub}</p>
    </div>
  );
}

function TrendSvgChart({
  title,
  points,
  getUser,
  getBase,
}: {
  title: string;
  points: TrendPoint[];
  getUser: (p: TrendPoint) => number;
  getBase: (p: TrendPoint) => number | null;
}) {
  const width = 420;
  const height = 160;
  const padX = 36;
  const padY = 18;

  const vals: number[] = [];
  for (const p of points) {
    vals.push(getUser(p));
    const bv = getBase(p);
    if (bv !== null) vals.push(bv);
  }
  const minV = Math.min(...vals, 0);
  const maxV = Math.max(...vals, 100);
  const spanV = Math.max(1, maxV - minV);
  const maxDay = Math.max(...points.map((p) => p.day), 1);

  const toX = (day: number) =>
    padX + ((day - 1) / Math.max(1, maxDay - 1)) * (width - padX * 2);
  const toY = (v: number) =>
    height - padY - ((v - minV) / spanV) * (height - padY * 2);

  const userPath = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${toX(p.day).toFixed(1)},${toY(getUser(p)).toFixed(1)}`)
    .join(" ");

  const basePts = points.filter((p) => getBase(p) !== null);
  const basePath = basePts
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"}${toX(p.day).toFixed(1)},${toY(getBase(p) ?? 0).toFixed(1)}`
    )
    .join(" ");

  const lastPt = points[points.length - 1];

  return (
    <div className="rounded-xl border p-3 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-semibold">{title}</span>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-0.5 w-3 bg-foreground" /> 本轮（期末 {cny(getUser(lastPt))}）
          </span>
          {basePts.length > 0 ? (
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-0.5 w-3 border-t border-dashed border-muted-foreground" /> 基准
            </span>
          ) : null}
        </div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="mt-2 h-36 w-full overflow-visible">
        <line
          x1={padX}
          y1={toY(0)}
          x2={width - padX}
          y2={toY(0)}
          stroke="currentColor"
          className="text-border"
          strokeWidth="1"
        />
        {basePath ? (
          <path
            d={basePath}
            fill="none"
            stroke="currentColor"
            className="text-muted-foreground"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        ) : null}
        {userPath ? (
          <path
            d={userPath}
            fill="none"
            stroke="currentColor"
            className="text-foreground"
            strokeWidth="2"
          />
        ) : null}
      </svg>
    </div>
  );
}
