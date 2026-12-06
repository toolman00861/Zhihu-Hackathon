"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRightIcon, HistoryIcon, PlayCircleIcon } from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSim } from "@/components/sim-provider";
import { SourceMark } from "@/components/source-mark";
import { cny } from "@/lib/format";
import { TEST_DATA_LABEL } from "@/lib/test-params";

const coreSteps = [
  {
    code: "01",
    title: "先理解，再决策",
    text: "在准备阶段核对商品、阶梯成本、资金结构与模拟边界，完成三项前置确认后原子初始化账本。",
  },
  {
    code: "02",
    title: "逐日经营与事件应对",
    text: "经历 30 个模拟自然日的采购入库、推广潜需、六组轮询接单、FIFO 发货及突发事件决策。",
  },
  {
    code: "03",
    title: "18 项指标客观复盘",
    text: "期末冻结真实状态，与同一引擎独立运行的公平参考路线（BASE-001）进行多维客观对照。",
  },
];

export function HomeScreen() {
  const router = useRouter();
  const {
    ready,
    busy,
    storageMode,
    activeRound,
    history,
    ensurePreparingRound,
    clearViewingHistory,
  } = useSim();

  async function handleStartNew() {
    clearViewingHistory();
    const round = await ensurePreparingRound();
    if (!round) return;
    router.push(round.lifecycle === "PREPARING" ? "/prepare" : "/play");
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-background lg:max-w-5xl">
      <header className="flex items-center justify-between px-4 py-4 lg:px-8">
        <div className="flex items-baseline gap-2">
          <span className="text-base font-semibold tracking-tight">渡海</span>
          <span className="font-mono text-xs tracking-[0.14em] text-muted-foreground">CROSSVEIL</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{TEST_DATA_LABEL}</Badge>
          <Badge variant="secondary">
            {storageMode === "postgres" ? "PostgreSQL 权威存档" : "本地开发存储"}
          </Badge>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-6 px-4 pb-32 lg:px-8 lg:pb-16">
        <section className="flex flex-col gap-3 lg:max-w-3xl lg:pt-6">
          <p className="text-sm text-muted-foreground">
            原创合成案例 Demo001 · 中国大陆跨境创业者 → 泰国 TikTok Shop 消费者
          </p>
          <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight lg:text-5xl lg:leading-[1.12]">
            不止阅读商业经验，更要亲自经历商业决策与状态流转。
          </h1>
          <p className="text-sm leading-6 text-muted-foreground lg:text-base">
            在有边界的确定性商业规则中安排采购、推广、接单与履约，观察每一笔预留、成本池、待结算与积压风险如何演变。
            路径是首页了解案例、准备页按顺序确认、工作台亲手经营、结果页看本轮与参考路线。AI 只给建议，确认后才写入账本。
          </p>
        </section>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle>唯一体验案例：哑光丝绒唇釉 · 泰国试销（30 模拟日）</CardTitle>
            <SourceMark title="Demo001 案例边界" />
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
              <span>中国供应链整单预付采购</span>
              <ArrowRightIcon className="size-3.5" />
              <span>5 日到仓入库</span>
              <ArrowRightIcon className="size-3.5" />
              <span>泰国 TikTok Shop 销售与履约回款</span>
            </div>
            <p className="leading-6 text-muted-foreground">
              固定 1 SPU、3 个示例色号（01 / 02 / 03），初始总投入 ¥12,000（准备费 ¥1,500、受限保证金 ¥500、初始可用现金 ¥10,000）。本案例参数为{" "}
              <span className="font-medium text-foreground">TEST-V1 测试数据</span>
              ，用于经营机制推演，不代表真实卖家历史、正式供应商报价或收益承诺。
            </p>
          </CardContent>
        </Card>

        {ready && activeRound ? (
          <Card className="border-foreground/30 bg-muted/30">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-base">检测到未结束的当前经营轮次</CardTitle>
                <Badge>
                  {activeRound.lifecycle === "PREPARING"
                    ? "D00 准备阶段"
                    : `第 ${activeRound.day} / ${activeRound.config.horizonDays} 天`}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <p className="text-muted-foreground">
                轮次编号 <code className="font-mono text-xs">{activeRound.roundId}</code> · 修订号 v
                {activeRound.stateVersion}
                {activeRound.lifecycle === "ACTIVE"
                  ? ` · 可用资金 ${cny(activeRound.finance.availableCashYuan)} · 累计承接 ${activeRound.ordersSummary.totalAccepted} 单`
                  : " · 尚未初始化账本"}
                。系统保护未结束轮次，不会静默覆盖。
              </p>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={activeRound.lifecycle === "PREPARING" ? "/prepare" : "/play"}
                  onClick={() => clearViewingHistory()}
                  className={cn(buttonVariants({ className: "h-10" }))}
                >
                  <PlayCircleIcon className="mr-1.5 size-4" />
                  {activeRound.lifecycle === "PREPARING" ? "继续案例准备" : "继续当前经营"}
                </Link>
                {activeRound.lifecycle === "ACTIVE" ? (
                  <Link
                    href="/prepare"
                    onClick={() => clearViewingHistory()}
                    className={cn(buttonVariants({ variant: "outline", className: "h-10" }))}
                  >
                    查看案例条件说明
                  </Link>
                ) : null}
              </div>
            </CardContent>
          </Card>
        ) : null}

        <ol className="grid gap-3 lg:grid-cols-3">
          {coreSteps.map((step) => (
            <li key={step.code} className="rounded-xl border bg-muted/40 p-4">
              <p className="font-mono text-xs text-muted-foreground">{step.code}</p>
              <p className="mt-2 font-medium">{step.title}</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>

        {ready && history.length > 0 ? (
          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <HistoryIcon className="size-4 text-muted-foreground" />
              <h2 className="text-sm font-semibold">历史已结束轮次（只读档案）</h2>
            </div>
            <div className="grid gap-2 lg:grid-cols-2">
              {history.slice(0, 6).map((item) => (
                <article
                  key={item.roundId}
                  className="flex items-center justify-between gap-3 rounded-xl border p-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-muted-foreground">
                        {item.roundId.slice(0, 12)}
                      </span>
                      <Badge variant="outline">
                        {item.early ? `第 ${item.day} 天提前结束` : "30 日完整结算"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.channelName} · 承接/交付 {item.acceptedOrders}/{item.deliveredOrders} 单 · 可用{" "}
                      {cny(item.availableCashYuan)} · 利润 {cny(item.profitYuan)}
                    </p>
                  </div>
                  <Link
                    href={`/review?roundId=${encodeURIComponent(item.roundId)}`}
                    className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                  >
                    查看复盘
                  </Link>
                </article>
              ))}
            </div>
          </section>
        ) : null}
      </main>

      <div className="fixed inset-x-0 bottom-0 border-t bg-background/95 p-3 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:px-8 lg:pb-10">
        <div className="mx-auto flex max-w-lg flex-col gap-2 lg:max-w-none lg:flex-row">
          {ready && activeRound ? (
            <Link
              href={activeRound.lifecycle === "PREPARING" ? "/prepare" : "/play"}
              onClick={() => clearViewingHistory()}
              className={cn(buttonVariants({ className: "h-11 lg:w-56" }))}
            >
              {activeRound.lifecycle === "PREPARING" ? "继续完成准备确认" : "进入当前经营工作台"}
            </Link>
          ) : (
            <Button
              className="h-11 lg:w-56"
              disabled={!ready || busy}
              onClick={() => void handleStartNew()}
            >
              {busy ? "创建准备档案中…" : "开始新轮次案例准备"}
            </Button>
          )}
          {ready && history.length > 0 ? (
            <Link
              href={`/review?roundId=${encodeURIComponent(history[0].roundId)}`}
              className={cn(buttonVariants({ variant: "outline", className: "h-11 lg:w-44" }))}
            >
              查看最近复盘
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
