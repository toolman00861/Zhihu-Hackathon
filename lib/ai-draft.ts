import type { ChannelId, SkuId } from "@/lib/test-params";

export type AgentQty = { "01": number; "02": number; "03": number };

export type AgentDraftOp =
  | { op: "OP01" | "OP02"; qty: AgentQty }
  | { op: "OP03"; channel: ChannelId; budget: number; focus: SkuId[] }
  | { op: "OP04"; budget: number; resume: boolean }
  | { op: "OP05" }
  | { op: "OP06"; focus: SkuId[] }
  | { op: "OP07"; cap: number | null }
  | { op: "OP08" };

export type AppliedAiDraft = {
  token: number;
  roundId: string;
  stateVersion: number;
  draft: AgentDraftOp;
  previewText: string | null;
};

export type AiDraftPayload = {
  ok?: boolean;
  draft?: unknown;
  previewText?: string | null;
  previewLines?: string[];
  reason?: string | null;
  clarify?: string | null;
  mode?: string;
  degraded?: boolean;
  model?: string | null;
  message?: string | null;
  warnings?: string[];
  stateVersion?: number | null;
  roundId?: string | null;
};

const SKUS: SkuId[] = ["01", "02", "03"];
const CHANNELS: ChannelId[] = ["M01", "M02", "M03"];

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function asQty(value: unknown): AgentQty | null {
  const row = asRecord(value);
  if (!row) return null;
  const qty = { "01": 0, "02": 0, "03": 0 };
  for (const sku of SKUS) {
    const n = row[sku];
    if (typeof n !== "number" || !Number.isFinite(n)) return null;
    qty[sku] = n;
  }
  return qty;
}

function asFocus(value: unknown): SkuId[] {
  if (!Array.isArray(value)) return [...SKUS];
  const picked = value.filter((item): item is SkuId => item === "01" || item === "02" || item === "03");
  if (picked.length === 1) return picked;
  return [...SKUS];
}

function asChannel(value: unknown): ChannelId | null {
  return CHANNELS.find((id) => id === value) ?? null;
}

export function parseAgentDraft(value: unknown): AgentDraftOp | null {
  const row = asRecord(value);
  if (!row || typeof row.op !== "string") return null;
  switch (row.op) {
    case "OP01":
    case "OP02": {
      const qty = asQty(row.qty);
      return qty ? { op: row.op, qty } : null;
    }
    case "OP03": {
      const channel = asChannel(row.channel);
      if (!channel || typeof row.budget !== "number" || !Number.isFinite(row.budget)) return null;
      return { op: "OP03", channel, budget: row.budget, focus: asFocus(row.focus) };
    }
    case "OP04": {
      if (typeof row.budget !== "number" || !Number.isFinite(row.budget)) return null;
      return { op: "OP04", budget: row.budget, resume: row.resume === true };
    }
    case "OP05":
      return { op: "OP05" };
    case "OP06":
      return { op: "OP06", focus: asFocus(row.focus) };
    case "OP07": {
      if (row.cap === null) return { op: "OP07", cap: null };
      if (typeof row.cap !== "number" || !Number.isInteger(row.cap)) return null;
      return { op: "OP07", cap: row.cap };
    }
    case "OP08":
      return { op: "OP08" };
    default:
      return null;
  }
}

export function draftModule(op: AgentDraftOp["op"]): "purchase" | "marketing" | "overview" {
  if (op === "OP01" || op === "OP02") return "purchase";
  if (op === "OP08") return "overview";
  return "marketing";
}

export function qtyInputsFrom(qty: AgentQty): Record<SkuId, string> {
  return { "01": String(qty["01"]), "02": String(qty["02"]), "03": String(qty["03"]) };
}
