"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ClientRoundView } from "@/lib/projection";
import type { RoundCommandPayload, RoundHistorySummary } from "@/lib/round-store";
import { apiFetch, readApiJson, rememberedVisitor } from "@/lib/visitor-browser";

type UnknownOutcomeState = {
  roundId: string;
  operationId: string;
  commandLabel: string;
};

type CommandResult = {
  ok: boolean;
  code: string;
  message: string;
  round: ClientRoundView | null;
};

type SimContextValue = {
  ready: boolean;
  busy: boolean;
  storageMode: string;
  activeRound: ClientRoundView | null;
  latestSettledRound: ClientRoundView | null;
  viewingRound: ClientRoundView | null;
  history: RoundHistorySummary[];
  notice: { kind: "info" | "error" | "warn"; text: string } | null;
  unknownOutcome: UnknownOutcomeState | null;
  refreshOverview: () => Promise<void>;
  ensurePreparingRound: () => Promise<ClientRoundView | null>;
  loadHistoryRound: (roundId: string) => Promise<ClientRoundView | null>;
  clearViewingHistory: () => void;
  sendCommand: (
    command: RoundCommandPayload,
    label?: string,
    targetRoundId?: string
  ) => Promise<CommandResult>;
  reconcileUnknownOutcome: () => Promise<void>;
};

const SimContext = createContext<SimContextValue | null>(null);

