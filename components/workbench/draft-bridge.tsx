"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { AppliedAiDraft } from "@/lib/ai-draft";

type DraftNavigate = "overview" | "purchase" | "marketing";

type DraftBridgeValue = {
  applied: AppliedAiDraft | null;
  apply: (draft: AppliedAiDraft) => void;
  openTask: () => void;
  focusModule: (target: DraftNavigate) => void;
};

const DraftBridgeContext = createContext<DraftBridgeValue | null>(null);

export function DraftBridgeProvider({
  focusModule,
  openTask,
  children,
}: {
  focusModule: (target: DraftNavigate) => void;
  openTask: () => void;
  children: ReactNode;
}) {
  const [applied, setApplied] = useState<AppliedAiDraft | null>(null);
  const value = useMemo<DraftBridgeValue>(
    () => ({
      applied,
      apply: setApplied,
      openTask,
      focusModule,
    }),
    [applied, focusModule, openTask]
  );
  return <DraftBridgeContext.Provider value={value}>{children}</DraftBridgeContext.Provider>;
}

export function useDraftBridge(): DraftBridgeValue | null {
  return useContext(DraftBridgeContext);
}
