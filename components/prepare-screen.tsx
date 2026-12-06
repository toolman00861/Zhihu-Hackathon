"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2Icon, CircleDotIcon, LockIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSim } from "@/components/sim-provider";
import { SourceMark } from "@/components/source-mark";
import { cny, thb } from "@/lib/format";
import { TEST_DATA_LABEL, TEST_PARAMS } from "@/lib/test-params";

const PRE_ITEMS: {
  id: "PRE01" | "PRE02" | "PRE03";
  title: string;
  evidenceId: string;
  points: string[];
}[] = [
  {
    id: "PRE01",
    title: "PRE01 · 理解案例背景与体验目标",
    evidenceId: "EVD-CASE-01",
    points: [
      "体验场景：中国大陆跨境创业者面向泰国 TikTok Shop 消费者试销 1 款哑光丝绒唇釉，周期固定为 30 个模拟自然日。",
      "核心目标：在遵守现金流与库存约束下统筹采购、推广与接单履约，期末对照公平参考路线复盘。",
      "行为准则：所有经营动作先看只读影响预览，明确确认后才写入权威账本；切换页面或查看资料不推进时间。",
    ],
  },
  {
    id: "PRE02",
    title: "PRE02 · 确认商品、采购阶梯与履约周期",
    evidenceId: "EVD-PUR-01",
    points: [
      "固定商品：1 SPU 含 3 个固定色号（01 / 02 / 03），每单 1 支，参考售价 79 THB（按 0.1957 折算 ¥15.46/单）。",
      "采购与到仓：首购整单 MOQ 300 支、补货 MOQ 100 支、单次上限 1,200 支，允许混批及单色为 0；阶梯裸价 ¥5.50（100–599）/ ¥5.00（600–899）/ ¥4.50（900–1200）另加 ¥1.00/支直接到仓成本，100% 预付，下单后 5 日入库。",
      "履约与回款：每日仓库发货能力上限 30 单（履约费 ¥3.00/单，承接时先锁预留），发货后 3 日交付确认收入，交付后 8 日实际回款入现。",
    ],
  },
  {
    id: "PRE03",
    title: "PRE03 · 确认资金结构、费用口径与模拟披露",
    evidenceId: "EVD-CAP-01",
    points: [
      "资金与资产：正式开始时一次性原子初始化——总投入 ¥12,000.00，其中准备费用 ¥1,500.00 计入经营损益，保证金 ¥500.00 为受限资产，初始可用现金 ¥10,000.00（初始净资产 ¥10,500.00）。",
      "平台与渠道：有效交付确认 15% 综合平台费（¥2.32/单）；若选定达人联盟（M02），达人归属交付订单另计 10% 佣金（¥1.55/单）。",
      "模拟性质声明：当前参数为 TEST-V1 研发测试数据，正式海关/FDA/税务资质尚未核定，不构成真实跨境经营建议或收益预测。",
    ],
  },
];

