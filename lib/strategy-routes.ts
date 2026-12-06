import { extractCmpMetrics } from "@/lib/baseline";
import {
  activeEvent,
  advanceDay,
  createInitial,
  submitOps,
  type DraftOp,
  type SimState,
} from "@/lib/sim";
import { CHANNELS, SKU_IDS, type ChannelId } from "@/lib/test-params";

export type StrategyRouteId = "A" | "B" | "C" | "D";

export type StrategyRouteSummary = {
  id: StrategyRouteId;
  name: string;
  thesis: string;
  channelLabel: string;
  budgetYuan: number;
  d03Label: string;
  ok: boolean;
  error?: string;
  accepted: number | null;
  delivered: number | null;
  gmv: number | null;
  availableCash: number | null;
  profit: number | null;
  netAssets: number | null;
  maxBacklog: number | null;
  differsFromRecord: string[];
};

type RouteDef = {
  id: StrategyRouteId;
  name: string;
  thesis: string;
  channel: ChannelId;
  budgetYuan: number;
  d03Ops: DraftOp[];
  d03Label: string;
  recorded: {
    accepted: number;
    delivered: number;
    gmv: number;
    availableCash: number;
    profit: number;
    netAssets: number;
    maxBacklog: number;
  };
};

const ROUTES: RouteDef[] = [
  {
    id: "A",
    name: "A 自然",
    thesis: "首购各 200 支，D02 选自然流量，D03 保持现状。",
    channel: "M01",
    budgetYuan: 0,
    d03Ops: [{ op: "OP08" }],
    d03Label: "OP08 保持现状",
    recorded: { accepted: 400, delivered: 376, gmv: 6184, availableCash: 7880.56, profit: -15.36, netAssets: 11984.64, maxBacklog: 66 },
  },
  {
    id: "B",
    name: "B 达人",
    thesis: "首购各 200 支，D02 选达人联盟并设预算 600，D03 保持现状。",
    channel: "M02",
    budgetYuan: 600,
    d03Ops: [{ op: "OP08" }],
    d03Label: "OP08 保持现状",
    recorded: { accepted: 556, delivered: 532, gmv: 8595.76, availableCash: 8836.76, profit: -341.52, netAssets: 11658.48, maxBacklog: 84 },
  },
  {
    id: "C",
    name: "C 广告",
    thesis: "首购各 200 支，D02 选付费广告并设预算 600，D03 保持现状。",
    channel: "M03",
    budgetYuan: 600,
    d03Ops: [{ op: "OP08" }],
    d03Label: "OP08 保持现状",
    recorded: { accepted: 508, delivered: 484, gmv: 7853.68, availableCash: 8796.16, profit: -168.24, netAssets: 11831.76, maxBacklog: 72 },
  },
  {
    id: "D",
    name: "D 广告并补货限单",
    thesis: "首购各 200 支，D02 选付费广告并设预算 600，D03 追加 200 支色号 01 且接单上限 30。",
    channel: "M03",
    budgetYuan: 600,
    d03Ops: [
      { op: "OP02", qty: { "01": 200, "02": 0, "03": 0 } },
      { op: "OP07", cap: 30 },
    ],
    d03Label: "OP02 补 200 支色号 01 + OP07 上限 30",
    recorded: { accepted: 494, delivered: 458, gmv: 7637.24, availableCash: 7538.16, profit: -320.08, netAssets: 11679.92, maxBacklog: 0 },
  },
];

function nearly(actual: number | null, expected: number): boolean {
  if (actual === null) return false;
  return Math.abs(actual - expected) < 0.02;
}

function replayOne(def: RouteDef): StrategyRouteSummary {
  const base = {
    id: def.id,
    name: def.name,
    thesis: def.thesis,
    channelLabel: CHANNELS[def.channel].name,
    budgetYuan: def.budgetYuan,
    d03Label: def.d03Label,
  };
  let state = createInitial();
  const first = submitOps(state, [{ op: "OP01", qty: { "01": 200, "02": 200, "03": 200 } }]);
  if (!first.ok) return empty(base, first.message);
  state = first.state;

  let guard = 0;
  while (!state.settled && guard < 120) {
    guard += 1;
    const stepped = stepStrategy(state, def);
    if (!stepped.ok) return empty(base, stepped.message);
    state = stepped.state;
  }
  if (!state.settled || state.day !== 30) {
    return empty(base, "30 日回放未正常结算");
  }
  const metrics = extractCmpMetrics(state);
  const summary: StrategyRouteSummary = {
    ...base,
    ok: true,
    accepted: metrics.cmp09AcceptedOrders,
    delivered: metrics.cmp10DeliveredOrders,
    gmv: metrics.cmp07CumulativeGmvYuan,
    availableCash: metrics.cmp04AvailableCashYuan,
    profit: metrics.cmp01ProfitYuan,
    netAssets: metrics.cmp03NetAssetsYuan,
    maxBacklog: metrics.cmp15MaxEodBacklog,
    differsFromRecord: [],
  };
  const checks: [string, number | null, number][] = [
    ["承接", summary.accepted, def.recorded.accepted],
    ["交付", summary.delivered, def.recorded.delivered],
    ["GMV", summary.gmv, def.recorded.gmv],
    ["可用资金", summary.availableCash, def.recorded.availableCash],
    ["利润", summary.profit, def.recorded.profit],
    ["净资产", summary.netAssets, def.recorded.netAssets],
    ["最大积压", summary.maxBacklog, def.recorded.maxBacklog],
  ];
  summary.differsFromRecord = checks
    .filter(([, actual, expected]) => !nearly(actual, expected))
    .map(([label, actual, expected]) => `${label} 回放 ${actual} / 记录 ${expected}`);
  return summary;
}

function stepStrategy(
  state: SimState,
  def: RouteDef
): { ok: true; state: SimState } | { ok: false; message: string; state: SimState } {
  if (state.tasks.D02 === "PENDING") {
    const marketing = submitOps(state, [
      { op: "OP03", channel: def.channel, budgetYuan: def.budgetYuan, focus: [...SKU_IDS] },
    ]);
    if (!marketing.ok) return { ok: false, message: marketing.message, state };
    state = marketing.state;
  }
  const event = activeEvent(state);
  if (event) {
    const ops = event.eventCode === "EV-M01" ? def.d03Ops : [{ op: "OP08" as const }];
    const response = submitOps(state, ops, { eventInstanceId: event.instanceId });
    if (!response.ok) return { ok: false, message: response.message, state };
    state = response.state;
  }
  const advanced = advanceDay(state);
  if (!advanced.ok) return { ok: false, message: advanced.message, state };
  return { ok: true, state: advanced.state };
}

function empty(
  base: Pick<StrategyRouteSummary, "id" | "name" | "thesis" | "channelLabel" | "budgetYuan" | "d03Label">,
  error: string
): StrategyRouteSummary {
  return {
    ...base,
    ok: false,
    error,
    accepted: null,
    delivered: null,
    gmv: null,
    availableCash: null,
    profit: null,
    netAssets: null,
    maxBacklog: null,
    differsFromRecord: [],
  };
}

let cached: StrategyRouteSummary[] | null = null;

export function replayStrategyRoutes(): StrategyRouteSummary[] {
  if (!cached) cached = ROUTES.map(replayOne);
  return cached;
}
