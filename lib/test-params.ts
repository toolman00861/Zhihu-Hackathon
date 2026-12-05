/**
 * 渡海 CROSSVEIL · TEST-V1 研发与模拟测试配置
 * 依据：《CROSSVEIL_MVP_经营计算说明_DELIVERY-V1.0.md》《CROSSVEIL_MVP_统一产品规范_DELIVERY-V1.0.md》
 * 声明：仅用于研发与合成案例模拟推演，非正式商业报价、真实卖家历史或收益预测。
 */

export const TEST_DATA_LABEL = "TEST-V1 测试数据";
export const CONFIG_VERSION = "TEST-V1_DELIVERY-1.0";
export const ENGINE_VERSION = "DELIVERY-V1.0";
export const CASE_ID = "Demo001";

export const SKU_IDS = ["01", "02", "03"] as const;
export type SkuId = (typeof SKU_IDS)[number];

export type EvidenceType = "FACT" | "QUOTE" | "OBS" | "SIM" | "TEST";

export type EvidenceRecord = {
  id: string;
  paramName: string;
  valueLabel: string;
  evidenceType: EvidenceType;
  publisher: string;
  sourceRef: string;
  recordedDate: string;
  applicableTo: string;
  approvalStatus: string;
  usageLimit: string;
};

export const CHANNELS = {
  M01: {
    id: "M01" as const,
    name: "自然流量",
    rateFen: 0,
    rateYuan: 0,
    commissionNum: 0,
    commissionDen: 100,
    commissionRate: 0,
  },
  M02: {
    id: "M02" as const,
    name: "达人联盟",
    rateFen: 250,
    rateYuan: 2.5,
    commissionNum: 10,
    commissionDen: 100,
    commissionRate: 0.1,
  },
  M03: {
    id: "M03" as const,
    name: "付费广告",
    rateFen: 350,
    rateYuan: 3.5,
    commissionNum: 0,
    commissionDen: 100,
    commissionRate: 0,
  },
} as const;

export type ChannelId = keyof typeof CHANNELS;

export type SimConfig = {
  configId: string;
  configVersion: string;
  engineVersion: string;
  caseId: string;
  nature: string;
  caseName: string;
  horizonDays: number;
  openingFundsFen: number;
  prepFeeFen: number;
  depositFen: number;
  openingCashFen: number;
  fxNum: number; // 0.1957 = 1957 / 10000
  fxDen: number;
  fxCnyPerThb: number;
  priceThb: number;
  firstMoq: number;
  reorderMoq: number;
  orderMax: number;
  inboundDirectCostFenPerUnit: number; // 1.00 CNY/unit direct to warehouse
  leadDays: number;
  fulfillFen: number;
  shipPerDay: number;
  deliverDays: number;
  payoutDays: number;
  platformRateNum: number; // 15% = 15 / 100
  platformRateDen: number;
  platformRate: number;
  naturalPerSku: number;
  skuWeights: Record<SkuId, number>;
  dailyAdCapFen: number;
  budgetMinFen: number;
  budgetMaxFen: number;
  defaultOrderCap: number | null; // 默认不限（null）
  autoCancelEnabled: boolean; // 主测试关闭
  cancelWaitFullDays: number; // 独立取消测试等待完整2个自然日（acceptDay + 3 可执行）
  d02Day: number;
  obs01Day: number;
  d03Day: number;
  obs02Day: number;
  externalDemandDays: readonly number[];
  externalDemandPerDay: Record<SkuId, number>;
  shades: readonly { id: SkuId; name: string; subtitle: string }[];
};

