"use client";

import { useMemo, useState } from "react";
import { ArrowLeftIcon, BarChart3Icon, InfoIcon, TablePropertiesIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cny } from "@/lib/format";
import type { ClientRoundView } from "@/lib/projection";
import type { DailySnapshot } from "@/lib/sim";
import { SKU_IDS, type SkuId } from "@/lib/test-params";

export type PageViewMode = "detail" | "chart";

type RangePreset = "all" | "7d" | "14d";

type LineSeriesDef = {
  id: string;
  label: string;
  color: string;
  dashed?: boolean;
  values: (number | null)[];
};

type AreaSeriesDef = {
  id: string;
  label: string;
  stroke: string;
  fill: string;
  values: number[];
};

const SERIES_COLORS = {
  sku01: "#2563eb", // blue-600
  sku02: "#d97706", // amber-600
  sku03: "#059669", // emerald-600
  primary: "#2563eb",
  secondary: "#059669",
  tertiary: "#d97706",
  quaternary: "#7c3aed", // violet-600
} as const;

/** 页面顶部统一的「数据明细｜图表分析」切换控件 */
export function ViewModeSwitch({
  mode,
  onChange,
}: {
  mode: PageViewMode;
  onChange: (next: PageViewMode) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="视图模式切换"
      className="inline-flex items-center rounded-lg border border-foreground/20 bg-muted p-1 text-xs shadow-2xs"
    >
      <button
        type="button"
        role="tab"
        aria-selected={mode === "detail"}
        onClick={() => onChange("detail")}
        className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-3 font-medium transition-colors ${
          mode === "detail"
            ? "bg-foreground text-background shadow-xs"
            : "text-foreground/75 hover:bg-background/60 hover:text-foreground"
        }`}
      >
        <TablePropertiesIcon className="size-3.5" />
        <span>数据明细</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === "chart"}
        onClick={() => onChange("chart")}
        className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-3 font-medium transition-colors ${
          mode === "chart"
            ? "bg-foreground text-background shadow-xs"
            : "text-foreground/75 hover:bg-background/60 hover:text-foreground"
        }`}
      >
        <BarChart3Icon className="size-3.5" />
        <span>图表分析</span>
      </button>
    </div>
  );
}

function sliceByRange(snapshots: DailySnapshot[], range: RangePreset): DailySnapshot[] {
  if (range === "7d") return snapshots.slice(-7);
  if (range === "14d") return snapshots.slice(-14);
  return snapshots;
}

