# 渡海 CROSSVEIL｜App 全栈开发执行记录

- **创建日期**：2026-12-05
- **执行基线**：
  1. `internal/specs/CROSSVEIL_MVP_经营计算说明_DELIVERY-V1.0.md`
  2. `internal/specs/CROSSVEIL_MVP_统一产品规范_DELIVERY-V1.0.md`
- **实施范围与边界**：
  - **负责范围**：Web App 全栈（Next.js 16 / React 19 前端四页与工作台、确定性经营与事件引擎、`BASE-001` 独立回放与 18 项比较指标、PostgreSQL 权威持久化存档与幂等回执 API、Docker Standalone 构建兼容）。
  - **暂缓/协作边界**：AI 模型接入由队友负责开发；本次不修改 `agent/` 目录，不安装 Python 依赖；在 App 侧预留标准化的只读可见快照投影与 `OP01–OP08` 草案对接契约，供队友无缝联调。
  - **持久化方案**：PostgreSQL（通过 `DATABASE_URL` 连接，兼容 CloudBase 云托管 Docker 容器环境；提供自动建表幂等初始化及开发测试回归支持）。

---

## 一、执行阶段与进度看板

| 阶段 | 工作包内容 | 状态 | 关键产出文件 | 验证标准 |
|---|---|---|---|---|
| **Step 1** | 核对工程配置并输出本开发执行文档 | ✅ 已完成 | `CROSSVEIL_APP_开发执行记录.md` | 明确范围、架构、接口契约与验收指标 |
| **Step 2** | 安装 App 本地依赖并查阅 Next.js 16 文档 | 🔄 进行中 | `package.json`, `package-lock.json` | 仅安装 Node/App 依赖（含 `pg`）；核对 `node_modules/next/dist/docs/` 规范 |
| **Step 3** | 实现确定性经营/事件引擎与 `BASE-001` 回放 | ⏳ 待开始 | `lib/test-params.ts`, `lib/sim.ts`, `lib/baseline.ts`, `lib/projection.ts` | FIN 样例、路线 A/B/C/D、`BASE-001`、D18 六检查点误差 `0.00` |
| **Step 4** | 实现 PostgreSQL 权威存档、乐观锁与幂等回执 API | ⏳ 待开始 | `lib/db.ts`, `lib/round-store.ts`, `app/api/rounds/**` | 支持访客会话隔离、单未结束轮次、历史只读、`operationId` 幂等与 `UNKNOWN` 对账 |
| **Step 5** | 重构 P01–P04 四页 UI、工作台与 AI 对接契约 | ⏳ 待开始 | `components/**`, `app/**` | 覆盖准备三步确认、逐日/快进推进、D03/EVT-01 事件组合应对、18 项对比与趋势 |
| **Step 6** | 全量回归测试、类型/Lint/Build 验证与记录归档 | ⏳ 待开始 | `scripts/smoke-sim.ts`, `CROSSVEIL_APP_开发执行记录.md` | 回归测试全绿、`tsc` 零报错、`eslint` 通过、`next build` Standalone 构建成功 |

---

## 二、核心模块架构与规范对齐清单

### 1. 经营与财务计算引擎（对齐《经营计算说明》）
- **精度规则**：内部统一以 **人民币整数分（integer cents）** 记账；十进制 `ROUND_HALF_UP` 四舍五入；逐 SKU 维护精确仓内成本池 `V`（分）与数量 `Q`，出库单件成本 `roundHalfUp(V / Q)`，最后 1 件出库直接吸收剩余成本池 `V`，消除二进制浮点误差。
- **初始化（D00 → D01）**：
  - `D00`（`PREPARING`）不产生账本分录、不扣款、不计经营天数。
  - 正式开始（`START`）原子初始化：初始投入 `12,000.00` 元，准备费用 `1,500.00` 元计入经营损益，保证金 `500.00` 元记为受限资产，初始现金与可用资金均为 `10,000.00` 元，初始净资产 `10,500.00` 元。
