"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangleIcon, CheckCircle2Icon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSim } from "@/components/sim-provider";
import { useDraftBridge } from "@/components/workbench/draft-bridge";
import { qtyInputsFrom, type AppliedAiDraft } from "@/lib/ai-draft";
import { parseQtyInputs, previewClientOps } from "@/lib/client-preview";
import { cny } from "@/lib/format";
import type { ClientRoundView } from "@/lib/projection";
import type { DraftOp } from "@/lib/sim";
import { CHANNELS, SKU_IDS, type ChannelId, type SkuId } from "@/lib/test-params";

function useFreshAiDraft(round: ClientRoundView): AppliedAiDraft | null {
  const bridge = useDraftBridge();
  const applied = bridge?.applied ?? null;
  if (!applied || applied.roundId !== round.roundId || applied.stateVersion !== round.stateVersion) {
    return null;
  }
  return applied;
}

function AiCarryNote({ draft }: { draft: AppliedAiDraft | null }) {
  if (!draft) return null;
  return (
    <p className="rounded-lg bg-muted px-2.5 py-1.5 text-xs leading-5 text-muted-foreground">
      已带入 AI 建议，绑定 v{draft.stateVersion}。请核对只读预览后再确认，建议本身不会写入账本。
    </p>
  );
}

export function FocusModePicker({
  value,
  onChange,
}: {
  value: SkuId[];
  onChange: (next: SkuId[]) => void;
}) {
  const isAll = value.length === 3;
  const options: { key: string; label: string; skus: SkuId[] }[] = [
    { key: "ALL", label: "全部色号（ALL）", skus: ["01", "02", "03"] },
    { key: "01", label: "单色 01", skus: ["01"] },
    { key: "02", label: "单色 02", skus: ["02"] },
    { key: "03", label: "单色 03", skus: ["03"] },
  ];
  const currentKey = isAll ? "ALL" : (value[0] ?? "ALL");

  return (
    <div className="grid grid-cols-2 gap-1.5">
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button"
          onClick={() => onChange(opt.skus)}
          className={`h-9 rounded-lg border px-2 text-xs font-medium transition-colors ${
            currentKey === opt.key
              ? "border-foreground bg-foreground text-background"
              : "border-border text-muted-foreground hover:text-foreground"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function PreviewBanner({
  lines,
  errors,
  confirmedVersion,
}: {
  lines: string[];
  errors: string[];
  confirmedVersion?: number;
}) {
  return (
    <div className="rounded-xl border bg-muted/60 p-3 text-xs leading-5">
      <div className="flex items-center justify-between text-muted-foreground">
        <span>只读影响预览 · 确认前不改写账本</span>
        {confirmedVersion !== undefined ? (
          <span className="font-mono">绑定 v{confirmedVersion}</span>
        ) : null}
      </div>
      {lines.length > 0 ? (
        <ul className="mt-1.5 space-y-1 text-foreground">
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : null}
      {errors.filter((err) => err.includes("不会改变") || err.includes("未发生变化") || err.includes("均未改变")).length > 0 ? (
        <ul className="mt-1.5 space-y-1 text-muted-foreground">
          {errors
            .filter((err) => err.includes("不会改变") || err.includes("未发生变化") || err.includes("均未改变"))
            .map((err) => (
              <li key={err}>{err}</li>
            ))}
        </ul>
      ) : null}
      {errors.filter((err) => !(err.includes("不会改变") || err.includes("未发生变化") || err.includes("均未改变"))).length > 0 ? (
        <ul className="mt-1.5 space-y-1 text-destructive font-medium">
          {errors
            .filter((err) => !(err.includes("不会改变") || err.includes("未发生变化") || err.includes("均未改变")))
            .map((err) => (
              <li key={err}>• {err}</li>
            ))}
        </ul>
      ) : null}
    </div>
  );
}

/** OP01 / OP02 采购表单（首购与补货共用） */
export function PurchaseBox({ round }: { round: ClientRoundView }) {
  const { busy, sendCommand } = useSim();
  const isFirst = round.purchases.length === 0;
  const carried = useFreshAiDraft(round);
  const [qtyInputs, setQtyInputs] = useState<Record<SkuId, string>>(
    isFirst ? { "01": "200", "02": "200", "03": "200" } : { "01": "100", "02": "0", "03": "0" }
  );
  useEffect(() => {
    if (!carried) return;
    const draft = carried.draft;
    if (isFirst && draft.op === "OP01") setQtyInputs(qtyInputsFrom(draft.qty));
    if (!isFirst && draft.op === "OP02") setQtyInputs(qtyInputsFrom(draft.qty));
  }, [carried, isFirst]);

  const qty = useMemo(() => parseQtyInputs(qtyInputs), [qtyInputs]);
  const op = useMemo<DraftOp>(
    () => (isFirst ? { op: "OP01", qty } : { op: "OP02", qty }),
    [isFirst, qty]
  );
  const preview = useMemo(() => previewClientOps(round, [op]), [op, round]);

  if (round.settled || round.readOnly || round.lifecycle !== "ACTIVE") return null;

  return (
    <form
      className="flex flex-col gap-3 rounded-xl border bg-background p-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!preview.ok || busy) return;
        void sendCommand(
          { type: "SUBMIT_OPS", ops: [op] },
          isFirst ? "确认首次采购（OP01）" : "确认追加补货（OP02）"
        );
      }}
    >
      <AiCarryNote
        draft={
          carried && ((isFirst && carried.draft.op === "OP01") || (!isFirst && carried.draft.op === "OP02"))
            ? carried
            : null
        }
      />
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">{isFirst ? "OP01 · 首次采购" : "OP02 · 追加补货"}</p>
        <Badge variant="outline">
          MOQ {isFirst ? round.config.firstMoq : round.config.reorderMoq} 支
        </Badge>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {SKU_IDS.map((sku) => (
          <div key={sku} className="flex flex-col gap-1">
            <Label htmlFor={`pur-${isFirst ? "1" : "2"}-${sku}`} className="text-xs">
              色号 {sku}
            </Label>
            <Input
              id={`pur-${isFirst ? "1" : "2"}-${sku}`}
              inputMode="numeric"
              className="h-9 text-sm"
              value={qtyInputs[sku]}
              onChange={(ev) =>
                setQtyInputs((cur) => ({ ...cur, [sku]: ev.target.value }))
              }
            />
          </div>
        ))}
      </div>
      <PreviewBanner
        lines={preview.lines}
        errors={preview.errors}
        confirmedVersion={round.stateVersion}
      />
      <Button type="submit" className="h-10" disabled={!preview.ok || busy}>
        {busy ? "提交中…" : isFirst ? "确认首次采购并支付" : "确认追加采购并支付"}
      </Button>
    </form>
  );
}

/** D08 OP03 首次营销路线选择 */
export function MarketingInitialBox({ round }: { round: ClientRoundView }) {
  const { busy, sendCommand } = useSim();
  const carried = useFreshAiDraft(round);
  const [channel, setChannel] = useState<ChannelId>("M02");
  const [budgetText, setBudgetText] = useState("300");
  const [focus, setFocus] = useState<SkuId[]>(["01", "02", "03"]);
  useEffect(() => {
    if (!carried || carried.draft.op !== "OP03") return;
    setChannel(carried.draft.channel);
    setBudgetText(String(carried.draft.budget));
    setFocus(carried.draft.focus);
  }, [carried]);

  const op: DraftOp = useMemo(
    () => ({
      op: "OP03",
      channel,
      budgetYuan: channel === "M01" ? 0 : Number(budgetText),
      focus,
    }),
    [budgetText, channel, focus]
  );
  const preview = useMemo(() => previewClientOps(round, [op]), [op, round]);

  if (round.settled || round.readOnly || round.marketing.channel !== null) return null;
  const d02Task = round.tasks.find((t) => t.id === "D02");
  if (d02Task?.statusCode !== "PENDING") return null;

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-background p-3">
      <AiCarryNote draft={carried?.draft.op === "OP03" ? carried : null} />
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">OP03 · 首次营销路线决策（D02）</p>
        <Badge>第 {round.day} 天必选</Badge>
      </div>
      <div className="flex flex-col gap-2">
        {(Object.keys(CHANNELS) as ChannelId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setChannel(id)}
            className={`rounded-lg border p-2.5 text-left text-xs transition-colors ${
              channel === id ? "border-foreground bg-muted/50" : "border-border"
            }`}
          >
            <div className="flex items-center justify-between font-medium text-sm">
              <span>
                {CHANNELS[id].name}（{id}）
              </span>
              {id !== "M01" ? (
                <span className="text-xs text-muted-foreground">
                  ¥{CHANNELS[id].rateYuan.toFixed(2)}/潜需
                  {id === "M02" ? " + 10%交付佣金" : ""}
                </span>
              ) : (
                <span className="text-xs text-muted-foreground">零推广费</span>
              )}
            </div>
          </button>
        ))}
      </div>

      {channel !== "M01" ? (
        <>
          <div className="flex flex-col gap-1">
            <Label htmlFor="op03-budget" className="text-xs">
              付费总预算上限（元，¥100–¥1,200，日上限 ¥50）
            </Label>
            <Input
              id="op03-budget"
              inputMode="decimal"
              className="h-9 text-sm"
              value={budgetText}
              onChange={(ev) => setBudgetText(ev.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-xs">推广重点色号</Label>
            <FocusModePicker value={focus} onChange={setFocus} />
          </div>
        </>
      ) : null}

      <PreviewBanner
        lines={preview.lines}
        errors={preview.errors}
        confirmedVersion={round.stateVersion}
      />
      <Button
        type="button"
        className="h-10"
        disabled={!preview.ok || busy}
        onClick={() =>
          void sendCommand({ type: "SUBMIT_OPS", ops: [op] }, "确认首次营销路线（OP03）")
        }
      >
        {busy ? "提交中…" : "确认营销路线"}
      </Button>
    </div>
  );
}

/** D03（EV-M01）与 EVT-01（EV-D01）强制事件组合应对面板 */
export function EventResponseBox({ round }: { round: ClientRoundView }) {
  const { busy, sendCommand } = useSim();
  const evt = round.activeGate?.eventInstance ?? null;

  const [modeHold, setModeHold] = useState(false);
  const [useOp02, setUseOp02] = useState(false);
  const [qtyInputs, setQtyInputs] = useState<Record<SkuId, string>>({
    "01": "200",
    "02": "0",
    "03": "0",
  });
  const [useOp04, setUseOp04] = useState(false);
  const [newBudget, setNewBudget] = useState(
    String(Math.max(0, round.finance.marketingSpendYuan))
  );
  const [useOp05, setUseOp05] = useState(false);
  const [useOp06, setUseOp06] = useState(false);
  const [focus, setFocus] = useState<SkuId[]>(["02"]);
  const [useOp07, setUseOp07] = useState(true);
  const [capText, setCapText] = useState(
    evt?.eventCode === "EV-D01" ? "0" : "30"
  );
  const [previewConfirmedVersion, setPreviewConfirmedVersion] = useState<number | null>(null);
  const carried = useFreshAiDraft(round);
  useEffect(() => {
    if (!carried) return;
    const draft = carried.draft;
    setPreviewConfirmedVersion(null);
    if (draft.op === "OP08") {
      setModeHold(true);
      return;
    }
    setModeHold(false);
    setUseOp02(draft.op === "OP02");
    setUseOp04(draft.op === "OP04");
    setUseOp05(draft.op === "OP05");
    setUseOp06(draft.op === "OP06");
    setUseOp07(draft.op === "OP07");
    if (draft.op === "OP02") setQtyInputs(qtyInputsFrom(draft.qty));
    if (draft.op === "OP04") setNewBudget(String(draft.budget));
    if (draft.op === "OP06") setFocus(draft.focus);
    if (draft.op === "OP07" && draft.cap !== null) setCapText(String(draft.cap));
  }, [carried]);

  const ops = useMemo<DraftOp[]>(() => {
    if (!evt) return [];
    if (modeHold) return [{ op: "OP08" }];
    const list: DraftOp[] = [];
    if (evt.eventCode === "EV-M01" && useOp02) {
      list.push({ op: "OP02", qty: parseQtyInputs(qtyInputs) });
    }
    if (useOp04) {
      list.push({ op: "OP04", budgetYuan: Number(newBudget), resume: false });
    }
    if (useOp05) {
      list.push({ op: "OP05" });
    }
    if (evt.eventCode === "EV-M01" && useOp06) {
      list.push({ op: "OP06", focus });
    }
    if (useOp07) {
      const parsed = capText.trim() === "" ? Number.NaN : Number(capText);
      list.push({ op: "OP07", cap: Number.isInteger(parsed) ? parsed : -1 });
    }
    return list;
  }, [capText, evt, focus, modeHold, newBudget, qtyInputs, useOp02, useOp04, useOp05, useOp06, useOp07]);

  if (!evt) return null;

  const preview = previewClientOps(round, ops, { eventInstanceId: evt.instanceId });
  const isPaidChannel =
    round.marketing.channel === "M02" || round.marketing.channel === "M03";
  const isPreviewBound = previewConfirmedVersion === round.stateVersion && preview.ok;

  return (
    <div className="flex flex-col gap-3 rounded-xl border-2 border-amber-500/60 bg-amber-50/40 p-3.5 dark:bg-amber-950/20">
      <AiCarryNote
        draft={
          carried &&
          (carried.draft.op === "OP02" ||
            carried.draft.op === "OP04" ||
            carried.draft.op === "OP05" ||
            carried.draft.op === "OP06" ||
            carried.draft.op === "OP07" ||
            carried.draft.op === "OP08")
            ? carried
            : null
        }
      />
      <div className="flex items-start gap-2">
        <AlertTriangleIcon className="mt-0.5 size-4 shrink-0 text-amber-600" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">
              强制事件暂停 · {evt.taskId}（{evt.triggerCheckpoint}）
            </span>
            <Badge variant="outline" className="font-mono text-[10px]">
              {evt.instanceId}
            </Badge>
          </div>
          <h3 className="mt-1 text-sm font-semibold">{evt.title}</h3>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{evt.summary}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-background/80 p-2 text-xs">
        <span>触发可用资金：{cny(evt.triggerSnapshot.availableCashFen / 100)}</span>
        <span>待发货积压：{evt.triggerSnapshot.pendingShipOrders} 单</span>
        <span>
          可售库存：01({evt.triggerSnapshot.sellableBySku["01"]}) / 02(
          {evt.triggerSnapshot.sellableBySku["02"]}) / 03(
          {evt.triggerSnapshot.sellableBySku["03"]})
        </span>
        <span>
          当前限单：
          {evt.triggerSnapshot.currentOrderCap === null
            ? "不限"
            : `${evt.triggerSnapshot.currentOrderCap} 单/日`}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setModeHold(false);
            setPreviewConfirmedVersion(null);
          }}
          className={`h-9 rounded-lg border text-xs font-medium ${
            !modeHold ? "border-foreground bg-foreground text-background" : "border-border bg-background"
          }`}
        >
          组合调整应对
        </button>
        <button
          type="button"
          onClick={() => {
            setModeHold(true);
            setPreviewConfirmedVersion(null);
          }}
          className={`h-9 rounded-lg border text-xs font-medium ${
            modeHold ? "border-foreground bg-foreground text-background" : "border-border bg-background"
          }`}
        >
          OP08 保持现状（独占）
        </button>
      </div>

      {!modeHold ? (
        <div className="flex flex-col gap-2.5 rounded-lg border bg-background p-2.5 text-xs">
          <label className="flex items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={useOp07}
              onChange={(e) => {
                setUseOp07(e.target.checked);
                setPreviewConfirmedVersion(null);
              }}
            />
            <span>OP07 · 设/调低每日接单上限（事件期间禁升/禁恢复不限）</span>
          </label>
          {useOp07 ? (
            <Input
              inputMode="numeric"
              className="h-8 text-xs"
              placeholder="输入非负整数，如 30 或 0"
              value={capText}
              onChange={(e) => {
                setCapText(e.target.value);
                setPreviewConfirmedVersion(null);
              }}
            />
          ) : null}

          {evt.eventCode === "EV-M01" ? (
            <>
              <label className="flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  checked={useOp02}
                  onChange={(e) => {
                    setUseOp02(e.target.checked);
                    setPreviewConfirmedVersion(null);
                  }}
                />
                <span>OP02 · 追加采购补货（5 日后到仓，不补今日缺口）</span>
              </label>
              {useOp02 ? (
                <div className="grid grid-cols-3 gap-1.5">
                  {SKU_IDS.map((sku) => (
                    <Input
                      key={sku}
                      inputMode="numeric"
                      className="h-8 text-xs"
                      aria-label={`事件补货色号 ${sku}`}
                      value={qtyInputs[sku]}
                      onChange={(e) => {
                        setQtyInputs((cur) => ({ ...cur, [sku]: e.target.value }));
                        setPreviewConfirmedVersion(null);
                      }}
                    />
                  ))}
                </div>
              ) : null}
            </>
          ) : null}

          {isPaidChannel && !round.marketing.paused ? (
            <label className="flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={useOp05}
                onChange={(e) => {
                  setUseOp05(e.target.checked);
                  if (e.target.checked) {
                    setUseOp04(false);
                    setUseOp06(false);
                  }
                  setPreviewConfirmedVersion(null);
                }}
              />
              <span>OP05 · 暂停后续付费推广（与减预算、改重点互斥）</span>
            </label>
          ) : null}

          {isPaidChannel ? (
            <>
              <label className="flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  checked={useOp04}
                  onChange={(e) => {
                    setUseOp04(e.target.checked);
                    if (e.target.checked) setUseOp05(false);
                    setPreviewConfirmedVersion(null);
                  }}
                />
                <span>OP04 · 调减总预算（最低可降至已发生 ¥{round.finance.marketingSpendYuan.toFixed(2)}）</span>
              </label>
              {useOp04 ? (
                <Input
                  inputMode="decimal"
                  className="h-8 text-xs"
                  value={newBudget}
                  onChange={(e) => {
                    setNewBudget(e.target.value);
                    setPreviewConfirmedVersion(null);
                  }}
                />
              ) : null}
            </>
          ) : null}

          {evt.eventCode === "EV-M01" && isPaidChannel ? (
            <>
              <label className="flex items-center gap-2 font-medium">
                <input
                  type="checkbox"
                  checked={useOp06}
                  onChange={(e) => {
                    setUseOp06(e.target.checked);
                    if (e.target.checked) setUseOp05(false);
                    setPreviewConfirmedVersion(null);
                  }}
                />
                <span>OP06 · 切换次日起付费推广重点色号</span>
              </label>
              {useOp06 ? (
                <FocusModePicker
                  value={focus}
                  onChange={(next) => {
                    setFocus(next);
                    setPreviewConfirmedVersion(null);
                  }}
                />
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}

      <PreviewBanner
        lines={preview.lines}
        errors={preview.errors}
        confirmedVersion={round.stateVersion}
      />

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-10 text-xs"
          disabled={!preview.ok || busy}
          onClick={() => setPreviewConfirmedVersion(round.stateVersion)}
        >
          生成应对草案预览
        </Button>
        <Button
          type="button"
          className="h-10 text-xs"
          disabled={!isPreviewBound || busy}
          onClick={async () => {
            const res = await sendCommand(
              {
                type: "SUBMIT_OPS",
                ops,
                eventInstanceId: evt.instanceId,
              },
              `提交事件应对（${evt.taskId}）`
            );
            if (res.ok) setPreviewConfirmedVersion(null);
          }}
        >
          {busy ? "原子提交中…" : "确认提交事件应对"}
        </Button>
      </div>
    </div>
  );
}

/** 日常统一经营调整面板（OP04 预算/恢复、OP05 暂停、OP06 重点、OP07 接单上限） */
export function RoutineOpsBox({ round }: { round: ClientRoundView }) {
  const { busy, sendCommand } = useSim();
  const [selectedOp, setSelectedOp] = useState<"OP04" | "OP05" | "OP06" | "OP07">("OP07");
  const [budgetText, setBudgetText] = useState(
    String(Math.max(100, round.finance.budgetTotalYuan))
  );
  const [resume, setResume] = useState(true);
  const [focus, setFocus] = useState<SkuId[]>(round.marketing.focus);
  const [capUnlimited, setCapUnlimited] = useState(round.marketing.orderCap === null);
  const [capText, setCapText] = useState(
    round.marketing.orderCap === null ? "30" : String(round.marketing.orderCap)
  );
  const [boundVersion, setBoundVersion] = useState<number | null>(null);
  const carried = useFreshAiDraft(round);
  useEffect(() => {
    if (!carried) return;
    const draft = carried.draft;
    if (draft.op !== "OP04" && draft.op !== "OP05" && draft.op !== "OP06" && draft.op !== "OP07") {
      return;
    }
    setSelectedOp(draft.op);
    setBoundVersion(null);
    if (draft.op === "OP04") {
      setBudgetText(String(draft.budget));
      setResume(draft.resume);
    }
    if (draft.op === "OP06") setFocus(draft.focus);
    if (draft.op === "OP07") {
      setCapUnlimited(draft.cap === null);
      if (draft.cap !== null) setCapText(String(draft.cap));
    }
  }, [carried]);

  const draftOp = useMemo<DraftOp>(() => {
    if (selectedOp === "OP04") {
      return { op: "OP04", budgetYuan: Number(budgetText), resume };
    }
    if (selectedOp === "OP05") {
      return { op: "OP05" };
    }
    if (selectedOp === "OP06") {
      return { op: "OP06", focus };
    }
    const parsed = capText.trim() === "" ? Number.NaN : Number(capText);
    return {
      op: "OP07",
      cap: capUnlimited ? null : Number.isInteger(parsed) ? parsed : -1,
    };
  }, [budgetText, capText, capUnlimited, focus, resume, selectedOp]);

  if (round.settled || round.readOnly || round.lifecycle !== "ACTIVE") return null;

  const preview = previewClientOps(round, [draftOp]);
  const readyToCommit = boundVersion === round.stateVersion && preview.ok;

  const tabs: { id: "OP04" | "OP05" | "OP06" | "OP07"; label: string }[] = [
    { id: "OP07", label: "OP07 接单上限" },
    { id: "OP04", label: "OP04 调预算/恢复" },
    { id: "OP05", label: "OP05 暂停推广" },
    { id: "OP06", label: "OP06 推广色号" },
  ];

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-background p-3">
      <div>
        <p className="text-sm font-semibold">日常策略调整草案（OP04–OP07）</p>
        <AiCarryNote
          draft={
            carried &&
            (carried.draft.op === "OP04" ||
              carried.draft.op === "OP05" ||
              carried.draft.op === "OP06" ||
              carried.draft.op === "OP07")
              ? carried
              : null
          }
        />
        <p className="mt-0.5 text-xs text-muted-foreground">
          统一走「预览绑定版本 → 明确确认执行」流程；状态版本更新会使旧预览自动失效。
        </p>
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setSelectedOp(t.id);
              setBoundVersion(null);
            }}
            className={`h-8 rounded-lg border px-2 text-left text-xs ${
              selectedOp === t.id ? "border-foreground font-medium bg-muted/60" : "border-border text-muted-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {selectedOp === "OP07" ? (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setCapUnlimited(true);
                setBoundVersion(null);
              }}
              className={`h-8 flex-1 rounded-lg border text-xs ${
                capUnlimited ? "border-foreground bg-foreground text-background" : "border-border"
              }`}
            >
              不限（默认）
            </button>
            <button
              type="button"
              onClick={() => {
                setCapUnlimited(false);
                setBoundVersion(null);
              }}
              className={`h-8 flex-1 rounded-lg border text-xs ${
                !capUnlimited ? "border-foreground bg-foreground text-background" : "border-border"
              }`}
            >
              指定日接单上限
            </button>
          </div>
          {!capUnlimited ? (
            <Input
              inputMode="numeric"
              className="h-9 text-sm"
              placeholder="输入非负整数（如 30、15、0）"
              value={capText}
              onChange={(e) => {
                setCapText(e.target.value);
                setBoundVersion(null);
              }}
            />
          ) : null}
        </div>
      ) : null}

      {selectedOp === "OP04" ? (
        <div className="flex flex-col gap-2">
          <Label className="text-xs">
            新总预算（元，已发生 ¥{round.finance.marketingSpendYuan.toFixed(2)}，上限 ¥1,200）
          </Label>
          <Input
            inputMode="decimal"
            className="h-9 text-sm"
            value={budgetText}
            onChange={(e) => {
              setBudgetText(e.target.value);
              setBoundVersion(null);
            }}
          />
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={resume}
              onChange={(e) => {
                setResume(e.target.checked);
                setBoundVersion(null);
              }}
            />
            <span>若当前处于暂停状态，同时恢复后续付费推广</span>
          </label>
        </div>
      ) : null}

      {selectedOp === "OP06" ? (
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs">后续付费推广重点色号</Label>
          <FocusModePicker
            value={focus}
            onChange={(next) => {
              setFocus(next);
              setBoundVersion(null);
            }}
          />
        </div>
      ) : null}

      <PreviewBanner
        lines={preview.lines}
        errors={preview.errors}
        confirmedVersion={
          boundVersion === round.stateVersion ? boundVersion : undefined
        }
      />

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          className="h-9 text-xs"
          disabled={!preview.ok || busy}
          onClick={() => setBoundVersion(round.stateVersion)}
        >
          生成预览草案
        </Button>
        <Button
          type="button"
          className="h-9 text-xs"
          disabled={!readyToCommit || busy}
          onClick={async () => {
            const res = await sendCommand(
              { type: "SUBMIT_OPS", ops: [draftOp] },
              `执行 ${selectedOp}`
            );
            if (res.ok) setBoundVersion(null);
          }}
        >
          确认执行
        </Button>
      </div>
    </div>
  );
}

