export function cny(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "N/A";
  const sign = value < 0 ? "-" : "";
  return `${sign}¥${Math.abs(value).toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function thb(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "N/A";
  const sign = value < 0 ? "-" : "";
  return `${sign}฿${Math.abs(value).toLocaleString("zh-CN", {
    maximumFractionDigits: 0,
  })}`;
}

export function num(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "N/A";
  return value.toLocaleString("zh-CN", { maximumFractionDigits: 0 });
}

/** 输入 0..1 比率格式化为两位小数百分比 */
export function pctRatio(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "N/A";
  return `${(value * 100).toFixed(2)}%`;
}

/** 输入 0..100 百分数格式化为两位小数百分比 */
export function pct100(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "N/A";
  return `${value.toFixed(2)}%`;
}
