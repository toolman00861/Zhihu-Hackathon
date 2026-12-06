"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BotIcon,
  ClipboardListIcon,
  FastForwardIcon,
  HistoryIcon,
  LayoutDashboardIcon,
  ListTodoIcon,
  MegaphoneIcon,
  MenuIcon,
  PackageIcon,
  PlayIcon,
  ShoppingCartIcon,
  TruckIcon,
  WalletIcon,
  WarehouseIcon,
} from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useSim } from "@/components/sim-provider";
import { ModulePanel, type ModuleId } from "@/components/workbench/module-panel";
import { DraftBridgeProvider } from "@/components/workbench/draft-bridge";
import { TaskForm } from "@/components/workbench/task-form";
import { GUIDE_STAGES } from "@/lib/sim";
import { TEST_DATA_LABEL } from "@/lib/test-params";

const modules: { id: ModuleId; label: string; icon: typeof PackageIcon }[] = [
  { id: "overview", label: "总览与风险", icon: LayoutDashboardIcon },
  { id: "product", label: "商品档案", icon: PackageIcon },
  { id: "purchase", label: "采购补货", icon: ShoppingCartIcon },
  { id: "inventory", label: "库存成本池", icon: WarehouseIcon },
  { id: "marketing", label: "营销与接单", icon: MegaphoneIcon },
  { id: "orders", label: "订单 FIFO", icon: ClipboardListIcon },
  { id: "logistics", label: "物流与快照", icon: TruckIcon },
  { id: "finance", label: "财务与资产", icon: WalletIcon },
  { id: "tasks", label: "任务及消息", icon: ListTodoIcon },
  { id: "history", label: "事件与历史", icon: HistoryIcon },
  { id: "ai", label: "AI 副驾驶", icon: BotIcon },
];