/** 右侧任务与行动主控栏 */
export function TaskForm({ round }: { round: ClientRoundView }) {
  const { busy, sendCommand } = useSim();
  const gate = round.activeGate;
  const obs01Pending = round.tasks.find((t) => t.id === "OBS01")?.statusCode === "PENDING";
  const obs02Pending = round.tasks.find((t) => t.id === "OBS02")?.statusCode === "PENDING";
  const d01Pending = round.tasks.find((t) => t.id === "D01")?.statusCode === "PENDING";
  const d02Pending = round.tasks.find((t) => t.id === "D02")?.statusCode === "PENDING";

  return (
    <div className="flex flex-col gap-3">
      {gate ? (
        <div className="rounded-xl border bg-muted/40 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {gate.blocksAdvance ? "当前强制任务门（阻塞推进）" : "当前公开观察项"}
            </span>
            <Badge variant={gate.blocksAdvance ? "default" : "secondary"}>{gate.taskId}</Badge>
          </div>
          <h2 className="mt-1 text-sm font-semibold">{gate.title}</h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{gate.brief}</p>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl border bg-muted/30 p-3 text-xs text-muted-foreground">
          <CheckCircle2Icon className="size-4 shrink-0 text-emerald-600" />
          <span>
            {round.settled
              ? "本轮经营已冻结，请前往结果复盘页查看 18 项指标对比。"
              : "当前无阻塞推进的强制任务，可继续推进模拟日期或按需微调经营参数。"}
          </span>
        </div>
      )}

      {gate?.eventInstance ? (
        <EventResponseBox key={gate.eventInstance.instanceId} round={round} />
      ) : null}

      {!round.settled && d01Pending ? <PurchaseBox round={round} /> : null}
      {!round.settled && d02Pending ? <MarketingInitialBox round={round} /> : null}

      {!round.settled && obs01Pending ? (
        <Button
          variant="outline"
          className="h-10 text-xs"
          disabled={busy}
          onClick={() =>
            void sendCommand(
              { type: "CONFIRM_OBSERVE", taskId: "OBS01" },
              "确认第 13 天销售表现观察（OBS01）"
            )
          }
        >
          确认已完成第 13 天销售观察（OBS01）
        </Button>
      ) : null}

      {!round.settled && obs02Pending ? (
        <Button
          variant="outline"
          className="h-10 text-xs"
          disabled={busy}
          onClick={() =>
            void sendCommand(
              { type: "CONFIRM_OBSERVE", taskId: "OBS02" },
              "确认第 23 天履约与资金观察（OBS02）"
            )
          }
        >
          确认已完成第 23 天履约观察（OBS02）
        </Button>
      ) : null}

      {!round.settled && !gate?.eventInstance && !d01Pending && !d02Pending ? (
        <RoutineOpsBox round={round} />
      ) : null}

      <div className="rounded-xl border p-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>12 项标准任务进度</span>
          <span>核心决策 {round.coreDecisions.completed}/3</span>
        </div>
        <ul className="mt-2 space-y-1.5">
          {round.tasks.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-2 text-xs">
              <span
                className={
                  item.statusCode === "PENDING"
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground"
                }
              >
                <span className="font-mono mr-1.5">{item.id}</span>
                {item.title}
              </span>
              <Badge
                variant={
                  item.statusCode === "PENDING"
                    ? "default"
                    : item.statusCode === "COMPLETED"
                      ? "secondary"
                      : "outline"
                }
                className="text-[10px] px-1.5 py-0"
              >
                {item.statusLabel}
              </Badge>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