export const TEST_CONFIG: SimConfig = {
  configId: "TEST_V1",
  configVersion: CONFIG_VERSION,
  engineVersion: ENGINE_VERSION,
  caseId: CASE_ID,
  nature: TEST_DATA_LABEL,
  caseName: "哑光丝绒唇釉 · 泰国 TikTok Shop 试销",
  horizonDays: 30,
  openingFundsFen: 1_200_000, // 12,000.00 CNY
  prepFeeFen: 150_000, // 1,500.00 CNY 记经营损益
  depositFen: 50_000, // 500.00 CNY 受限资产
  openingCashFen: 1_000_000, // 10,000.00 CNY
  fxNum: 1957,
  fxDen: 10000,
  fxCnyPerThb: 0.1957,
  priceThb: 79,
  firstMoq: 300,
  reorderMoq: 100,
  orderMax: 1_200,
  inboundDirectCostFenPerUnit: 100, // +1.00 CNY/支 直接到仓资本化成本
  leadDays: 5,
  fulfillFen: 300, // 3.00 CNY/单
  shipPerDay: 30,
  deliverDays: 3,
  payoutDays: 8,
  platformRateNum: 15,
  platformRateDen: 100,
  platformRate: 0.15,
  naturalPerSku: 4,
  skuWeights: { "01": 1, "02": 1, "03": 1 },
  dailyAdCapFen: 5_000, // 50.00 CNY/日
  budgetMinFen: 10_000, // 100.00 CNY
  budgetMaxFen: 120_000, // 1,200.00 CNY
  defaultOrderCap: null,
  autoCancelEnabled: false,
  cancelWaitFullDays: 2,
  d02Day: 8,
  obs01Day: 13,
  d03Day: 18,
  obs02Day: 23,
  externalDemandDays: [18, 19, 20],
  externalDemandPerDay: { "01": 40, "02": 0, "03": 0 },
  shades: [
    { id: "01", name: "色号 01 · 暖杏雾棕", subtitle: "日常通勤哑光色（示例色号）" },
    { id: "02", name: "色号 02 · 玫瑰豆沙", subtitle: "自然显白哑光色（示例色号）" },
    { id: "03", name: "色号 03 · 浆果红棕", subtitle: "浓颜气场哑光色（示例色号）" },
  ],
};

/** 兼容旧引用结构（以元为单位的展示常量） */
export const TEST_PARAMS = {
  nature: TEST_CONFIG.nature,
  caseName: TEST_CONFIG.caseName,
  horizonDays: TEST_CONFIG.horizonDays,
  openingFundsCny: 12_000,
  prepFeeCny: 1_500,
  depositCny: 500,
  openingCashCny: 10_000,
  fxCnyPerThb: TEST_CONFIG.fxCnyPerThb,
  priceThb: TEST_CONFIG.priceThb,
  firstMoq: TEST_CONFIG.firstMoq,
  reorderMoq: TEST_CONFIG.reorderMoq,
  orderMax: TEST_CONFIG.orderMax,
  inboundDirectCostCny: 1,
  leadDays: TEST_CONFIG.leadDays,
  fulfillCny: 3,
  shipPerDay: TEST_CONFIG.shipPerDay,
  deliverDays: TEST_CONFIG.deliverDays,
  payoutDays: TEST_CONFIG.payoutDays,
  platformRate: TEST_CONFIG.platformRate,
  naturalPerSku: TEST_CONFIG.naturalPerSku,
  dailyAdCap: 50,
  budgetMin: 100,
  budgetMax: 1_200,
  shades: TEST_CONFIG.shades,
};

export function emptyQty(): Record<SkuId, number> {
  return { "01": 0, "02": 0, "03": 0 };
}

/** 裸商品阶梯单价（分/件），不含 100 分/件的直接到仓成本 */
export function tierBareCostFen(total: number): number | null {
  if (!Number.isInteger(total)) return null;
  if (total >= 900 && total <= 1_200) return 450;
  if (total >= 600 && total <= 899) return 500;
  if (total >= 100 && total <= 599) return 550;
  return null;
}

/** 含直接到仓资本化成本的阶梯单价（分/件）：tier(Q) + 1.00 元 */
export function tierLandedCostFen(total: number, config: SimConfig = TEST_CONFIG): number | null {
  const bare = tierBareCostFen(total);
  if (bare === null) return null;
  return bare + config.inboundDirectCostFenPerUnit;
}

/** 含直接到仓资本化成本的阶梯单价（元/件） */
export function tierUnitCost(total: number): number | null {
  const fen = tierLandedCostFen(total);
  return fen === null ? null : fen / 100;
}