export function PrepareScreen() {
  const router = useRouter();
  const {
    ready,
    busy,
    activeRound,
    ensurePreparingRound,
    sendCommand,
  } = useSim();
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  if (!ready) {
    return <p className="p-6 text-sm text-muted-foreground">正在加载准备阶段档案…</p>;
  }

  // 若用户直接访问 /prepare 且尚无活跃轮次，提供显式创建准备档案按钮（不自动静默入账）
  if (!activeRound) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center gap-4 px-4 lg:max-w-2xl">
        <Badge variant="outline" className="w-fit">{TEST_DATA_LABEL}</Badge>
        <h1 className="text-2xl font-semibold tracking-tight">开始 Demo001 案例准备（D00）</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          创建准备档案不会产生任何资金扣款或经营天数推进。您将在阅读并顺序确认 PRE01–PRE03 后自行决定何时正式开始第 1 天经营。
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            className="h-11"
            disabled={busy}
            onClick={() => void ensurePreparingRound()}
          >
            {busy ? "创建中…" : "创建 D00 准备档案"}
          </Button>
          <Link href="/" className="inline-flex h-11 items-center px-4 text-sm text-muted-foreground hover:text-foreground">
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  const isAlreadyActive = activeRound.lifecycle === "ACTIVE";
  const taskMap = Object.fromEntries(activeRound.tasks.map((t) => [t.id, t.statusCode]));
  const allPreDone =
    taskMap.PRE01 === "COMPLETED" &&
    taskMap.PRE02 === "COMPLETED" &&
    taskMap.PRE03 === "COMPLETED";

  async function handleConfirmStep(stepId: "PRE01" | "PRE02" | "PRE03") {
    await sendCommand({ type: "CONFIRM_PRE", stepId }, `确认 ${stepId}`);
  }

  async function handleStartRound() {
    const res = await sendCommand({ type: "START_ROUND" }, "正式开始第 1 天经营");
    if (res.ok) {
      router.push("/play");
    }
  }

  async function handleTerminateInD00() {
    const res = await sendCommand({ type: "END_EARLY" }, "准备阶段提前终止");
    if (res.ok) {
      setConfirmCancelOpen(false);
      router.push("/review");
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col lg:max-w-3xl">
      <header className="flex items-center justify-between px-4 py-4 lg:px-8">
        <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
          ← 返回首页
        </Link>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{TEST_DATA_LABEL}</Badge>
          <Badge variant={isAlreadyActive ? "default" : "secondary"}>
            {isAlreadyActive ? `进行中 · 第 ${activeRound.day} 天` : "D00 准备阶段"}
          </Badge>
        </div>
      </header>

      <main className="flex flex-col gap-4 px-4 pb-36 lg:px-8">
        <div>
          <p className="text-xs font-mono text-muted-foreground">
            轮次 {activeRound.roundId} · 状态修订 v{activeRound.stateVersion}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">案例准备与前置确认</h1>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {isAlreadyActive
              ? "本轮已完成准备并进入正式经营，以下为本轮锁定的初始条件快照（只读）。"
              : "请按 PRE01 → PRE02 → PRE03 顺序阅读并点击确认，不能跳步。D00 阶段无任何账本收支或库存变动。正式经营后，每个动作都要先看预览再确认。"}
          </p>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle>关键初始参数一览</CardTitle>
            <SourceMark title="TEST-V1 初始参数" />
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-2.5 text-sm sm:grid-cols-3">
              <ParamTile label="初始总投入" value={cny(TEST_PARAMS.openingFundsCny)} />
              <ParamTile label="准备费（计损益）" value={cny(TEST_PARAMS.prepFeeCny)} />
              <ParamTile label="受限保证金" value={cny(TEST_PARAMS.depositCny)} />
              <ParamTile label="初始可用现金" value={cny(TEST_PARAMS.openingCashCny)} />
              <ParamTile label="单件售价 / 折算" value={`${thb(TEST_PARAMS.priceThb)}（¥15.46）`} />
              <ParamTile label="首购 / 补货 MOQ" value={`${TEST_PARAMS.firstMoq} / ${TEST_PARAMS.reorderMoq} 支`} />
              <ParamTile label="含到仓采购单价" value="¥6.50 / ¥6.00 / ¥5.50" />
              <ParamTile label="到仓 / 交付 / 回款" value="5 日 / 3 日 / 8 日" />
              <ParamTile label="日发货能力 / 费用" value={`${TEST_PARAMS.shipPerDay} 单 / ¥3.00`} />
            </dl>
          </CardContent>
        </Card>

        {PRE_ITEMS.map((item) => {
          const status = taskMap[item.id];
          const done = status === "COMPLETED";
          const pending = status === "PENDING";

          return (
            <Card key={item.id} className={pending ? "border-foreground" : ""}>
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {done ? (
                    <CheckCircle2Icon className="size-4 shrink-0 text-emerald-600" />
                  ) : pending ? (
                    <CircleDotIcon className="size-4 shrink-0 text-foreground" />
                  ) : (
                    <LockIcon className="size-4 shrink-0 text-muted-foreground" />
                  )}
                  <CardTitle className="text-base">{item.title}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <SourceMark title={item.title} evidenceIds={[item.evidenceId]} />
                  <Badge variant={done ? "secondary" : pending ? "default" : "outline"}>
                    {done ? "已确认" : pending ? "待确认" : "等待前序"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 text-sm">
                <ul className="list-disc space-y-1.5 pl-4 leading-6 text-muted-foreground">
                  {item.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                {!isAlreadyActive && !done ? (
                  <Button
                    variant={pending ? "default" : "outline"}
                    className="h-10 w-full sm:w-48"
                    disabled={!pending || busy}
                    onClick={() => void handleConfirmStep(item.id)}
                  >
                    {pending ? `确认 ${item.id}` : "请先确认上一项"}
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          );
        })}

        {!isAlreadyActive ? (
          <div className="rounded-xl border border-dashed p-3 text-xs leading-5 text-muted-foreground">
            {confirmCancelOpen ? (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span>确认在 D00 准备阶段提前终止？本轮将标记为已终止，不产生任何经营账本数据。</span>
                <div className="flex gap-2">
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={busy}
                    onClick={() => void handleTerminateInD00()}
                  >
                    确认终止本轮
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => setConfirmCancelOpen(false)}
                  >
                    取消
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <span>若暂不希望开启经营，也可在准备阶段合法提前终止。</span>
                <Button variant="ghost" size="sm" onClick={() => setConfirmCancelOpen(true)}>
                  提前终止准备
                </Button>
              </div>
            )}
          </div>
        ) : null}
      </main>

      <div className="fixed inset-x-0 bottom-0 border-t bg-background/95 p-3 backdrop-blur">
        <div className="mx-auto flex max-w-lg flex-col gap-2 lg:max-w-3xl">
          {isAlreadyActive ? (
            <Button className="h-11" onClick={() => router.push("/play")}>
              回到当前经营工作台（第 {activeRound.day} 天）
            </Button>
          ) : (
            <>
              <Button
                className="h-11"
                disabled={!allPreDone || busy}
                onClick={() => void handleStartRound()}
              >
                {busy
                  ? "正在初始化经营账本…"
                  : allPreDone
                    ? "正式开始经营（初始化并进入第 1 天）"
                    : "请先按顺序完成 PRE01–PRE03 确认"}
              </Button>
              {!allPreDone ? (
                <p className="text-center text-xs text-muted-foreground">
                  未完成三项前置确认前不会启动经营或扣减任何费用。
                </p>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ParamTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/60 px-3 py-2">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-medium tabular-nums">{value}</dd>
    </div>
  );
}