- **采购与入库（OP01 / OP02）**：
  - 首购 `MOQ = 300`，补货 `MOQ = 100`，单次上限 `1,200`，允许混批及单色为 `0`。
  - 阶梯单价（`100–599: 5.50`、`600–899: 5.00`、`900–1200: 4.50`）加 `1.00` 元/件直接到仓资本化成本，即 `P = Q × (tier(Q) + 1)`；共同成本按数量最大余数法（平手按 SKU ID 升序）分摊入各 SKU 在途批次，`d + 5` 到仓转入仓内成本池。
- **营销、整数需求与六组轮询接单（CP02 / CP03）**：
  - `D02` 首次营销在 `D08 CP01` 触发；`M01` 零付费，`M02`（达人 2.5 元/潜需 + 交付归属订单 10% 佣金）与 `M03`（广告 3.5 元/潜需）二选一，初次预算 `100–1200` 元，日上限 `50` 元。
  - 当日计划投入 `plan = min(50, max(0, B - S))`；可用资金充足且未暂停时实付 `A = plan`（不部分支付、不跨日结转），生成增量潜需 `floor(A / rate)`。
  - 全 SKU 推广按权重最大余数法分配，平手按固定 `SKU ID`（`01 < 02 < 03`）升序，不跨日轮换。
  - `D18–D20` 产生外部需求 `E = [40, 0, 0]`（归入自然组并保留外部标记）。
  - 接单默认**不限**（`orderCap = null`），用户可通过 `OP07` 设为非负整数或恢复不限（事件期间仅允许设或调低）。
  - 固定六组顺序：`[01自然+外部, 01付费, 02自然+外部, 02付费, 03自然+外部, 03付费]`，每日起点 `1 + ((d - 1) mod 6)` 逐单轮询；按 `销售资格不符 → 库存不足 → 当日限单耗尽 → 可用资金不足履约预留(3元)` 记录单一未满足主因。
- **履约、取消测试支持与结算**：
  - 承接锁库存预留 `+1`、履约资金预留 `+3.00` 元、计入累计 GMV 与净 GMV（`15.46` 元/单）。
  - 支持独立测试场景的发货前取消（主 `TEST-V1` 默认关闭自动取消；启用时对满 2 个完整自然日且明确确认的待发货订单在 FIFO 前释放预留并扣减净 GMV）。
  - 每日 FIFO 发货上限 `30` 单，发货扣现金 `3.00` 元、释放履约预留 `3.00` 元、计发货费用 `3.00` 元、锁定出库成本转入已发货未交付资产。
  - `shipDay + 3` 有效交付：确认营业收入 `15.46` 元、结转 COGS、计平台费 `2.32` 元（15%）及 `M02` 归属订单达人佣金 `1.55` 元（10%），净额挂待结算应收（无达人 `13.14` 元，有达人 `11.59` 元）。
  - `deliverDay + 8` 实际到账：待结算转现金，不再重复计损益；`D30` 之后预计事项保留展示但不执行。

### 2. 时间检查点、任务与事件状态机（对齐《统一产品规范》）
- **六检查点游标**：`CP01_PRE` → `CP01_POST` → `CP02_PRE` → `CP02_POST` → `CP03_PRE` → `CP03_POST`；`CP03_PRE` 保存不可变**原日末快照**，`CP03_POST` 保存当日事件应对后的最新有效状态。
- **推进模式**：支持**推进一天**与**推进到下一公开交互节点**（`D01` → `D08` → `D13` → `D23` → `D30`），途中遇隐藏主线事件（`D18 CP02` 的 `D03 / EV-M01`）或动态重大事件（`D1–D29 CP03` 的 `EVT-01 / EV-D01`）立即中断快进，交由用户决策后主动继续。
- **12 任务模板与 6 状态**：`PRE01–03`（顺序确认后方可正式开始）、`D01`、`SYS01`、`D02`、`OBS01`（D13，越过跳过）、`D03`（D18 CP02）、`EVT-01`（按风险周期实例生成，积压清零后允许新周期再次触发）、`OBS02`（D23，越过跳过）、`SYS02`、`REV01`。
- **事件组合应对**：支持在 `D03` / `EVT-01` 下提交合法组合操作（如 `OP02 补货 + OP07 限单`，或 `OP05 暂停推广 + OP07 限单`，或独占 `OP08 保持现状`），整体原子校验执行，遵守互斥约束。
- **五类风险（`RISK-01` 至 `RISK-05`）**：库存风险、资金风险、积压风险（含预计清理天数 `ceil(B/C)`）、营销风险、期末占用风险，同周期合并去重并保留历史。