function RangeFilterBar({
  totalDays,
  currentDay,
  settled,
  range,
  onChange,
}: {
  totalDays: number;
  currentDay: number;
  settled: boolean;
  range: RangePreset;
  onChange: (next: RangePreset) => void;
}) {
  const options: { id: RangePreset; label: string }[] = [
    { id: "all", label: "全部已完成日" },
    { id: "14d", label: "近 14 日" },
    { id: "7d", label: "近 7 日" },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
      <span className="text-muted-foreground">
        日终快照范围：
        {totalDays > 0 ? (
          <span className="font-medium text-foreground">D1–D{totalDays}</span>
        ) : (
          <span>暂无已完成日</span>
        )}
        {!settled && currentDay > totalDays ? (
          <span className="ml-1.5 text-[11px] text-muted-foreground">
            （D{currentDay} 进行中，跑完当日 CP03 后记入曲线）
          </span>
        ) : null}
      </span>
      {totalDays > 7 ? (
        <div className="inline-flex rounded-lg border bg-muted/40 p-0.5">
          {options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              className={`h-6 rounded-md px-2 text-[11px] font-medium transition-colors ${
                range === opt.id
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function EmptyHistoryBox({ currentDay }: { currentDay: number }) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted/20 px-4 py-8 text-center text-xs">
      <BarChart3Icon className="size-6 text-muted-foreground" />
      <p className="font-medium text-foreground">尚未产生已完成经营日的日终历史快照</p>
      <p className="max-w-md leading-5 text-muted-foreground">
        当前处于第 {Math.max(1, currentDay)} 天经营过程中。推进并完成第 1 天日终（CP03）后，系统将按日忠实记录曲线，不使用演示数据伪装历史。当前实时数值请看上方摘要或切换回「数据明细」。
      </p>
    </div>
  );
}

function MissingSnapshotFieldBox({ message }: { message: string }) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted/20 px-4 py-8 text-center text-xs">
      <InfoIcon className="size-6 text-muted-foreground" />
      <p className="font-medium text-foreground">该历史轮次未记录分 SKU 日终明细字段</p>
      <p className="max-w-md leading-5 text-muted-foreground">{message}</p>
    </div>
  );
}

function SummaryMetricPair({
  items,
}: {
  items: { label: string; value: string; sub?: string }[];
}) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {items.slice(0, 2).map((item) => (
        <div key={item.label} className="rounded-xl border bg-background px-3 py-2.5">
          <p className="text-xs text-muted-foreground">{item.label}</p>
          <p className="mt-1 text-base font-semibold tabular-nums">{item.value}</p>
          {item.sub ? <p className="mt-0.5 text-[11px] text-muted-foreground">{item.sub}</p> : null}
        </div>
      ))}
    </div>
  );
}

function computeAxisDomain(values: number[], allowNegative: boolean, defaultMax: number) {
  if (values.length === 0) {
    return { min: 0, max: defaultMax, ticks: [0, defaultMax / 2, defaultMax] };
  }
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);

  let min = allowNegative ? Math.min(0, rawMin) : 0;
  let max = Math.max(0, rawMax);

  if (max === min) {
    if (max === 0) {
      max = defaultMax;
    } else if (max > 0) {
      max = max * 1.2;
    } else {
      min = min * 1.2;
    }
  } else {
    const pad = (max - min) * 0.08;
    max = max + pad;
    if (min < 0) min = min - pad;
  }

  // 生成易读刻度（始终保留 0 刻度当跨正负时）
  const ticks: number[] = [];
  if (min < 0 && max > 0) {
    ticks.push(min, 0, max);
  } else {
    ticks.push(min, min + (max - min) / 2, max);
  }
  return { min, max, ticks };
}

function formatAxisTick(v: number, unit: "unit" | "cny"): string {
  if (unit === "unit") {
    return `${Math.round(v)}`;
  }
  const abs = Math.abs(v);
  const sign = v < 0 ? "-" : "";
  if (abs >= 10000) {
    return `${sign}¥${(abs / 1000).toFixed(1)}k`;
  }
  if (abs >= 100) {
    return `${sign}¥${Math.round(abs)}`;
  }
  return `${sign}¥${abs.toFixed(1)}`;
}

function buildSegmentedPath(
  values: (number | null)[],
  toX: (idx: number) => number,
  toY: (val: number) => number
): string {
  const parts: string[] = [];
  let penDown = false;
  values.forEach((v, idx) => {
    if (v === null || !Number.isFinite(v)) {
      penDown = false;
      return;
    }
    const cmd = penDown ? "L" : "M";
    parts.push(`${cmd}${toX(idx).toFixed(1)},${toY(v).toFixed(1)}`);
    penDown = true;
  });
  return parts.join(" ");
}

function pickTickIndices(count: number): Set<number> {
  const set = new Set<number>();
  if (count <= 0) return set;
  if (count <= 7) {
    for (let i = 0; i < count; i += 1) set.add(i);
    return set;
  }
  const maxLabels = 6;
  const step = Math.ceil((count - 1) / (maxLabels - 1));
  for (let i = 0; i < count; i += step) {
    set.add(i);
  }
  set.add(count - 1);
  return set;
}

/** 响应式多折线图（支持图例显隐、缺失值分段不断补 0、正负零轴、点击/触摸选点） */
function InteractiveLineChart({
  days,
  series,
  hiddenIds,
  onToggleSeries,
  selectedDay,
  onSelectDay,
  unit,
  yAxisHint,
}: {
  days: number[];
  series: LineSeriesDef[];
  hiddenIds: Set<string>;
  onToggleSeries: (id: string) => void;
  selectedDay: number;
  onSelectDay: (day: number) => void;
  unit: "unit" | "cny";
  yAxisHint: string;
}) {
  const width = 560;
  const height = 220;
  const padLeft = 52;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const visibleSeries = series.filter((s) => !hiddenIds.has(s.id));
  const numericVals: number[] = [];
  let hasNegative = false;
  for (const s of visibleSeries) {
    for (const v of s.values) {
      if (v !== null && Number.isFinite(v)) {
        numericVals.push(v);
        if (v < 0) hasNegative = true;
      }
    }
  }

  const { min, max, ticks } = computeAxisDomain(
    numericVals,
    hasNegative,
    unit === "unit" ? 10 : 100
  );
  const span = Math.max(1e-6, max - min);

  const count = days.length;
  const toX = (idx: number) =>
    count <= 1 ? padLeft + plotW / 2 : padLeft + (idx / (count - 1)) * plotW;
  const toY = (val: number) => padTop + plotH - ((val - min) / span) * plotH;

  const tickIndices = pickTickIndices(count);
  const selectedIdx = Math.max(
    0,
    days.findIndex((d) => d === selectedDay)
  );
  const slotWidth = count <= 1 ? plotW : plotW / count;

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border bg-background p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="text-muted-foreground">{yAxisHint}（点击图例可筛选系列）</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {series.map((s) => {
            const off = hiddenIds.has(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onToggleSeries(s.id)}
                aria-pressed={!off}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 transition-opacity ${
                  off ? "border-border opacity-45 line-through" : "border-foreground/20 bg-muted/40 font-medium"
                }`}
              >
                <span
                  className="inline-block size-2 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-52 w-full select-none overflow-hidden touch-manipulation"
        role="img"
        aria-label={yAxisHint}
      >
        {/* 水平网格与纵轴刻度 */}
        {ticks.map((t, i) => {
          const y = toY(t);
          const isZero = Math.abs(t) < 1e-6;
          return (
            <g key={`${i}-${t.toFixed(4)}`}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="currentColor"
                className={isZero ? "text-foreground/30" : "text-border"}
                strokeWidth={isZero ? 1.2 : 1}
                strokeDasharray={isZero && hasNegative ? "4 3" : undefined}
              />
              <text
                x={padLeft - 6}
                y={y + 3.5}
                textAnchor="end"
                className="fill-muted-foreground font-mono text-[10px]"
              >
                {formatAxisTick(t, unit)}
              </text>
            </g>
          );
        })}

        {/* 选中日期指示线 */}
        {count > 0 ? (
          <line
            x1={toX(selectedIdx)}
            y1={padTop}
            x2={toX(selectedIdx)}
            y2={padTop + plotH}
            stroke="currentColor"
            className="text-foreground/35"
            strokeWidth={1}
            strokeDasharray="3 3"
          />
        ) : null}

        {/* 折线与圆点 */}
        {visibleSeries.map((s) => {
          const dPath = buildSegmentedPath(s.values, toX, toY);
          return (
            <g key={s.id}>
              {dPath ? (
                <path
                  d={dPath}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  strokeDasharray={s.dashed ? "5 3" : undefined}
                />
              ) : null}
              {s.values.map((val, idx) => {
                if (val === null || !Number.isFinite(val)) return null;
                const active = idx === selectedIdx;
                return (
                  <circle
                    key={`${s.id}-${days[idx]}`}
                    cx={toX(idx)}
                    cy={toY(val)}
                    r={active ? 4.2 : count <= 14 ? 2.5 : 1.8}
                    fill={s.color}
                    stroke="var(--background)"
                    strokeWidth={active ? 1.6 : 1}
                  />
                );
              })}
            </g>
          );
        })}

        {/* 横轴日期标签 */}
        {days.map((day, idx) => {
          if (!tickIndices.has(idx)) return null;
          return (
            <text
              key={`lbl-${day}`}
              x={toX(idx)}
              y={height - 7}
              textAnchor="middle"
              className={`font-mono text-[10px] ${
                idx === selectedIdx ? "fill-foreground font-semibold" : "fill-muted-foreground"
              }`}
            >
              D{day}
            </text>
          );
        })}

        {/* 全高度触摸/点击选点热区 */}
        {days.map((day, idx) => {
          const cx = toX(idx);
          const x = Math.max(padLeft, cx - slotWidth / 2);
          const w = Math.min(width - padRight - x, slotWidth);
          return (
            <rect
              key={`hit-${day}`}
              x={x}
              y={padTop}
              width={Math.max(8, w)}
              height={plotH + padBottom}
              fill="transparent"
              className="cursor-pointer"
              onClick={() => onSelectDay(day)}
            >
              <title>查看第 {day} 天详情</title>
            </rect>
          );
        })}
      </svg>
    </div>
  );
}

/** 响应式堆叠面积图（仅对已验证互斥分类堆叠；单日时自动渲染堆叠柱条保证可读性） */
function InteractiveStackedAreaChart({
  days,
  series,
  hiddenIds,
  onToggleSeries,
  selectedDay,
  onSelectDay,
  unit,
  yAxisHint,
}: {
  days: number[];
  series: AreaSeriesDef[];
  hiddenIds: Set<string>;
  onToggleSeries: (id: string) => void;
  selectedDay: number;
  onSelectDay: (day: number) => void;
  unit: "unit" | "cny";
  yAxisHint: string;
}) {
  const width = 560;
  const height = 220;
  const padLeft = 52;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const visibleSeries = series.filter((s) => !hiddenIds.has(s.id));
  const count = days.length;

  // 计算逐层累计上下界
  const stackedLayers = useMemo(() => {
    const running = new Array<number>(count).fill(0);
    return visibleSeries.map((s) => {
      const lower = [...running];
      const upper = running.map((base, idx) => base + Math.max(0, s.values[idx] ?? 0));
      for (let i = 0; i < count; i += 1) running[i] = upper[i];
      return { def: s, lower, upper };
    });
  }, [count, visibleSeries]);

  const topTotals =
    stackedLayers.length > 0
      ? stackedLayers[stackedLayers.length - 1].upper
      : new Array<number>(count).fill(0);

  const { min, max, ticks } = computeAxisDomain(
    topTotals,
    false,
    unit === "unit" ? 10 : 100
  );
  const span = Math.max(1e-6, max - min);

  const toX = (idx: number) =>
    count <= 1 ? padLeft + plotW / 2 : padLeft + (idx / (count - 1)) * plotW;
  const toY = (val: number) => padTop + plotH - ((val - min) / span) * plotH;

  const tickIndices = pickTickIndices(count);
  const selectedIdx = Math.max(
    0,
    days.findIndex((d) => d === selectedDay)
  );
  const slotWidth = count <= 1 ? plotW : plotW / count;

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border bg-background p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="text-muted-foreground">{yAxisHint}（互斥分类堆叠，点击图例可筛选）</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {series.map((s) => {
            const off = hiddenIds.has(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onToggleSeries(s.id)}
                aria-pressed={!off}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 transition-opacity ${
                  off ? "border-border opacity-45 line-through" : "border-foreground/20 bg-muted/40 font-medium"
                }`}
              >
                <span
                  className="inline-block size-2 rounded-xs"
                  style={{ backgroundColor: s.stroke }}
                />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-52 w-full select-none overflow-hidden touch-manipulation"
        role="img"
        aria-label={yAxisHint}
      >
        {/* 网格与刻度 */}
        {ticks.map((t, i) => {
          const y = toY(t);
          return (
            <g key={`${i}-${t.toFixed(4)}`}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="currentColor"
                className="text-border"
                strokeWidth={1}
              />
              <text
                x={padLeft - 6}
                y={y + 3.5}
                textAnchor="end"
                className="fill-muted-foreground font-mono text-[10px]"
              >
                {formatAxisTick(t, unit)}
              </text>
            </g>
          );
        })}

        {/* 堆叠面积（当仅 1 个经营日时以居中堆叠宽柱呈现） */}
        {count === 1
          ? stackedLayers.map(({ def, lower, upper }) => {
              const yTop = toY(upper[0]);
              const yBot = toY(lower[0]);
              const barH = Math.max(0, yBot - yTop);
              return (
                <rect
                  key={def.id}
                  x={toX(0) - 24}
                  y={yTop}
                  width={48}
                  height={barH}
                  fill={def.fill}
                  stroke={def.stroke}
                  strokeWidth={1.5}
                  rx={3}
                />
              );
            })
          : stackedLayers.map(({ def, lower, upper }) => {
              const topEdge = upper
                .map((v, idx) => `${idx === 0 ? "M" : "L"}${toX(idx).toFixed(1)},${toY(v).toFixed(1)}`)
                .join(" ");
              const bottomEdge = [...lower]
                .map((v, idx) => ({ v, idx }))
                .reverse()
                .map(({ v, idx }) => `L${toX(idx).toFixed(1)},${toY(v).toFixed(1)}`)
                .join(" ");
              const areaPath = `${topEdge} ${bottomEdge} Z`;
              return (
                <g key={def.id}>
                  <path d={areaPath} fill={def.fill} />
                  <path
                    d={topEdge}
                    fill="none"
                    stroke={def.stroke}
                    strokeWidth={1.6}
                    strokeLinejoin="round"
                  />
                </g>
              );
            })}

        {/* 选中日期竖线与顶界节点 */}
        {count > 0 ? (
          <>
            <line
              x1={toX(selectedIdx)}
              y1={padTop}
              x2={toX(selectedIdx)}
              y2={padTop + plotH}
              stroke="currentColor"
              className="text-foreground/40"
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            {stackedLayers.map(({ def, upper }) => (
              <circle
                key={`dot-${def.id}`}
                cx={toX(selectedIdx)}
                cy={toY(upper[selectedIdx] ?? 0)}
                r={3.5}
                fill={def.stroke}
                stroke="var(--background)"
                strokeWidth={1.4}
              />
            ))}
          </>
        ) : null}

        {/* 横轴日期刻度 */}
        {days.map((day, idx) => {
          if (!tickIndices.has(idx)) return null;
          return (
            <text
              key={`lbl-${day}`}
              x={toX(idx)}
              y={height - 7}
              textAnchor="middle"
              className={`font-mono text-[10px] ${
                idx === selectedIdx ? "fill-foreground font-semibold" : "fill-muted-foreground"
              }`}
            >
              D{day}
            </text>
          );
        })}

        {/* 点击热区 */}
        {days.map((day, idx) => {
          const cx = toX(idx);
          const x = Math.max(padLeft, cx - slotWidth / 2);
          const w = Math.min(width - padRight - x, slotWidth);
          return (
            <rect
              key={`hit-${day}`}
              x={x}
              y={padTop}
              width={Math.max(8, w)}
              height={plotH + padBottom}
              fill="transparent"
              className="cursor-pointer"
              onClick={() => onSelectDay(day)}
            >
              <title>查看第 {day} 天详情</title>
            </rect>
          );
        })}
      </svg>
    </div>
  );
}

/** SKU 成本池横向柱状图（A3 模式一） */
function HorizontalSkuCostChart({
  round,
  selectedSku,
  onSelectSku,
}: {
  round: ClientRoundView;
  selectedSku: SkuId;
  onSelectSku: (sku: SkuId) => void;
}) {
  const rows = SKU_IDS.map((sku) => ({
    sku,
    costYuan: round.inventory.warehouseCostYuan[sku],
    onHand: round.inventory.onHand[sku],
    avgYuan: round.inventory.avgUnitCostYuan[sku],
    color:
      sku === "01"
        ? SERIES_COLORS.sku01
        : sku === "02"
          ? SERIES_COLORS.sku02
          : SERIES_COLORS.sku03,
  }));
  const maxVal = Math.max(...rows.map((r) => r.costYuan), 1);

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-background p-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>当前各 SKU 仓内成本池余额对比（单位：CNY，点击色号查看明细）</span>
        <span className="font-mono">实时账本 v{round.stateVersion}</span>
      </div>

      <div className="flex flex-col gap-3 py-1">
        {rows.map((r) => {
          const widthPct = Math.max(0, Math.min(100, (r.costYuan / maxVal) * 100));
          const active = r.sku === selectedSku;
          return (
            <button
              key={r.sku}
              type="button"
              onClick={() => onSelectSku(r.sku)}
              className={`flex flex-col gap-1.5 rounded-lg border p-2.5 text-left transition-colors ${
                active ? "border-foreground bg-muted/40" : "border-border hover:bg-muted/20"
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">
                  色号 {r.sku}
                  <span className="ml-2 font-normal text-muted-foreground">
                    （仓内 {r.onHand} 支）
                  </span>
                </span>
                <span className="font-semibold tabular-nums">{cny(r.costYuan)}</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: r.costYuan > 0 ? `${Math.max(widthPct, 2)}%` : "0%",
                    backgroundColor: r.color,
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function toggleInSet(prev: Set<string>, id: string, totalCount: number): Set<string> {
  const next = new Set(prev);
  if (next.has(id)) {
    next.delete(id);
  } else if (next.size < totalCount - 1) {
    // 至少保留 1 条可见系列，避免误点成空白图
    next.add(id);
  }
  return next;
}

/** ==================== 页面 A：仓内库存与精确成本池 · 图表分析视图 ==================== */
export function InventoryAnalyticsPanel({
  round,
  onBackToDetail,
}: {
  round: ClientRoundView;
  onBackToDetail: () => void;
}) {
  const [tab, setTab] = useState<"trend" | "structure" | "cost">("trend");
  const [costMode, setCostMode] = useState<"pool" | "unitAvg">("pool");
  const [range, setRange] = useState<RangePreset>("all");
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [selectedSku, setSelectedSku] = useState<SkuId>("01");
  const [hiddenTrend, setHiddenTrend] = useState<Set<string>>(() => new Set());
  const [hiddenStructure, setHiddenStructure] = useState<Set<string>>(() => new Set());
  const [hiddenAvg, setHiddenAvg] = useState<Set<string>>(() => new Set());

  const allSnapshots = round.cp03PreSnapshots;
  const visibleSnapshots = useMemo(
    () => sliceByRange(allSnapshots, range),
    [allSnapshots, range]
  );
  const days = useMemo(() => visibleSnapshots.map((s) => s.day), [visibleSnapshots]);
  const activeSnap = useMemo(() => {
    if (visibleSnapshots.length === 0) return null;
    if (selectedDay !== null) {
      const found = visibleSnapshots.find((s) => s.day === selectedDay);
      if (found) return found;
    }
    return visibleSnapshots[visibleSnapshots.length - 1];
  }, [selectedDay, visibleSnapshots]);

  const totalSellable = SKU_IDS.reduce((s, k) => s + round.inventory.sellable[k], 0);
  const totalOnHand = SKU_IDS.reduce((s, k) => s + round.inventory.onHand[k], 0);
  const totalInbound = SKU_IDS.reduce((s, k) => s + round.inventory.inbound[k], 0);

  const hasSkuSellableHistory = visibleSnapshots.some((s) => s.sellableBySku !== undefined);
  const hasSkuAvgCostHistory = visibleSnapshots.some((s) => s.avgUnitCostFenBySku !== undefined);

  // A1 数据系列
  const a1Series = useMemo<LineSeriesDef[]>(
    () => [
      {
        id: "01",
        label: "色号 01",
        color: SERIES_COLORS.sku01,
        values: visibleSnapshots.map((s) =>
          s.sellableBySku !== undefined ? s.sellableBySku["01"] : null
        ),
      },
      {
        id: "02",
        label: "色号 02",
        color: SERIES_COLORS.sku02,
        values: visibleSnapshots.map((s) =>
          s.sellableBySku !== undefined ? s.sellableBySku["02"] : null
        ),
      },
      {
        id: "03",
        label: "色号 03",
        color: SERIES_COLORS.sku03,
        values: visibleSnapshots.map((s) =>
          s.sellableBySku !== undefined ? s.sellableBySku["03"] : null
        ),
      },
    ],
    [visibleSnapshots]
  );

  // A2 数据系列（仅仓内互斥三分类，不含在途）
  const a2Series = useMemo<AreaSeriesDef[]>(
    () => [
      {
        id: "sellable",
        label: "可售库存",
        stroke: "#059669",
        fill: "rgba(5, 150, 105, 0.22)",
        values: visibleSnapshots.map((s) => s.sellableTotal),
      },
      {
        id: "reserved",
        label: "待发货锁定预留",
        stroke: "#d97706",
        fill: "rgba(217, 119, 6, 0.24)",
        values: visibleSnapshots.map(
          (s) => s.reservedTotal ?? s.pendingShipOrders
        ),
      },
      {
        id: "nonSellable",
        label: "不可售库存",
        stroke: "#dc2626",
        fill: "rgba(220, 38, 38, 0.20)",
        values: visibleSnapshots.map((s) => {
          if (s.nonSellableTotal !== undefined) return s.nonSellableTotal;
          return Math.max(0, s.onHandTotal - s.sellableTotal - s.pendingShipOrders);
        }),
      },
    ],
    [visibleSnapshots]
  );

  // A3-模式二 数据系列（无库存日为 null，不补 0）
  const a3AvgSeries = useMemo<LineSeriesDef[]>(
    () => [
      {
        id: "01",
        label: "色号 01",
        color: SERIES_COLORS.sku01,
        values: visibleSnapshots.map((s) => {
          const fen = s.avgUnitCostFenBySku?.["01"];
          return typeof fen === "number" ? Number((fen / 100).toFixed(2)) : null;
        }),
      },
      {
        id: "02",
        label: "色号 02",
        color: SERIES_COLORS.sku02,
        values: visibleSnapshots.map((s) => {
          const fen = s.avgUnitCostFenBySku?.["02"];
          return typeof fen === "number" ? Number((fen / 100).toFixed(2)) : null;
        }),
      },
      {
        id: "03",
        label: "色号 03",
        color: SERIES_COLORS.sku03,
        values: visibleSnapshots.map((s) => {
          const fen = s.avgUnitCostFenBySku?.["03"];
          return typeof fen === "number" ? Number((fen / 100).toFixed(2)) : null;
        }),
      },
    ],
    [visibleSnapshots]
  );

  const summaryItems =
    tab === "trend"
      ? [
          {
            label: "当前可售库存",
            value: `${totalSellable} 支`,
            sub: `01:${round.inventory.sellable["01"]} · 02:${round.inventory.sellable["02"]} · 03:${round.inventory.sellable["03"]}`,
          },
          {
            label: "当前仓内成本池合计",
            value: cny(round.finance.warehouseAssetYuan),
            sub: `采购在途 ${totalInbound} 支`,
          },
        ]
      : tab === "structure"
        ? [
            {
              label: "当前仓内总库存（含预留）",
              value: `${totalOnHand} 支`,
              sub: `可售 ${totalSellable} 支 · 预留 ${round.ordersSummary.pendingShip} 支`,
            },
            {
              label: "采购在途（不入仓内堆叠）",
              value: `${totalInbound} 支`,
              sub: `在途资产 ${cny(round.finance.inboundAssetYuan)}`,
            },
          ]
        : [
            {
              label: "仓内成本池总余额",
              value: cny(round.finance.warehouseAssetYuan),
              sub: `仓内共 ${totalOnHand} 支`,
            },
            {
              label: `色号 ${selectedSku} 当前参考均价`,
              value:
                round.inventory.avgUnitCostYuan[selectedSku] !== null
                  ? `${cny(round.inventory.avgUnitCostYuan[selectedSku])}/支`
                  : "无仓内库存",
              sub: `色号 ${selectedSku} 成本池 ${cny(round.inventory.warehouseCostYuan[selectedSku])}`,
            },
          ];

  return (
    <div className="flex flex-col gap-3.5">
      {/* 1–2 个与当前分析直接相关的核心数字 */}
      <SummaryMetricPair items={summaryItems} />

      {/* 三个一级分析入口切换 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="grid w-full grid-cols-3 gap-1.5 sm:w-auto sm:inline-flex">
          {(
            [
              { id: "trend", label: "库存趋势" },
              { id: "structure", label: "库存结构" },
              { id: "cost", label: "成本分析" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`h-8 rounded-lg border px-3 text-xs font-medium transition-colors ${
                tab === item.id
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs text-muted-foreground"
          onClick={onBackToDetail}
        >
          <ArrowLeftIcon className="mr-1 size-3.5" />
          返回数据明细
        </Button>
      </div>

      {/* 成本分析二级模式切换 */}
      {tab === "cost" ? (
        <div className="grid grid-cols-2 gap-1.5 rounded-xl border bg-muted/30 p-1">
          <button
            type="button"
            onClick={() => setCostMode("pool")}
            className={`h-8 rounded-lg px-2 text-xs font-medium transition-colors ${
              costMode === "pool"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            SKU 仓内成本池余额
          </button>
          <button
            type="button"
            onClick={() => setCostMode("unitAvg")}
            className={`h-8 rounded-lg px-2 text-xs font-medium transition-colors ${
              costMode === "unitAvg"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            每日单件移动加权均价
          </button>
        </div>
      ) : null}

      {/* 时序图统一日期区间控件 */}
      {!(tab === "cost" && costMode === "pool") ? (
        <RangeFilterBar
          totalDays={allSnapshots.length}
          currentDay={round.day}
          settled={round.settled}
          range={range}
          onChange={setRange}
        />
      ) : null}

      {/* 单张主图区域（一屏一图） */}
      {tab === "trend" ? (
        allSnapshots.length === 0 ? (
          <EmptyHistoryBox currentDay={round.day} />
        ) : !hasSkuSellableHistory ? (
          <MissingSnapshotFieldBox message="本轮历史存档生成于分色号快照字段启用前，系统不以 0 伪造各色号历史曲线；请切换到「库存结构」查看全店汇总历史，或在新轮次推进后查看分色号趋势。" />
        ) : (
          <InteractiveLineChart
            days={days}
            series={a1Series}
            hiddenIds={hiddenTrend}
            onToggleSeries={(id) => setHiddenTrend((prev) => toggleInSet(prev, id, a1Series.length))}
            selectedDay={activeSnap?.day ?? 1}
            onSelectDay={setSelectedDay}
            unit="unit"
            yAxisHint="每日日终可售库存（单位：支）"
          />
        )
      ) : null}

      {tab === "structure" ? (
        allSnapshots.length === 0 ? (
          <EmptyHistoryBox currentDay={round.day} />
        ) : (
          <InteractiveStackedAreaChart
            days={days}
            series={a2Series}
            hiddenIds={hiddenStructure}
            onToggleSeries={(id) =>
              setHiddenStructure((prev) => toggleInSet(prev, id, a2Series.length))
            }
            selectedDay={activeSnap?.day ?? 1}
            onSelectDay={setSelectedDay}
            unit="unit"
            yAxisHint="每日仓内库存互斥结构（单位：支）"
          />
        )
      ) : null}

      {tab === "cost" && costMode === "pool" ? (
        <HorizontalSkuCostChart
          round={round}
          selectedSku={selectedSku}
          onSelectSku={setSelectedSku}
        />
      ) : null}

      {tab === "cost" && costMode === "unitAvg" ? (
        allSnapshots.length === 0 ? (
          <EmptyHistoryBox currentDay={round.day} />
        ) : !hasSkuAvgCostHistory ? (
          <MissingSnapshotFieldBox message="本轮历史存档未包含分色号每日单件参考均价记录，系统严格区分缺失值与 0，不生成虚构曲线。您可在上方切换查看当前「SKU 仓内成本池余额」。" />
        ) : (
          <InteractiveLineChart
            days={days}
            series={a3AvgSeries}
            hiddenIds={hiddenAvg}
            onToggleSeries={(id) =>
              setHiddenAvg((prev) => toggleInSet(prev, id, a3AvgSeries.length))
            }
            selectedDay={activeSnap?.day ?? 1}
            onSelectDay={setSelectedDay}
            unit="cny"
            yAxisHint="每日单件移动加权平均成本（单位：CNY / 支）"
          />
        )
      ) : null}

      {/* 点击数据点后的当日/当项详情 */}
      {tab === "cost" && costMode === "pool" ? (
        <section className="rounded-xl border bg-muted/30 p-3 text-xs leading-5">
          <div className="flex items-center justify-between">
            <span className="font-semibold">色号 {selectedSku} 成本池核对详情</span>
            <Badge variant="outline">只读分析</Badge>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <DetailStat
              label="仓内总数量（含预留）"
              value={`${round.inventory.onHand[selectedSku]} 支`}
            />
            <DetailStat
              label="可售 / 预留"
              value={`${round.inventory.sellable[selectedSku]} / ${round.inventory.reserved[selectedSku]} 支`}
            />
            <DetailStat
              label="仓内成本池余额"
              value={cny(round.inventory.warehouseCostYuan[selectedSku])}
            />
            <DetailStat
              label="当前单件参考均价"
              value={
                round.inventory.avgUnitCostYuan[selectedSku] !== null
                  ? `${cny(round.inventory.avgUnitCostYuan[selectedSku])}/支`
                  : "无仓内库存"
              }
            />
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            口径说明：入库按批次含到仓成本注入对应 SKU 成本池；FIFO 发货按 ROUND_HALF_UP 锁定出库成本。
          </p>
        </section>
      ) : activeSnap ? (
        <section className="rounded-xl border bg-muted/30 p-3 text-xs leading-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold">
              第 {activeSnap.day} 天（D{activeSnap.day} · {activeSnap.checkpoint}）日终快照详情
            </span>
            <span className="text-[11px] text-muted-foreground">点击图表任意经营日可切换核对</span>
          </div>

          {tab === "trend" ? (
            <>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {SKU_IDS.map((sku) => (
                  <DetailStat
                    key={sku}
                    label={`色号 ${sku} 可售`}
                    value={
                      activeSnap.sellableBySku !== undefined
                        ? `${activeSnap.sellableBySku[sku]} 支`
                        : "未记录"
                    }
                  />
                ))}
                <DetailStat label="当日可售合计" value={`${activeSnap.sellableTotal} 支`} />
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                口径说明：可售库存 = 仓内总数量 − 待发货锁定预留 − 不可售库存；当日采购在途共 {activeSnap.inboundTotal} 支（5 日交期到仓前不可售）。
              </p>
            </>
          ) : null}

          {tab === "structure" ? (
            <>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <DetailStat label="可售库存" value={`${activeSnap.sellableTotal} 支`} />
                <DetailStat
                  label="待发货锁定预留"
                  value={`${activeSnap.reservedTotal ?? activeSnap.pendingShipOrders} 支`}
                />
                <DetailStat
                  label="不可售库存"
                  value={`${
                    activeSnap.nonSellableTotal ??
                    Math.max(
                      0,
                      activeSnap.onHandTotal -
                        activeSnap.sellableTotal -
                        activeSnap.pendingShipOrders
                    )
                  } 支`}
                />
                <DetailStat
                  label="仓内总库存（三项合计）"
                  value={`${activeSnap.onHandTotal} 支`}
                />
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                互斥口径说明：上图仅堆叠仓内互斥分类。当日另有采购在途 <span className="font-medium text-foreground">{activeSnap.inboundTotal} 支</span> 尚未入库，不混入仓内数量。
              </p>
            </>
          ) : null}

          {tab === "cost" && costMode === "unitAvg" ? (
            <>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {SKU_IDS.map((sku) => {
                  const fen = activeSnap.avgUnitCostFenBySku?.[sku];
                  const poolFen = activeSnap.warehouseCostPoolFenBySku?.[sku];
                  return (
                    <DetailStat
                      key={sku}
                      label={`色号 ${sku} 单件均价`}
                      value={
                        fen === undefined
                          ? "未记录"
                          : fen === null
                            ? "无仓内库存"
                            : `${cny(fen / 100)}/支`
                      }
                      sub={poolFen !== undefined ? `成本池 ${cny(poolFen / 100)}` : undefined}
                    />
                  );
                })}
                <DetailStat
                  label="仓内总资产"
                  value={cny(activeSnap.warehouseAssetFen / 100)}
                />
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                口径说明：成本池余额与单件均价并非同一指标；发货会使成本池余额减少，但仅新批次按不同阶梯价入库才会改变单位移动加权成本。仓内为 0 支时均价为空缺（不计为 ¥0.00）。
              </p>
            </>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

/** ==================== 页面 B：权责发生制损益与资产负债核对表 · 图表分析视图 ==================== */
export function FinanceAnalyticsPanel({
  round,
  onBackToDetail,
}: {
  round: ClientRoundView;
  onBackToDetail: () => void;
}) {
  const [tab, setTab] = useState<"cash" | "assets" | "pnl">("cash");
  const [range, setRange] = useState<RangePreset>("all");
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [hiddenCash, setHiddenCash] = useState<Set<string>>(() => new Set());
  const [hiddenAssets, setHiddenAssets] = useState<Set<string>>(() => new Set());
  const [hiddenPnl, setHiddenPnl] = useState<Set<string>>(() => new Set());

  const allSnapshots = round.cp03PreSnapshots;
  const visibleSnapshots = useMemo(
    () => sliceByRange(allSnapshots, range),
    [allSnapshots, range]
  );
  const days = useMemo(() => visibleSnapshots.map((s) => s.day), [visibleSnapshots]);
  const activeSnap = useMemo(() => {
    if (visibleSnapshots.length === 0) return null;
    if (selectedDay !== null) {
      const found = visibleSnapshots.find((s) => s.day === selectedDay);
      if (found) return found;
    }
    return visibleSnapshots[visibleSnapshots.length - 1];
  }, [selectedDay, visibleSnapshots]);

  const f = round.finance;
  const currentOperatingAssetsYuan =
    f.inboundAssetYuan +
    f.warehouseAssetYuan +
    f.shippedUndeliveredAssetYuan +
    f.receivableYuan;

  // B1 资金趋势：现金余额 + 当前可用资金
  const b1Series = useMemo<LineSeriesDef[]>(
    () => [
      {
        id: "cash",
        label: "现金余额",
        color: SERIES_COLORS.primary,
        values: visibleSnapshots.map((s) => Number((s.cashFen / 100).toFixed(2))),
      },
      {
        id: "available",
        label: "当前可用资金",
        color: SERIES_COLORS.secondary,
        values: visibleSnapshots.map((s) => Number((s.availableCashFen / 100).toFixed(2))),
      },
    ],
    [visibleSnapshots]
  );

  // B2 资产结构：四项严格互斥的非现金经营资产堆叠
  const b2Series = useMemo<AreaSeriesDef[]>(
    () => [
      {
        id: "inbound",
        label: "采购在途资产",
        stroke: "#2563eb",
        fill: "rgba(37, 99, 235, 0.20)",
        values: visibleSnapshots.map((s) => Number((s.inboundAssetFen / 100).toFixed(2))),
      },
      {
        id: "warehouse",
        label: "仓内商品资产",
        stroke: "#059669",
        fill: "rgba(5, 150, 105, 0.22)",
        values: visibleSnapshots.map((s) => Number((s.warehouseAssetFen / 100).toFixed(2))),
      },
      {
        id: "shipped",
        label: "已发货未交付资产",
        stroke: "#d97706",
        fill: "rgba(217, 119, 6, 0.22)",
        values: visibleSnapshots.map((s) =>
          Number((s.shippedUndeliveredAssetFen / 100).toFixed(2))
        ),
      },
      {
        id: "receivable",
        label: "平台待结算权益",
        stroke: "#7c3aed",
        fill: "rgba(124, 58, 237, 0.20)",
        values: visibleSnapshots.map((s) => Number((s.receivableFen / 100).toFixed(2))),
      },
    ],
    [visibleSnapshots]
  );

  // B3 经营成果：累计承接 GMV、累计确认收入、累计经营利润（含负值）
  const b3Series = useMemo<LineSeriesDef[]>(
    () => [
      {
        id: "gmv",
        label: "累计承接 GMV（参考）",
        color: SERIES_COLORS.tertiary,
        dashed: true,
        values: visibleSnapshots.map((s) => Number((s.cumulativeGmvFen / 100).toFixed(2))),
      },
      {
        id: "revenue",
        label: "累计确认收入",
        color: SERIES_COLORS.primary,
        values: visibleSnapshots.map((s) => Number((s.revenueFen / 100).toFixed(2))),
      },
      {
        id: "profit",
        label: "累计经营利润",
        color: SERIES_COLORS.secondary,
        values: visibleSnapshots.map((s) => Number((s.profitFen / 100).toFixed(2))),
      },
    ],
    [visibleSnapshots]
  );

  const summaryItems =
    tab === "cash"
      ? [
          {
            label: "当前可用资金",
            value: cny(f.availableCashYuan),
            sub: `履约资金预留 ${cny(f.fulfillReserveYuan)}`,
          },
          {
            label: "现金余额（含预留）",
            value: cny(f.cashYuan),
            sub: `累计已回款 ${cny(f.collectedYuan)}`,
          },
        ]
      : tab === "assets"
        ? [
            {
              label: "四项非现金经营资产合计",
              value: cny(currentOperatingAssetsYuan),
              sub: "在途 + 仓内 + 已发未交 + 待结算",
            },
            {
              label: "总资产 / 净资产",
              value: cny(f.netAssetsYuan),
              sub: `含现金 ${cny(f.cashYuan)} 及保证金 ${cny(f.depositYuan)}`,
            },
          ]
        : [
            {
              label: "累计经营利润",
              value: cny(f.profitYuan),
              sub: `销售毛利 ${cny(f.grossMarginYuan)}`,
            },
            {
              label: "已确认营业收入",
              value: cny(f.revenueYuan),
              sub: `累计承接 GMV（参考）${cny(f.cumulativeGmvYuan)}`,
            },
          ];

  return (
    <div className="flex flex-col gap-3.5">
      {/* 1–2 个与当前分析直接相关的核心数字 */}
      <SummaryMetricPair items={summaryItems} />

      {/* 三个一级分析入口切换 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="grid w-full grid-cols-3 gap-1.5 sm:w-auto sm:inline-flex">
          {(
            [
              { id: "cash", label: "资金趋势" },
              { id: "assets", label: "资产结构" },
              { id: "pnl", label: "经营成果" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`h-8 rounded-lg border px-3 text-xs font-medium transition-colors ${
                tab === item.id
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs text-muted-foreground"
          onClick={onBackToDetail}
        >
          <ArrowLeftIcon className="mr-1 size-3.5" />
          返回数据明细
        </Button>
      </div>

      {/* 日期区间控件 */}
      <RangeFilterBar
        totalDays={allSnapshots.length}
        currentDay={round.day}
        settled={round.settled}
        range={range}
        onChange={setRange}
      />

      {/* 单张主图区域 */}
      {allSnapshots.length === 0 ? (
        <EmptyHistoryBox currentDay={round.day} />
      ) : tab === "cash" ? (
        <InteractiveLineChart
          days={days}
          series={b1Series}
          hiddenIds={hiddenCash}
          onToggleSeries={(id) =>
            setHiddenCash((prev) => toggleInSet(prev, id, b1Series.length))
          }
          selectedDay={activeSnap?.day ?? 1}
          onSelectDay={setSelectedDay}
          unit="cny"
          yAxisHint="每日现金余额与可用资金（单位：CNY）"
        />
      ) : tab === "assets" ? (
        <InteractiveStackedAreaChart
          days={days}
          series={b2Series}
          hiddenIds={hiddenAssets}
          onToggleSeries={(id) =>
            setHiddenAssets((prev) => toggleInSet(prev, id, b2Series.length))
          }
          selectedDay={activeSnap?.day ?? 1}
          onSelectDay={setSelectedDay}
          unit="cny"
          yAxisHint="每日非现金经营资产构成（单位：CNY）"
        />
      ) : (
        <InteractiveLineChart
          days={days}
          series={b3Series}
          hiddenIds={hiddenPnl}
          onToggleSeries={(id) =>
            setHiddenPnl((prev) => toggleInSet(prev, id, b3Series.length))
          }
          selectedDay={activeSnap?.day ?? 1}
          onSelectDay={setSelectedDay}
          unit="cny"
          yAxisHint="累计承接 GMV、确认收入与经营利润（单位：CNY）"
        />
      )}

      {/* 点击数据点后的当日详情 */}
      {activeSnap ? (
        <section className="rounded-xl border bg-muted/30 p-3 text-xs leading-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold">
              第 {activeSnap.day} 天（D{activeSnap.day} · {activeSnap.checkpoint}）日终财务快照详情
            </span>
            <span className="text-[11px] text-muted-foreground">点击图表任意经营日可切换核对</span>
          </div>

          {tab === "cash" ? (
            <>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <DetailStat label="现金余额（含预留）" value={cny(activeSnap.cashFen / 100)} />
                <DetailStat label="当前可用资金" value={cny(activeSnap.availableCashFen / 100)} />
                <DetailStat
                  label="减：履约资金预留"
                  value={cny(activeSnap.fulfillReserveFen / 100)}
                  sub={`待发货 ${activeSnap.pendingShipOrders} 单 × ¥3.00`}
                />
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                口径说明：当前可用资金 = 现金余额 − 履约资金预留；履约预留是自由现金支出的锁定限制项，不作为另一笔现金资产重复累计。
              </p>
            </>
          ) : null}

          {tab === "assets" ? (
            <>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                <DetailStat label="采购在途资产" value={cny(activeSnap.inboundAssetFen / 100)} />
                <DetailStat label="仓内商品资产" value={cny(activeSnap.warehouseAssetFen / 100)} />
                <DetailStat
                  label="已发货未交付资产"
                  value={cny(activeSnap.shippedUndeliveredAssetFen / 100)}
                />
                <DetailStat label="平台待结算权益" value={cny(activeSnap.receivableFen / 100)} />
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                互斥守恒核对：以上四项非现金经营资产小计{" "}
                <span className="font-medium text-foreground">
                  {cny(
                    (activeSnap.inboundAssetFen +
                      activeSnap.warehouseAssetFen +
                      activeSnap.shippedUndeliveredAssetFen +
                      activeSnap.receivableFen) /
                      100
                  )}
                </span>
                ，加上当日现金余额 {cny(activeSnap.cashFen / 100)} 与受限保证金{" "}
                {cny(activeSnap.depositFen / 100)}，严格等于总资产/净资产{" "}
                <span className="font-medium text-foreground">
                  {cny(activeSnap.totalAssetsFen / 100)}
                </span>
                （现金、可用资金与预留未混入堆叠）。
              </p>
            </>
          ) : null}

          {tab === "pnl" ? (
            <>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                <DetailStat
                  label="累计承接 GMV（参考）"
                  value={cny(activeSnap.cumulativeGmvFen / 100)}
                  sub={`累计承接 ${activeSnap.acceptedOrders} 单`}
                />
                <DetailStat
                  label="累计确认营业收入"
                  value={cny(activeSnap.revenueFen / 100)}
                  sub={`有效交付 ${activeSnap.deliveredOrders} 单`}
                />
                <DetailStat
                  label="累计经营利润"
                  value={cny(activeSnap.profitFen / 100)}
                  sub={`COGS ${cny(activeSnap.cogsFen / 100)}`}
                />
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                口径说明：承接 GMV 不等于营业收入；仅完成有效交付才确认收入并结转 COGS，扣除准备费{" "}
                {cny(activeSnap.prepFeeFen / 100)}、推广 {cny(activeSnap.marketingSpendFen / 100)}
                、平台费 {cny(activeSnap.platformFeeFen / 100)}、佣金{" "}
                {cny(activeSnap.commissionFen / 100)} 及发货费{" "}
                {cny(activeSnap.fulfillmentFen / 100)} 后为累计经营利润。
              </p>
            </>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}

function DetailStat({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-lg border bg-background px-2.5 py-2">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-semibold tabular-nums text-foreground">{value}</p>
      {sub ? <p className="mt-0.5 text-[10px] text-muted-foreground">{sub}</p> : null}
    </div>
  );
}