function makeOperationId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `op_${crypto.randomUUID().replace(/-/g, "")}`;
  }
  return `op_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

export function SimProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [storageMode, setStorageMode] = useState<string>("postgres");
  const [activeRound, setActiveRound] = useState<ClientRoundView | null>(null);
  const [latestSettledRound, setLatestSettledRound] = useState<ClientRoundView | null>(null);
  const [viewingRound, setViewingRound] = useState<ClientRoundView | null>(null);
  const [history, setHistory] = useState<RoundHistorySummary[]>([]);
  const [notice, setNotice] = useState<{ kind: "info" | "error" | "warn"; text: string } | null>(null);
  const [unknownOutcome, setUnknownOutcome] = useState<UnknownOutcomeState | null>(null);

  const showNotice = useCallback((kind: "info" | "error" | "warn", text: string) => {
    setNotice({ kind, text });
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const refreshOverview = useCallback(async () => {
    try {
      const res = await apiFetch("/api/rounds", { method: "GET" });
      const data = await readApiJson(res);
      if (!res.ok || !data.ok) {
        showNotice("error", data.message ?? "读取经营轮次状态失败");
        return;
      }
      setStorageMode(data.storageMode ?? "postgres");
      setActiveRound((data.activeRound as ClientRoundView | null) ?? null);
      setLatestSettledRound((data.latestSettledRound as ClientRoundView | null) ?? null);
      setHistory((data.history as RoundHistorySummary[] | undefined) ?? []);
    } catch {
      showNotice("error", "无法连接服务端权威存档接口，请检查网络或数据库连接。");
    } finally {
      setReady(true);
    }
  }, [showNotice]);

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/rounds", { method: "GET" })
      .then(async (res) => ({ ok: res.ok, data: await readApiJson(res) }))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok || !data.ok) {
          setNotice({ kind: "error", text: data.message ?? "读取经营轮次状态失败" });
          return;
        }
        setStorageMode(data.storageMode ?? "postgres");
        setActiveRound((data.activeRound as ClientRoundView | null) ?? null);
        setLatestSettledRound((data.latestSettledRound as ClientRoundView | null) ?? null);
        setHistory((data.history as RoundHistorySummary[] | undefined) ?? []);
      })
      .catch(() => {
        if (!cancelled) {
          setNotice({ kind: "error", text: "无法连接服务端权威存档接口，请检查网络或数据库连接。" });
        }
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const ensurePreparingRound = useCallback(async (): Promise<ClientRoundView | null> => {
    if (unknownOutcome) {
      showNotice("warn", "上一笔操作结果待核验，请先完成核验对账。");
      return null;
    }
    setBusy(true);
    try {
      const res = await apiFetch("/api/rounds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorToken: rememberedVisitor() }),
      });
      const data = await readApiJson(res);
      if (!res.ok || !data.ok) {
        showNotice("error", data.message ?? "创建准备态轮次失败");
        return null;
      }
      const round = data.round as ClientRoundView;
      setActiveRound(round);
      setViewingRound(null);
      if (data.message) {
        showNotice("info", data.message);
      }
      return round;
    } catch {
      showNotice("error", "网络请求异常，未成功创建轮次。");
      return null;
    } finally {
      setBusy(false);
    }
  }, [showNotice, unknownOutcome]);

  const loadHistoryRound = useCallback(
    async (roundId: string): Promise<ClientRoundView | null> => {
      setBusy(true);
      try {
        const res = await apiFetch(`/api/rounds/${encodeURIComponent(roundId)}`, {
          method: "GET",
        });
        const data = await readApiJson(res);
        if (!res.ok || !data.ok) {
          showNotice("error", data.message ?? "读取历史轮次失败");
          return null;
        }
        const round = data.round as ClientRoundView;
        setViewingRound(round);
        return round;
      } catch {
        showNotice("error", "读取历史轮次请求失败。");
        return null;
      } finally {
        setBusy(false);
      }
    },
    [showNotice]
  );

  const clearViewingHistory = useCallback(() => {
    setViewingRound(null);
  }, []);

  const sendCommand = useCallback(
    async (
      command: RoundCommandPayload,
      label = "经营操作",
      targetRoundId?: string
    ): Promise<CommandResult> => {
      if (unknownOutcome) {
        const msg = "存在尚未核验结果的提交，已阻断写入与推进，请先点击「核验原操作回执」。";
        showNotice("warn", msg);
        return { ok: false, code: "BLOCKED_BY_UNKNOWN_OUTCOME", message: msg, round: activeRound };
      }

      const target =
        targetRoundId
          ? (activeRound?.roundId === targetRoundId
              ? activeRound
              : viewingRound?.roundId === targetRoundId
                ? viewingRound
                : latestSettledRound?.roundId === targetRoundId
                  ? latestSettledRound
                  : null)
          : (activeRound ?? latestSettledRound);

      if (!target) {
        const msg = "当前没有可操作的经营轮次。";
        showNotice("error", msg);
        return { ok: false, code: "NO_ACTIVE_ROUND", message: msg, round: null };
      }

      const operationId = makeOperationId();
      setBusy(true);

      try {
        const res = await apiFetch(`/api/rounds/${encodeURIComponent(target.roundId)}/commands`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId,
            expectedStateVersion: target.stateVersion,
            visitorToken: rememberedVisitor(),
            command,
          }),
        });

        // 5xx 网关超时/服务错误视为结果未知（UNKNOWN_OUTCOME），先进入核验态，不盲目重发新ID
        if (res.status >= 502) {
          setUnknownOutcome({
            roundId: target.roundId,
            operationId,
            commandLabel: label,
          });
          const msg = "响应超时或网关异常，提交结果待核验，请勿重复提交，先核对权威回执。";
          showNotice("warn", msg);
          return { ok: false, code: "UNKNOWN_OUTCOME", message: msg, round: target };
        }

        const data = await readApiJson(res);
        const updatedRound = (data.round as ClientRoundView | null) ?? null;

        if (updatedRound) {
          if (updatedRound.settled) {
            if (activeRound?.roundId === updatedRound.roundId) {
              setActiveRound(null);
            }
            setLatestSettledRound(updatedRound);
            if (viewingRound?.roundId === updatedRound.roundId) {
              setViewingRound(updatedRound);
            }
            // 异步刷新历史摘要列表
            void refreshOverview();
          } else {
            setActiveRound(updatedRound);
          }
        }

        if (!res.ok || !data.ok) {
          showNotice("error", data.message ?? "操作未执行");
          return {
            ok: false,
            code: data.code ?? "REJECTED",
            message: data.message ?? "操作未执行",
            round: updatedRound,
          };
        }

        showNotice("info", data.message ?? "操作已确认提交");
        return {
          ok: true,
          code: data.code ?? "OK",
          message: data.message ?? "操作已确认提交",
          round: updatedRound,
        };
      } catch {
        // 网络中断导致响应未收到 -> 进入 UNKNOWN_OUTCOME 阻断保护态
        setUnknownOutcome({
          roundId: target.roundId,
          operationId,
          commandLabel: label,
        });
        const msg = "网络连接中断，本次提交结果未知（UNKNOWN_OUTCOME）。已暂停写入，请点击核验回执。";
        showNotice("warn", msg);
        return { ok: false, code: "UNKNOWN_OUTCOME", message: msg, round: target };
      } finally {
        setBusy(false);
      }
    },
    [activeRound, latestSettledRound, refreshOverview, showNotice, unknownOutcome, viewingRound]
  );

  const reconcileUnknownOutcome = useCallback(async () => {
    if (!unknownOutcome) return;
    setBusy(true);
    try {
      const res = await apiFetch(
        `/api/rounds/${encodeURIComponent(unknownOutcome.roundId)}/receipts/${encodeURIComponent(unknownOutcome.operationId)}`,
        { method: "GET" }
      );
      const data = await readApiJson(res);
      if (!res.ok || !data.ok) {
        showNotice("error", data.message ?? "回执核验请求暂未响应，请保持阻断稍后重试。");
        return;
      }

      const round = (data.round as ClientRoundView | null) ?? null;
      if (round) {
        if (round.settled) {
          setActiveRound(null);
          setLatestSettledRound(round);
        } else {
          setActiveRound(round);
        }
      }

      setUnknownOutcome(null);
      if (data.found && data.receiptStatus === "COMMITTED") {
        showNotice("info", `对账完成：原操作「${unknownOutcome.commandLabel}」已确认成功入账，状态已同步。`);
      } else if (data.found && data.receiptStatus === "REJECTED") {
        showNotice("warn", `对账完成：原操作未通过校验（${data.message}），账本未变动，现已解除阻断。`);
      } else {
        showNotice("info", `对账完成：服务端确认原操作「${unknownOutcome.commandLabel}」未执行，现可安全重新操作。`);
      }
      await refreshOverview();
    } catch {
      showNotice("error", "仍无法连接服务端查询回执，为防止重复入账继续保持保护锁定。");
    } finally {
      setBusy(false);
    }
  }, [refreshOverview, showNotice, unknownOutcome]);

  const value = useMemo<SimContextValue>(
    () => ({
      ready,
      busy,
      storageMode,
      activeRound,
      latestSettledRound,
      viewingRound,
      history,
      notice,
      unknownOutcome,
      refreshOverview,
      ensurePreparingRound,
      loadHistoryRound,
      clearViewingHistory,
      sendCommand,
      reconcileUnknownOutcome,
    }),
    [
      activeRound,
      busy,
      clearViewingHistory,
      ensurePreparingRound,
      history,
      latestSettledRound,
      loadHistoryRound,
      notice,
      ready,
      reconcileUnknownOutcome,
      refreshOverview,
      sendCommand,
      storageMode,
      unknownOutcome,
      viewingRound,
    ]
  );

  return (
    <SimContext.Provider value={value}>
      {children}
      {unknownOutcome ? (
        <div className="fixed inset-x-3 bottom-20 z-[90] mx-auto max-w-lg rounded-xl border border-amber-500/50 bg-background p-4 shadow-xl lg:bottom-6">
          <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">
            提交结果待核验（UNKNOWN_OUTCOME）
          </p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            操作「{unknownOutcome.commandLabel}」（编号 <code className="font-mono">{unknownOutcome.operationId.slice(0, 14)}…</code>）响应未知。为防止重复扣款或越界推进，已暂时锁定写入。
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => void reconcileUnknownOutcome()}
            className="mt-3 inline-flex h-9 items-center justify-center rounded-lg bg-foreground px-3 text-xs font-medium text-background disabled:opacity-50"
          >
            {busy ? "核验回执中…" : "核验原操作权威回执"}
          </button>
        </div>
      ) : null}
      {notice ? (
        <div className="pointer-events-none fixed inset-x-3 top-3 z-[80] mx-auto max-w-md lg:top-4">
          <div
            role="status"
            className={`rounded-lg border px-3.5 py-2.5 text-sm shadow-lg ${
              notice.kind === "error"
                ? "border-destructive/40 bg-destructive text-white"
                : notice.kind === "warn"
                  ? "border-amber-500/40 bg-amber-50 text-amber-950 dark:bg-amber-950 dark:text-amber-100"
                  : "bg-background text-foreground"
            }`}
          >
            {notice.text}
          </div>
        </div>
      ) : null}
    </SimContext.Provider>
  );
}

export function useSim() {
  const value = useContext(SimContext);
  if (!value) throw new Error("useSim 必须在 SimProvider 内使用");
  return value;
}