### 3. `BASE-001` 公平参考路线与 18 项比较指标
- 结算后基于同一冻结配置与同一结束边界（支持正常 `D30` 结束及任意日期/`CP`/`PRE|POST` 早停对齐）独立运行 `BASE-001` 策略，不读取用户私有决策。
- 完整输出 `CMP-01` 至 `CMP-18` 共 18 项指标、3 项补充指标（经营利润率、交付完成比例、模拟增量需求成本）、用户与基准差值（金额/单数用原单位，比率用百分点 `pp`）及逐日资金/利润趋势图。

### 4. PostgreSQL 权威持久化与 API 设计（SAVE-FINAL）
- **核心数据表**：
  - `cv_rounds`：保存 `round_id`、`visitor_id`（HttpOnly Cookie 绑定，防止仅凭公开 `round_id` 越权操作）、生命周期状态（`PREPARING | ACTIVE | COMPLETED | TERMINATED`）、配置/规则版本指纹、`state_version`（乐观锁修订号）、权威引擎状态 JSONB、基准回放结果 JSONB。
  - `cv_operation_receipts`：保存 `(round_id, operation_id)` 唯一约束、`command_type`、`payload_hash`、`expected_state_version`、`result_state_version`、`receipt_status`（`COMMITTED | REJECTED`）、响应快照，实现同 ID 同参幂等返回原回执、同 ID 异参拒绝、网络异常 `UNKNOWN` 先按 `operationId` 对账恢复。
  - `cv_cp_snapshots`：append-only 保存各日 `CP03_PRE` 原日末快照及关键节点快照，不覆盖历史。
- **REST API 路由**：
  - `GET /api/rounds/current`：读取当前访客未结束轮次与历史轮次摘要列表（经过可见性脱敏投影，下发客户端不含未来隐藏事件脚本）。
  - `POST /api/rounds`：创建 `PREPARING` 准备态轮次（若已有未结束轮次则拒绝静默覆盖并返回现有轮次）。
  - `GET /api/rounds/[roundId]`：读取指定轮次详情（含只读历史轮次）。
  - `POST /api/rounds/[roundId]/commands`：统一权威命令提交入口（支持 `CONFIRM_PRE`、`START_ROUND`、`SUBMIT_OPS`、`CONFIRM_OBSERVE`、`ADVANCE_DAY`、`ADVANCE_NEXT_NODE`、`END_EARLY`、`RETRY_BASELINE`、`SKIP_REV01`），全部走事务 + `stateVersion` CAS + `operationId` 幂等回执。
  - `GET /api/rounds/[roundId]/receipts/[operationId]`：客户端结果未知（超时/断网）时的权威回执核查接口。
  - `GET /api/rounds/[roundId]/ai-snapshot`：为 AI 队友预留的可信可见状态快照与允许操作投影接口（剔除隐藏市场事件脚本、未来结束日细节与私有基准答案）。

---

## 三、执行日志

- **2026-12-05 15:38**：完成代码库与两份 `DELIVERY-V1.0` 规范全量比对，确认持久化采用 PostgreSQL（CloudBase 云托管 Docker）、AI 暂缓交由队友对接，创建本执行记录文档，准备安装 App 本地依赖并查阅 Next.js 16 官方文档。