export function Workbench() {
  const router = useRouter();
  const {
    ready,
    busy,
    activeRound,
    latestSettledRound,
    ensurePreparingRound,
    sendCommand,
  } = useSim();
  const [module, setModule] = useState<ModuleId>("overview");
  const [navOpen, setNavOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const openTask = useCallback(() => setTaskOpen(true), []);
  const focusModule = useCallback((target: "overview" | "purchase" | "marketing") => {
    setModule(target);
  }, []);

  if (!ready) {
    return <p className="p-6 text-sm text-muted-foreground">正在同步权威经营状态…</p>;
  }

  const round = activeRound ?? latestSettledRound;

  if (!round) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-4 px-4">
        <h1 className="text-xl font-semibold">尚未开启经营轮次</h1>
        <p className="text-sm text-muted-foreground">
          请先前往案例准备页（D00）完成 PRE01–PRE03 前置确认，再正式初始化进入第 1 天经营。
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
            前往案例准备
          </Button>
          <Link href="/" className={cn(buttonVariants({ variant: "outline", className: "h-11" }))}>
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  if (round.lifecycle === "PREPARING") {
    return (
      <div className="mx-auto flex min-h-dvh max-w-lg flex-col justify-center gap-4 px-4">
        <Badge variant="secondary" className="w-fit">D00 准备阶段尚未完成</Badge>
        <h1 className="text-xl font-semibold">请先完成案例准备确认</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          当前轮次（{round.roundId}）仍处于 D00 准备阶段，按规范需先顺序确认 PRE01–PRE03 并点击正式开始后方可进入工作台。
        </p>
        <Link href="/prepare" className={cn(buttonVariants({ className: "h-11 w-48" }))}>
          继续完成准备
        </Link>
      </div>
    );
  }

  const blocker = round.advanceBlocker;
  const nextNodeDay = round.nextPublicNodeDay;
  const advanceSingleLabel =
    round.cursor === "CP02_POST"
      ? `继续执行第 ${round.day} 天接单与发货`
      : round.cursor === "CP03_POST"
        ? round.day >= round.config.horizonDays
          ? "完成第 30 天结算"
          : `进入第 ${round.day + 1} 天`
        : round.day >= round.config.horizonDays
          ? "完成第 30 天并结算"
          : `推进一天（完成 D${round.day}）`;

  async function handleAdvanceSingle() {
    const res = await sendCommand({ type: "ADVANCE_DAY" }, advanceSingleLabel);
    if (res.round?.settled) {
      router.push(`/review?roundId=${encodeURIComponent(res.round.roundId)}`);
    }
  }

  async function handleAdvanceNextNode() {
    const res = await sendCommand(
      { type: "ADVANCE_NEXT_NODE" },
      `推进至第 ${nextNodeDay} 天公开节点`
    );
    if (res.round?.settled) {
      router.push(`/review?roundId=${encodeURIComponent(res.round.roundId)}`);
    }
  }

  async function handleEndEarly() {
    const res = await sendCommand({ type: "END_EARLY" }, "提前结束本轮经营");
    setConfirmEnd(false);
    if (res.ok && res.round) {
      router.push(`/review?roundId=${encodeURIComponent(res.round.roundId)}`);
    }
  }

  return (
    <DraftBridgeProvider focusModule={focusModule} openTask={openTask}>
    <div className="min-h-dvh bg-muted/30 lg:grid lg:h-dvh lg:grid-cols-[14rem_minmax(0,1fr)_23.5rem] lg:overflow-hidden lg:bg-background">
      <aside className="hidden border-r lg:flex lg:flex-col lg:overflow-y-auto">
        <BrandHeader />
        <NavList module={module} onChange={setModule} />
      </aside>

      <div className="flex min-w-0 flex-col lg:overflow-hidden">
        <header className="sticky top-0 z-20 flex items-center gap-2 border-b bg-background/95 px-3 py-2.5 backdrop-blur lg:static">
          <Button
            variant="outline"
            size="icon"
            className="lg:hidden"
            onClick={() => setNavOpen(true)}
            aria-label="打开业务视图菜单"
          >
            <MenuIcon className="size-4" />
          </Button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{round.config.caseName}</p>
            <p className="text-xs text-muted-foreground">
              第 {round.day} / {round.config.horizonDays} 天 · 已完成 {round.completedDays} 日 · 检查点{" "}
              <span className="font-mono">{round.cursor}</span> · v{round.stateVersion}
            </p>
          </div>
          <Badge variant={round.settled ? "secondary" : "default"}>
            {round.settled ? "账本已冻结" : `核心决策 ${round.coreDecisions.completed}/3`}
          </Badge>
        </header>

        <div className="flex items-center gap-1.5 overflow-x-auto border-b bg-muted/20 px-3 py-2">
          {GUIDE_STAGES.map((st) => {
            const active = st.code === round.guideStage;
            return (
              <span
                key={st.code}
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs ${
                  active
                    ? "bg-foreground font-medium text-background"
                    : "bg-background text-muted-foreground ring-1 ring-foreground/10"
                }`}
              >
                {st.code} {st.label}
              </span>
            );
          })}
          <span className="ml-auto hidden shrink-0 text-[11px] text-muted-foreground sm:inline">
            {TEST_DATA_LABEL} · 先预览再确认 · AI 建议不自动入账
          </span>
        </div>

        <main className="flex-1 px-3 py-3 pb-28 lg:overflow-y-auto lg:pb-6">
          {round.settled ? (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background p-4">
              <div className="text-sm">
                <p className="font-semibold">
                  本轮经营已{round.early ? `在第 ${round.day} 天提前结束` : "完成 30 日完整结算"}并冻结
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  原轮次账本为只读状态。您可以查看 18 项基准对比复盘，或开启全新轮次。
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/review?roundId=${encodeURIComponent(round.roundId)}`}
                  className={cn(buttonVariants({ className: "h-9 text-xs" }))}
                >
                  前往结果复盘页
                </Link>
                <Button
                  variant="outline"
                  className="h-9 text-xs"
                  disabled={busy}
                  onClick={async () => {
                    const created = await ensurePreparingRound();
                    if (created) router.push("/prepare");
                  }}
                >
                  开启新轮次准备
                </Button>
              </div>
            </div>
          ) : null}

          <ModulePanel round={round} module={module} />
        </main>
      </div>

      <aside className="hidden border-l bg-muted/10 lg:flex lg:flex-col lg:overflow-y-auto">
        <div className="flex flex-col gap-3 p-4">
          {!round.settled ? (
            <div className="flex flex-col gap-2 rounded-xl border bg-background p-3">
              <p className="text-xs font-medium text-muted-foreground">时间推进控制</p>
              <Button
                className="h-10 text-xs"
                disabled={Boolean(blocker) || busy}
                onClick={() => void handleAdvanceSingle()}
              >
                <PlayIcon className="mr-1.5 size-3.5" />
                {busy ? "执行中…" : advanceSingleLabel}
              </Button>
              {round.day < round.config.horizonDays ? (
                <Button
                  variant="outline"
                  className="h-9 text-xs"
                  disabled={Boolean(blocker) || busy}
                  onClick={() => void handleAdvanceNextNode()}
                >
                  <FastForwardIcon className="mr-1.5 size-3.5" />
                  推进至下一公开节点（第 {round.nextPublicNodeDay} 天）
                </Button>
              ) : null}
              {blocker ? (
                <p className="text-xs leading-5 text-amber-700 dark:text-amber-400">{blocker}</p>
              ) : null}
            </div>
          ) : null}

          <TaskForm round={round} />

          {!round.settled ? (
            <div className="rounded-xl border border-dashed p-3">
              {confirmEnd ? (
                <div className="flex flex-col gap-2">
                  <p className="text-xs leading-5 text-muted-foreground">
                    二次确认：提前结束将立即冻结第 {round.day} 天（{round.cursor}）真实账本，不自动跑完后续步骤，不清算库存，基准路线也将对齐同一边界。
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="destructive"
                      className="h-9 text-xs"
                      disabled={busy}
                      onClick={() => void handleEndEarly()}
                    >
                      确认提前结束
                    </Button>
                    <Button
                      variant="outline"
                      className="h-9 text-xs"
                      disabled={busy}
                      onClick={() => setConfirmEnd(false)}
                    >
                      取消
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  variant="ghost"
                  className="h-8 w-full text-xs text-muted-foreground"
                  onClick={() => setConfirmEnd(true)}
                >
                  提前结束本轮经营…
                </Button>
              )}
            </div>
          ) : null}
        </div>
      </aside>

      {/* 移动端底部固定操作栏 */}
      <div
        className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 p-3 backdrop-blur lg:hidden"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        {round.settled ? (
          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/review?roundId=${encodeURIComponent(round.roundId)}`}
              className={cn(buttonVariants({ className: "h-11" }))}
            >
              查看复盘对比
            </Link>
            <Button
              variant="outline"
              className="h-11"
              disabled={busy}
              onClick={async () => {
                const created = await ensurePreparingRound();
                if (created) router.push("/prepare");
              }}
            >
              开启新轮次
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="h-11 text-xs" onClick={() => setTaskOpen(true)}>
              任务与操作{round.activeGate?.blocksAdvance ? "（待处理）" : ""}
            </Button>
            <Button
              className="h-11 text-xs"
              disabled={Boolean(blocker) || busy}
              onClick={() => void handleAdvanceSingle()}
            >
              {busy ? "执行中…" : advanceSingleLabel}
            </Button>
          </div>
        )}
      </div>

      <Sheet open={navOpen} onOpenChange={setNavOpen}>
        <SheetContent side="left" className="w-[82vw] max-w-xs">
          <SheetHeader>
            <SheetTitle>经营工作台模块</SheetTitle>
            <SheetDescription>切换视图仅用于查阅，不会改变日期或账本。</SheetDescription>
          </SheetHeader>
          <NavList
            module={module}
            onChange={(id) => {
              setModule(id);
              setNavOpen(false);
            }}
          />
        </SheetContent>
      </Sheet>

      <Sheet open={taskOpen} onOpenChange={setTaskOpen}>
        <SheetContent side="bottom" className="max-h-[88dvh] overflow-y-auto rounded-t-2xl">
          <SheetHeader>
            <SheetTitle>任务、操作与推进</SheetTitle>
            <SheetDescription>所有操作均经服务端权威校验提交。</SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-3 px-4 pb-6">
            {!round.settled && round.day < round.config.horizonDays ? (
              <Button
                variant="outline"
                className="h-10 text-xs"
                disabled={Boolean(blocker) || busy}
                onClick={() => {
                  setTaskOpen(false);
                  void handleAdvanceNextNode();
                }}
              >
                <FastForwardIcon className="mr-1.5 size-3.5" />
                推进至下一公开节点（第 {round.nextPublicNodeDay} 天）
              </Button>
            ) : null}
            <TaskForm round={round} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
    </DraftBridgeProvider>
  );
}

function BrandHeader() {
  return (
    <div className="flex items-center justify-between border-b px-4 py-3.5">
      <Link href="/" className="flex items-baseline gap-2">
        <span className="text-sm font-semibold">渡海</span>
        <span className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground">
          CROSSVEIL
        </span>
      </Link>
      <Link href="/" className="text-xs text-muted-foreground hover:text-foreground">
        首页
      </Link>
    </div>
  );
}

function NavList({
  module,
  onChange,
}: {
  module: ModuleId;
  onChange: (id: ModuleId) => void;
}) {
  return (
    <nav className="flex flex-col gap-1 p-2">
      {modules.map((item) => {
        const Icon = item.icon;
        const active = module === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`flex h-10 items-center gap-2.5 rounded-lg px-3 text-left text-xs transition-colors ${
              active
                ? "bg-muted font-semibold text-foreground"
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            }`}
          >
            <Icon className="size-4 shrink-0" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
