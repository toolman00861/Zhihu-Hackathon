import {
  buildBaselineComparison,
  extractCmpMetrics,
  runBaselineReplay,
} from "../lib/baseline";
import {
  createNewPreparingRound,
  executeRoundCommand,
  generateVisitorId,
  getAiSnapshotForRound,
  lookupOperationReceipt,
  StoreError,
} from "../lib/round-store";
import {
  activeEvent,
  advanceDay,
  advanceToNextPublicNode,
  availableCash,
  collectedQty,
  confirmPrepareStep,
  createInitial,
  createPreparingState,
  deliveredQty,
  fenToYuan,
  largestRemainderAllocate,
  netAssetsFen,
  pendingDemandCount,
  previewPurchase,
  profitCny,
  roundHalfUpDiv,
  sellable,
  shippedInTransitQty,
  startRoundFromPreparing,
  submitOps,
  unitGrossFen,
  unitPlatformFeeFen,
  verifyConservation,
  type DraftOp,
  type SimState,
} from "../lib/sim";
import { SKU_IDS, TEST_CONFIG, type ChannelId } from "../lib/test-params";

function assert(cond: boolean, message: string) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${message}`);
}

function assertEq<T>(actual: T, expected: T, label: string) {
  if (actual !== expected) {
    throw new Error(`${label}: expected ${String(expected)}, got ${String(actual)}`);
  }
}

// 1. 准备态门禁与采购阶梯断点核验（《经营计算说明》第 2 节）
{
  let prep = createPreparingState();
  assert(!startRoundFromPreparing(prep).ok, "未完成 PRE01-03 不得开始");
  assert(!confirmPrepareStep(prep, "PRE02").ok, "未完成 PRE01 不得跳确认 PRE02");
  prep = confirmPrepareStep(prep, "PRE01").state;
  prep = confirmPrepareStep(prep, "PRE02").state;
  prep = confirmPrepareStep(prep, "PRE03").state;
  const d01 = startRoundFromPreparing(prep).state;
  assertEq(d01.cashFen, 1_000_000, "D01 初始化现金 10000.00");
  assertEq(netAssetsFen(d01), 1_050_000, "D01 初始净资产 10500.00 (12000 - 1500)");
  assert(verifyConservation(d01).ok, "D01 初始化守恒");

  const tierCases: [number, number, number][] = [
    [300, 1950, 8050],
    [599, 3893.5, 6106.5],
    [600, 3600, 6400],
    [899, 5394, 4606],
    [900, 4950, 5050],
    [1200, 6600, 3400],
  ];
  for (const [q, expectedCost, expectedRemain] of tierCases) {
    const p = previewPurchase(d01, { "01": q, "02": 0, "03": 0 });
    assert(p.ok, `采购量 ${q} 应合法`);
    assertEq(p.spendCny, expectedCost, `Q=${q} 采购总成本`);
    assertEq(Number((10000 - p.spendCny).toFixed(2)), expectedRemain, `Q=${q} 初购后可用`);
  }
}

// 2. 最大余数法分配核验（《经营计算说明》第 4 节）
{
  const eqW = { "01": 1, "02": 1, "03": 1 } as const;
  assertEq(JSON.stringify(largestRemainderAllocate(20, SKU_IDS, eqW)), JSON.stringify({ "01": 7, "02": 7, "03": 6 }), "T=20 等权");
  assertEq(JSON.stringify(largestRemainderAllocate(14, SKU_IDS, eqW)), JSON.stringify({ "01": 5, "02": 5, "03": 4 }), "T=14 等权");
  assertEq(JSON.stringify(largestRemainderAllocate(2, SKU_IDS, eqW)), JSON.stringify({ "01": 1, "02": 1, "03": 0 }), "T=2 等权");
  assertEq(
    JSON.stringify(largestRemainderAllocate(12, SKU_IDS, { "01": 5, "02": 3, "03": 2 })),
    JSON.stringify({ "01": 6, "02": 4, "03": 2 }),
    "T=12 权重 5:3:2"
  );
}

// 3. 移动平均成本池逐笔锁定与末件尾差吸收核验（《经营计算说明》第 5 节）
{
  // 2 件共 12 元 -> 先发 1 件锁 6.00 -> 另入 2 件共 13 元（仓内 3 件 19.00 元）-> 逐次出库 6.33, 6.34, 6.33
  let pool = 1200;
  let qty = 2;
  const c1 = qty <= 1 ? pool : roundHalfUpDiv(pool, qty);
  pool -= c1;
  qty -= 1;
  assertEq(c1, 600, "首件锁定成本 6.00");
  pool += 1300;
  qty += 2;
  assertEq(pool, 1900, "入库后成本池 19.00");
  const out: number[] = [];
  while (qty > 0) {
    const c = qty <= 1 ? pool : roundHalfUpDiv(pool, qty);
    pool -= c;
    qty -= 1;
    out.push(c);
  }
  assertEq(JSON.stringify(out), JSON.stringify([633, 634, 633]), "后续三件出库 6.33/6.34/6.33");
  assertEq(pool, 0, "末件吸收尾差后成本池归零");
}

// 4. FIN 历史标准样例独立分录验证（《经营计算说明》第 6 节）
{
  const fin = createInitial();
  const gross = unitGrossFen(); // 1546
  const plat = unitPlatformFeeFen(gross); // 232
  const netRec = gross - plat; // 1314
  assertEq(gross, 1546, "单笔毛收入 15.46");
  assertEq(plat, 232, "单笔平台费 2.32");
  assertEq(netRec, 1314, "无达人净待结算 13.14");

  // 采购 600 * 6 = 3600 并入库
  const s = submitOps(fin, [{ op: "OP01", qty: { "01": 600, "02": 0, "03": 0 } }]).state;
  s.purchases[0].status = "已到货";
  s.inbound["01"] = 0;
  s.onHand["01"] = 600;
  s.warehouseCostPoolFen["01"] = 360_000;

  // 承接 100
  s.generatedDemandTotal = 100;
  s.processedDemandTotal = 100;
  for (let i = 0; i < 100; i += 1) {
    s.reserved["01"] += 1;
    s.fulfillReserveFen += 300;
    s.cumulativeGmvFen += gross;
    s.netGmvFen += gross;
    s.orders.push({
      id: `fin-o-${i + 1}`,
      n: i + 1,
      day: 6,
      sku: "01",
      source: "natural",
      sourceChannel: "M01",
      isExternal: false,
      grossFen: gross,
      lockedFulfillFen: 300,
      status: "待发货",
    });
  }
  // 取消 10
  for (let i = 0; i < 10; i += 1) {
    const o = s.orders[i];
    o.status = "发货前取消";
    s.reserved["01"] -= 1;
    s.fulfillReserveFen -= 300;
    s.netGmvFen -= gross;
  }
  // 发货 60
  for (let i = 10; i < 70; i += 1) {
    const o = s.orders[i];
    const cogs = s.onHand["01"] <= 1 ? s.warehouseCostPoolFen["01"] : roundHalfUpDiv(s.warehouseCostPoolFen["01"], s.onHand["01"]);
    s.warehouseCostPoolFen["01"] -= cogs;
    s.onHand["01"] -= 1;
    s.reserved["01"] -= 1;
    s.cashFen -= 300;
    s.fulfillReserveFen -= 300;
    s.fulfillmentFen += 300;
    o.cogsFen = cogs;
    o.status = "已发货";
  }
  // 有效交付 40
  for (let i = 10; i < 50; i += 1) {
    const o = s.orders[i];
    o.status = "已交付";
    o.platformFeeFen = plat;
    o.commissionFen = 0;
    o.receivableFen = netRec;
    s.revenueFen += gross;
    s.platformFeeFen += plat;
    s.cogsFen += o.cogsFen ?? 0;
    s.receivableFen += netRec;
  }
  // 实际到账 25
  for (let i = 10; i < 35; i += 1) {
    const o = s.orders[i];
    o.status = "已回款";
    s.cashFen += netRec;
    s.collectedFen += netRec;
    s.receivableFen -= netRec;
  }

  assertEq(fenToYuan(s.cashFen), 6548.5, "FIN 期末现金");
  assertEq(fenToYuan(s.fulfillReserveFen), 90, "FIN 履约预留");
  assertEq(availableCash(s), 6458.5, "FIN 可用资金");
  assertEq(s.onHand["01"], 540, "FIN 仓内 540");
  assertEq(sellable(s, "01"), 510, "FIN 可售 510");
  assertEq(s.reserved["01"], 30, "FIN 预留 30");
  assertEq(shippedInTransitQty(s), 20, "FIN 未交付 20");
  assertEq(deliveredQty(s), 40, "FIN 有效交付 40");
  assertEq(fenToYuan(s.cumulativeGmvFen), 1546, "FIN 累计 GMV");
  assertEq(fenToYuan(s.netGmvFen), 1391.4, "FIN 净 GMV");
  assertEq(fenToYuan(s.revenueFen), 618.4, "FIN 收入");
  assertEq(fenToYuan(s.cogsFen), 240, "FIN COGS");
  assertEq(fenToYuan(s.platformFeeFen), 92.8, "FIN 平台费");
  assertEq(fenToYuan(s.fulfillmentFen), 180, "FIN 发货费");
  assertEq(profitCny(s), -1394.4, "FIN 利润");
  assertEq(fenToYuan(s.receivableFen), 197.1, "FIN 待结算");
  assertEq(fenToYuan(s.warehouseCostPoolFen["01"]), 3240, "FIN 仓内成本");
  assertEq(fenToYuan(netAssetsFen(s)), 10605.6, "FIN 净资产");
  const cons = verifyConservation(s);
  assert(cons.ok, `FIN 守恒检查失败: ${cons.errors.join("; ")}`);
}

// 5. 四条策略测试路线 A / B / C / D 全程 30 日回归验证（《经营计算说明》第 8 节）
function runStrategyRoute(params: {
  channel: ChannelId;
  budgetYuan: number;
  d03Ops: DraftOp[];
}): SimState {
  let state = createInitial();
  const p1 = submitOps(state, [{ op: "OP01", qty: { "01": 200, "02": 200, "03": 200 } }]);
  assert(p1.ok, p1.message);
  state = p1.state;

  let guard = 0;
  while (!state.settled && guard < 120) {
    guard += 1;
    if (state.tasks.D02 === "PENDING") {
      const m = submitOps(state, [
        { op: "OP03", channel: params.channel, budgetYuan: params.budgetYuan, focus: [...SKU_IDS] },
      ]);
      assert(m.ok, m.message);
      state = m.state;
    }
    const ev = activeEvent(state);
    if (ev) {
      if (ev.eventCode === "EV-M01") {
        const res = submitOps(state, params.d03Ops, { eventInstanceId: ev.instanceId });
        assert(res.ok, res.message);
        state = res.state;
      } else if (ev.eventCode === "EV-D01") {
        const res = submitOps(state, [{ op: "OP08" }], { eventInstanceId: ev.instanceId });
        assert(res.ok, res.message);
        state = res.state;
      }
    }
    const step = advanceDay(state);
    assert(step.ok, step.message);
    state = step.state;
    const cons = verifyConservation(state);
    assert(cons.ok, `Day ${state.day} 守恒失败: ${cons.errors.join("; ")}`);
  }
  assert(state.settled && state.day === 30, "应在 D30 正常结算");
  return state;
}

const routeCases: {
  name: string;
  channel: ChannelId;
  budgetYuan: number;
  d03Ops: DraftOp[];
  expected: {
    accepted: number;
    delivered: number;
    gmv: number;
    availCash: number;
    profit: number;
    netAssets: number;
    maxBacklog: number;
  };
}[] = [
  {
    name: "A 自然",
    channel: "M01",
    budgetYuan: 0,
    d03Ops: [{ op: "OP08" }],
    expected: { accepted: 400, delivered: 376, gmv: 6184.0, availCash: 7880.56, profit: -15.36, netAssets: 11984.64, maxBacklog: 66 },
  },
  {
    name: "B 达人",
    channel: "M02",
    budgetYuan: 600,
    d03Ops: [{ op: "OP08" }],
    expected: { accepted: 556, delivered: 532, gmv: 8595.76, availCash: 8836.76, profit: -341.52, netAssets: 11658.48, maxBacklog: 84 },
  },
  {
    name: "C 广告",
    channel: "M03",
    budgetYuan: 600,
    d03Ops: [{ op: "OP08" }],
    expected: { accepted: 508, delivered: 484, gmv: 7853.68, availCash: 8796.16, profit: -168.24, netAssets: 11831.76, maxBacklog: 72 },
  },
  {
    name: "D 广告+补200 SKU01及限单30",
    channel: "M03",
    budgetYuan: 600,
    d03Ops: [
      { op: "OP02", qty: { "01": 200, "02": 0, "03": 0 } },
      { op: "OP07", cap: 30 },
    ],
    expected: { accepted: 494, delivered: 458, gmv: 7637.24, availCash: 7538.16, profit: -320.08, netAssets: 11679.92, maxBacklog: 0 },
  },
];

for (const rc of routeCases) {
  const s = runStrategyRoute(rc);
  const cmp = extractCmpMetrics(s);
  assertEq(cmp.cmp09AcceptedOrders, rc.expected.accepted, `${rc.name} 承接单数`);
  assertEq(cmp.cmp10DeliveredOrders, rc.expected.delivered, `${rc.name} 有效交付`);
  assertEq(cmp.cmp07CumulativeGmvYuan, rc.expected.gmv, `${rc.name} 累计 GMV`);
  assertEq(cmp.cmp04AvailableCashYuan, rc.expected.availCash, `${rc.name} 期末可用资金`);
  assertEq(cmp.cmp01ProfitYuan, rc.expected.profit, `${rc.name} 经营利润`);
  assertEq(cmp.cmp03NetAssetsYuan, rc.expected.netAssets, `${rc.name} 净资产`);
  assertEq(cmp.cmp15MaxEodBacklog, rc.expected.maxBacklog, `${rc.name} 最大日末积压`);
}

// 6. BASE-001 全量指标核验与 D18 六检查点位置对齐（《经营计算说明》第 8 节）
{
  const baseReplay = runBaselineReplay(TEST_CONFIG, 30, "CP03_POST", true);
  assert(baseReplay.ok && Boolean(baseReplay.state), baseReplay.error ?? "BASE-001 应成功回放");
  const bs = baseReplay.state!;
  const bc = extractCmpMetrics(bs);

  assertEq(bc.cmp09AcceptedOrders, 474, "BASE-001 承接 474");
  assertEq(bc.cmp10DeliveredOrders, 438, "BASE-001 交付 438");
  assertEq(bc.cmp07CumulativeGmvYuan, 7328.04, "BASE-001 GMV 7328.04");
  assertEq(bc.cmp04AvailableCashYuan, 8749.36, "BASE-001 可用资金 8749.36");
  assertEq(bc.cmp01ProfitYuan, -280.68, "BASE-001 利润 -280.68");
  assertEq(bc.cmp03NetAssetsYuan, 11719.32, "BASE-001 净资产 11719.32");
  assertEq(bc.cmp15MaxEodBacklog, 12, "BASE-001 最大积压 12");
  assertEq(bs.generatedDemandTotal, 600, "BASE-001 总潜需 600");
  assertEq(bc.cmp11UnmetDemand, 126, "BASE-001 未满足 126");
  assertEq(bs.unmetByReason.stockout, 60, "BASE-001 缺货 60");
  assertEq(bs.unmetByReason.orderCap, 66, "BASE-001 限单 66");
  assertEq(bc.cmp13PurchaseConversionPct, 73, "BASE-001 采购转化率 73%");
  assertEq(bc.cmp12AcceptanceRatePct, 79, "BASE-001 承接率 79%");
  assertEq(SKU_IDS.reduce((acc, k) => acc + sellable(bs, k), 0), 126, "BASE-001 期末可售 126");
  assertEq(shippedInTransitQty(bs), 36, "BASE-001 已发货未交付 36");
  assertEq(collectedQty(bs), 324, "BASE-001 已回款 324");
  assertEq(bc.cmp06PendingSettlementYuan, 1497.96, "BASE-001 待结算 1497.96");
  assertEq(bc.cmp17EvD01Count, 0, "BASE-001 标准路线未触发 EV-D01");
  assert(verifyConservation(bs).ok, "BASE-001 守恒");

  // D18 六检查点位置对齐核验
  const d18Cases: {
    cursor: "CP01_PRE" | "CP01_POST" | "CP02_PRE" | "CP02_POST" | "CP03_PRE" | "CP03_POST";
    accepted: number;
    pending: number;
    profit: number;
    avail: number;
  }[] = [
    { cursor: "CP01_PRE", accepted: 264, pending: 0, profit: -1064.4, avail: 5623.36 },
    { cursor: "CP01_POST", accepted: 264, pending: 0, profit: -1064.4, avail: 5623.36 },
    { cursor: "CP02_PRE", accepted: 264, pending: 52, profit: -1064.4, avail: 5623.36 },
    { cursor: "CP02_POST", accepted: 264, pending: 52, profit: -1064.4, avail: 5623.36 },
    { cursor: "CP03_PRE", accepted: 294, pending: 0, profit: -1154.4, avail: 5533.36 },
    { cursor: "CP03_POST", accepted: 294, pending: 0, profit: -1154.4, avail: 5533.36 },
  ];

  for (const dc of d18Cases) {
    const r = runBaselineReplay(TEST_CONFIG, 18, dc.cursor, false);
    assert(r.ok && Boolean(r.state), `D18 ${dc.cursor} 应成功对齐`);
    const ds = r.state!;
    assertEq(ds.orders.length, dc.accepted, `D18 ${dc.cursor} 承接`);
    assertEq(pendingDemandCount(ds), dc.pending, `D18 ${dc.cursor} 待处理潜需`);
    assertEq(profitCny(ds), dc.profit, `D18 ${dc.cursor} 利润`);
    assertEq(availableCash(ds), dc.avail, `D18 ${dc.cursor} 可用资金`);
    assert(verifyConservation(ds).ok, `D18 ${dc.cursor} 守恒`);
  }

  // 验证用户与 BASE-001 比较报告输出完整 18 项 CMP 指标
  const routeDState = runStrategyRoute(routeCases[3]);
  const fullCmp = buildBaselineComparison(routeDState);
  assert(fullCmp.available, "比较报告应可用");
  assertEq(fullCmp.metrics.length, 18, "应输出完整 18 项 CMP 指标");
  assertEq(fullCmp.supplementary.length, 3, "应输出 3 项补充指标");
}

// 7. 快进节点停靠与隐藏/动态事件中断核验
{
  let s = createInitial();
  s = submitOps(s, [{ op: "OP01", qty: { "01": 200, "02": 200, "03": 200 } }]).state;
  const toD8 = advanceToNextPublicNode(s);
  assert(toD8.ok && toD8.state.day === 8 && toD8.state.tasks.D02 === "PENDING", "快进应停在 D08 D02");
  s = submitOps(toD8.state, [{ op: "OP03", channel: "M01", budgetYuan: 0, focus: [...SKU_IDS] }]).state;
  const toD13 = advanceToNextPublicNode(s);
  assert(toD13.ok && toD13.state.day === 13 && toD13.state.tasks.OBS01 === "PENDING", "快进应停在 D13 OBS01");
  // 不确认 OBS01 直接快进，越过 D13 后 OBS01 应变为 SKIPPED，且在 D18 被隐藏主线事件 D03 中断！
  const toD18Interrupt = advanceToNextPublicNode(toD13.state);
  assert(
    toD18Interrupt.ok &&
      toD18Interrupt.code === "INTERRUPTED_BY_EVENT" &&
      toD18Interrupt.state.day === 18 &&
      toD18Interrupt.state.tasks.D03 === "PENDING" &&
      toD18Interrupt.state.tasks.OBS01 === "SKIPPED",
    "快进应在 D18 被隐藏事件 D03 中断，且未确认的 OBS01 自动记为 SKIPPED"
  );
}

// 8. 权威仓储事务语义核验：单未结束轮次保护、operationId 幂等回执、异参拦截、stateVersion 乐观锁、访客隔离与 AI 快照防剧透
async function verifyStoreAndContracts() {
  const visitorA = generateVisitorId();
  const visitorB = generateVisitorId();

  const r1 = await createNewPreparingRound(visitorA);
  assert(r1.created && r1.round.lifecycle === "PREPARING" && r1.round.day === 0, "创建 D00 准备态轮次");
  const r1Dup = await createNewPreparingRound(visitorA);
  assert(!r1Dup.created && r1Dup.round.roundId === r1.round.roundId, "已有未结束轮次不得静默覆盖");

  const roundId = r1.round.roundId;

  // 跨访客越权拦截
  let forbiddenCaught = false;
  try {
    await executeRoundCommand({
      roundId,
      visitorId: visitorB,
      operationId: "op_illegal_visitor",
      expectedStateVersion: 1,
      command: { type: "CONFIRM_PRE", stepId: "PRE01" },
    });
  } catch (err) {
    if (err instanceof StoreError && err.httpStatus === 403) forbiddenCaught = true;
  }
  assert(forbiddenCaught, "不得仅凭公开 roundId 跨访客操作");

  // 正常提交 + 同 operationId 幂等重放
  const c1 = await executeRoundCommand({
    roundId,
    visitorId: visitorA,
    operationId: "op_pre01_valid",
    expectedStateVersion: 1,
    command: { type: "CONFIRM_PRE", stepId: "PRE01" },
  });
  assert(c1.ok && c1.round?.stateVersion === 2 && !c1.idempotentReplay, "PRE01 首次提交版本升至 2");

  const c1Replay = await executeRoundCommand({
    roundId,
    visitorId: visitorA,
    operationId: "op_pre01_valid",
    expectedStateVersion: 1,
    command: { type: "CONFIRM_PRE", stepId: "PRE01" },
  });
  assert(c1Replay.ok && c1Replay.idempotentReplay && c1Replay.round?.stateVersion === 2, "同 ID 同参返回原回执不重复执行");

  // 同 operationId 不同参数拒绝
  let mismatchCaught = false;
  try {
    await executeRoundCommand({
      roundId,
      visitorId: visitorA,
      operationId: "op_pre01_valid",
      expectedStateVersion: 2,
      command: { type: "CONFIRM_PRE", stepId: "PRE02" },
    });
  } catch (err) {
    if (err instanceof StoreError && err.code === "OPERATION_ID_PAYLOAD_MISMATCH") mismatchCaught = true;
  }
  assert(mismatchCaught, "同 operationId 不同内容必须拒绝");

  // 过期 stateVersion 乐观锁拦截
  const stale = await executeRoundCommand({
    roundId,
    visitorId: visitorA,
    operationId: "op_stale_version",
    expectedStateVersion: 1,
    command: { type: "CONFIRM_PRE", stepId: "PRE02" },
  });
  assert(!stale.ok && stale.code === "STATE_VERSION_CONFLICT", "旧 stateVersion 应返回冲突并刷新视图");

  // UNKNOWN_OUTCOME 回执对账查询
  const receiptHit = await lookupOperationReceipt({
    roundId,
    visitorId: visitorA,
    operationId: "op_pre01_valid",
  });
  assert(receiptHit.found && receiptHit.receiptStatus === "COMMITTED", "已提交回执可核验");

  const receiptMiss = await lookupOperationReceipt({
    roundId,
    visitorId: visitorA,
    operationId: "op_never_sent_123",
  });
  assert(!receiptMiss.found, "未执行操作应明确返回 found=false");

  // 完成准备并检查 AI 可见快照绝不包含隐藏市场事件字段
  await executeRoundCommand({
    roundId,
    visitorId: visitorA,
    operationId: "op_pre02_ok",
    expectedStateVersion: 2,
    command: { type: "CONFIRM_PRE", stepId: "PRE02" },
  });
  await executeRoundCommand({
    roundId,
    visitorId: visitorA,
    operationId: "op_pre03_ok",
    expectedStateVersion: 3,
    command: { type: "CONFIRM_PRE", stepId: "PRE03" },
  });
  await executeRoundCommand({
    roundId,
    visitorId: visitorA,
    operationId: "op_start_ok",
    expectedStateVersion: 4,
    command: { type: "START_ROUND" },
  });

  const aiSnap = await getAiSnapshotForRound({
    roundId,
    visitorId: visitorA,
    internalTokenHeader: null,
  });
  const snapJson = JSON.stringify(aiSnap);
  assert(!snapJson.includes("externalDemandDays"), "AI 快照不得包含 externalDemandDays");
  assert(!snapJson.includes("externalDemandPerDay"), "AI 快照不得包含 externalDemandPerDay");
  assert(!snapJson.includes("d03Day"), "AI 快照不得包含隐藏 d03Day");
  assert(aiSnap.settlementComparison === null, "未结算前 AI 快照不得包含基准结果");
}

void verifyStoreAndContracts()
  .then(() => {
    console.log(
      "ALL DELIVERY-V1.0 ENGINE, STORE, IDEMPOTENCY & AI-CONTRACT TESTS PASSED (0.00 discrepancy)"
    );
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