/** 公开可见证据卡记录（绝不包含隐藏市场事件日期/幅度或 BASE 私有答案） */
export const PUBLIC_EVIDENCE_CARDS: EvidenceRecord[] = [
  {
    id: "EVD-CASE-01",
    paramName: "案例范围与商品设定",
    valueLabel: "1 SPU（3 色号唇釉）· 30 模拟自然日 · 每单 1 件",
    evidenceType: "SIM",
    publisher: "渡海 CROSSVEIL 研发组（ARCHIVE-V1.0）",
    sourceRef: "Demo001 合成跨境创业案例定义",
    recordedDate: "2026-12-03",
    applicableTo: "中国大陆跨境创业者 → 泰国 TikTok Shop 试销推演",
    approvalStatus: "STAGE_APPROVED (DELIVERY-V1.0)",
    usageLimit: "原创合成模拟案例，非真实店铺历史或合规准入承诺",
  },
  {
    id: "EVD-CAP-01",
    paramName: "初始资金、准备费用与受限保证金",
    valueLabel: "初始投入 ¥12,000（准备费 ¥1,500 计损益 / 保证金 ¥500 受限资产 / 初始可用现金 ¥10,000）",
    evidenceType: "TEST",
    publisher: "ARCHIVE-V1.0 参数工作簿 TEST_V1",
    sourceRef: "TEST_V1 初始化资本与费用科目",
    recordedDate: "2026-12-03",
    applicableTo: "Demo001 正式开始（D01）一次性原子初始化",
    approvalStatus: "PARTIALLY_APPROVED (FIN/BIZ-FINAL)",
    usageLimit: "测试参数，不代表真实开店法定资质、税费或平台实际保证金标准",
  },
  {
    id: "EVD-PUR-01",
    paramName: "采购阶梯裸价、直接到仓成本与交期",
    valueLabel: "首购 MOQ 300 / 补货 MOQ 100 / 上限 1200；裸价 ¥5.50 / ¥5.00 / ¥4.50 + 到仓 ¥1.00/件；100% 预付；5 日到仓",
    evidenceType: "TEST",
    publisher: "ARCHIVE-V1.0 参数工作簿 TEST_V1",
    sourceRef: "TEST_V1 供应链与头程资本化测试口径",
    recordedDate: "2026-12-03",
    applicableTo: "OP01 首购与 OP02 补货整单匹配",
    approvalStatus: "PARTIALLY_APPROVED (FIN/BIZ-FINAL)",
    usageLimit: "正式供应商报价与头程物流合同待 RFQ 核实，当前仅用于模拟核算",
  },
  {
    id: "EVD-FEE-01",
    paramName: "售价、参考汇率、平台费率与履约回款周期",
    valueLabel: "79 THB/件（参考汇率 0.1957 → ¥15.46/单）；综合平台费 15%（¥2.32）；达人归属单额外佣金 10%（¥1.55）；发货费 ¥3/单（日上限 30 单）；3 日交付 + 8 日回款",
    evidenceType: "TEST",
    publisher: "ARCHIVE-V1.0 TEST_V1 & 用户提供汇率参考",
    sourceRef: "TEST_V1 收入、费用与结算测试口径（不叠加 V4 候选四项费率）",
    recordedDate: "2026-12-03",
    applicableTo: "订单承接预留、FIFO 发货、交付确认与回款入账",
    approvalStatus: "PARTIALLY_APPROVED (汇率来源未核，正式税费待批)",
    usageLimit: "简化权责发生制与现金流测试规则，不代表真实跨境增值税/所得税申报口径",
  },
  {
    id: "EVD-MKT-01",
    paramName: "自然需求与营销渠道参数",
    valueLabel: "自然需求每色 4 单/日（共 12 单）；M01 零付费；M02 达人 ¥2.5/潜需、M03 广告 ¥3.5/潜需（初次预算 ¥100–¥1200，日计划上限 ¥50）",
    evidenceType: "TEST",
    publisher: "ARCHIVE-V1.0 参数工作簿 TEST_V1",
    sourceRef: "TEST_V1 市场需求生成与推广预算约束",
    recordedDate: "2026-12-03",
    applicableTo: "D08 首次营销选择及后续推广调整",
    approvalStatus: "PARTIALLY_APPROVED (BIZ-FINAL)",
    usageLimit: "潜需系数为确定性模拟参数，非真实广告 CPA 或 GMV Max 投放承诺",
  },
];
