# 渡海 CROSSVEIL｜App 全栈开发执行记录

- **创建日期**：2026-12-05
- **当前状态**：✅ **App 全栈开发与回归验证已完成（可随时部署 CloudBase 云托管）**
- **权威执行基线**：
  1. `internal/specs/CROSSVEIL_MVP_经营计算说明_DELIVERY-V1.0.md`
  2. `internal/specs/CROSSVEIL_MVP_统一产品规范_DELIVERY-V1.0.md`
- **实施范围与协作边界**：
  - **已完成范围**：Web App 全栈（Next.js 16.4.6 / React 19.3 前端四页与工作台、十进制整数分确定性经营与事件引擎、`BASE-001` 同引擎独立回放与 18 项比较指标、PostgreSQL 权威持久化存档与幂等回执 API、Docker Standalone 生产构建验证）。
  - **队友协作边界**：`agent/` 目录保持零改动，未安装 Python 依赖；已在 App 服务端提供脱敏可见快照接口 `/api/rounds/[roundId]/ai-snapshot`（同时输出新版契约与兼容现有 `agent/schemas.py` 的 `legacyAgentSimState` 结构）以及统一的 `/api/rounds/[roundId]/commands` 草案确认执行接口。

---

## 一、执行阶段与进度看板

| 阶段 | 工作包内容 | 状态 | 关键产出文件 | 实际验证结果 |
|---|---|---|---|---|
| **Step 1** | 核对工程配置并输出本开发执行文档 | ✅ 已完成 | `CROSSVEIL_APP_开发执行记录.md` | 明确范围、架构、接口契约与验收指标 |
| **Step 2** | 安装 App 本地依赖并查阅 Next.js 16 文档 | ✅ 已完成 | `package.json`, `package-lock.json` | 仅安装 App 依赖（新增 `pg`、`@types/pg`、`tsx`）；对齐 `cacheComponents: true` 与异步 `params` |
| **Step 3** | 实现确定性经营/事件引擎与 `BASE-001` 回放 | ✅ 已完成 | `lib/test-params.ts`, `lib/sim.ts`, `lib/baseline.ts`, `lib/projection.ts` | FIN 样例、路线 A/B/C/D、`BASE-001` 18 项指标、D18 六检查点误差均为 `0.00` |
| **Step 4** | 实现 PostgreSQL 权威存档、乐观锁与幂等回执 API | ✅ 已完成 | `lib/db.ts`, `lib/round-store.ts`, `lib/api-auth.ts`, `app/api/**`, `.env.example` | 支持访客 HttpOnly Cookie 隔离、单未结束轮次唯一约束、`operationId` 幂等与 `UNKNOWN_OUTCOME` 对账 |
| **Step 5** | 重构 P01–P04 四页 UI、工作台与 AI 对接契约 | ✅ 已完成 | `lib/format.ts`, `lib/client-preview.ts`, `components/**`, `app/review/page.tsx` | 覆盖准备三步确认、逐日/快进推进、D03/EVT-01 事件组合应对、18 项指标对比与 SVG 趋势图 |
| **Step 6** | 全量回归测试、类型/Lint/Build 验证与记录归档 | ✅ 已完成 | `scripts/smoke-sim.ts`, `.next/standalone/*` | `npm run test:sim` 全绿、`tsc --noEmit` 零错、`npm run lint` 零警告、`npm run build` 成功 |

---

## 二、核心代码落地映射表

| 模块/层级 | 文件路径 | 实现要点 |
|---|---|---|
| **测试配置与公开证据卡** | `lib/test-params.ts` | 完整落地 `TEST_V1` 参数（初始资金 ¥12,000、准备费 ¥1,500、受限保证金 ¥500、到仓成本 +¥1.00/支、默认接单不限、D08/D13/D18/D23/D30 节点）及 5 张公开 `PUBLIC_EVIDENCE_CARDS`。 |
| **确定性经营与事件引擎** | `lib/sim.ts` | 内部全量整数分（`Fen`）运算 + `roundHalfUpDiv` 十进制四舍五入；逐 SKU 成本池末件吸收尾差；最大余数法（平手按 SKU ID 升序）；固定六组轮询接单与 4 级拒绝主因统计；`CP01–CP03 PRE/POST` 六游标；`D03（EV-M01）` 与按风险周期触发的 `EVT-01（EV-D01）` 组合操作原子校验；五类风险（`RISK-01`~`05`）去重；5 项财务/库存守恒校验器 `verifyConservation`。 |
| **公平参考路线与比较指标** | `lib/baseline.ts` | 同一引擎独立回放 `BASE-001`，支持正常 `D30` 结束及任意 `(day, CP01..03_PRE|POST)` 早停对齐；实现预设不合法时的成本/数量/权重距离回退搜索；输出 `CMP-01`–`CMP-18` 标准指标、3 项补充指标与逐日趋势点。 |
| **安全可见投影与 AI 契约** | `lib/projection.ts` | 构造脱敏 `ClientRoundView` 与 `buildAiVisibleSnapshot`，剥离 `d03Day`、`externalDemandDays`、`externalDemandPerDay` 及未结算前的基准答案，附带兼容队友 `agent/schemas.py` 的 `legacyAgentSimState`。 |
| **PostgreSQL 连接与表结构** | `lib/db.ts`, `lib/round-store.ts`, `lib/api-auth.ts` | 自动幂等创建 `cv_rounds`（含 `WHERE lifecycle IN ('PREPARING', 'ACTIVE')` 部分唯一索引）、`cv_operation_receipts`、`cv_cp_snapshots`；`SELECT ... FOR UPDATE` 行锁事务 + `stateVersion` CAS 乐观锁；无 `DATABASE_URL` 的本地开发态自动切换内存事务仓储（生产环境未配 DB 明确报 `503`）。 |
| **Next.js 16 路由处理器** | `app/api/health/route.ts`, `app/api/rounds/**` | 提供健康检查、轮次概览与创建、单轮次读取、统一权威命令提交、异常回执对账查询及 AI 可见快照接口。 |
| **前端四页与工作台组件** | `components/home-screen.tsx`, `components/prepare-screen.tsx`, `components/workbench/*`, `components/review-screen.tsx`, `components/sim-provider.tsx` | P01 首页未结束轮次保护与历史只读入口；P02 `PRE01–03` 顺序确认与 `D00` 提前终止；P03 11 个工作台模块视图、事件组合表单、逐日/下一公开节点双推进控制、`UNKNOWN_OUTCOME` 阻断对账条；P04 18 项对比表、SVG 双曲线趋势图与 `REV01` 确认/跳过。 |

---

## 三、独立回归与构建验证证据

1. **`npm run test:sim`（`scripts/smoke-sim.ts`）—— 全部通过（误差 `0.00`）**：
   - 首购阶梯断点（300 / 599 / 600 / 899 / 900 / 1200）成本与剩余可用现金核验通过。
   - 最大余数法（`T=20 → 7/7/6`、`T=14 → 5/5/4`、`T=2 → 1/1/0`、`T=12 权重 5:3:2 → 6/4/2`）核验通过。
   - 移动平均成本池逐次锁定与末件尾差吸收（`6.00` 后入库重算 `6.33 / 6.34 / 6.33`）核验通过。
   - FIN 历史标准样例（承接 100 / 取消 10 / 发货 60 / 交付 40 / 到账 25 → 现金 `6548.50`、利润 `-1394.40`、净资产 `10605.60`）核验通过。
   - 5 条 30 日完整路线回归：
     - **A 自然**：`400/376` · GMV `6184.00` · 可用 `7880.56` · 利润 `-15.36` · 净资产 `11984.64` · 最大积压 `66` ✅
     - **B 达人**：`556/532` · GMV `8595.76` · 可用 `8836.76` · 利润 `-341.52` · 净资产 `11658.48` · 最大积压 `84` ✅
     - **C 广告**：`508/484` · GMV `7853.68` · 可用 `8796.16` · 利润 `-168.24` · 净资产 `11831.76` · 最大积压 `72` ✅
     - **D 广告+D18补200 SKU01及限30**：`494/458` · GMV `7637.24` · 可用 `7538.16` · 利润 `-320.08` · 净资产 `11679.92` · 最大积压 `0` ✅
     - **BASE-001**：`474/438` · GMV `7328.04` · 可用 `8749.36` · 利润 `-280.68` · 净资产 `11719.32` · 最大积压 `12` · 未满足 `126（缺货60/限单66）` · 待结算 `1497.96` ✅
   - `D18` 六检查点位置（`CP01_PRE/POST`、`CP02_PRE/POST`、`CP03_PRE/POST`）早停对齐核验通过。
   - 权威仓储幂等重放、同 ID 异参拒绝、旧 `stateVersion` 冲突拦截、跨访客 `403` 隔离、AI 快照防隐藏字段剧透核验通过。
2. **`npx tsc --noEmit`**：退出码 `0`（零类型错误）。
3. **`npm run lint`**：退出码 `0`（零错误、零警告，完全通过 React 19 Hooks 严格规则）。
4. **`npm run build`**：退出码 `0`，`.next/standalone/server.js` 与 `.next/standalone/node_modules/pg` 均已生成就绪，可直接配合根目录 `Dockerfile` 部署至 CloudBase 云托管。

---

## 四、CloudBase 部署环境变量与 AI 队友对接说明

### 1. CloudBase 云托管环境变量（App 容器）
- `DATABASE_URL`（必填）：PostgreSQL 连接串，例如 `postgresql://user:pass@host:5432/dbname`（首次收到请求时自动幂等初始化三张 `cv_*` 数据表与索引，无需手工跑迁移脚本）。
- `DATABASE_SSL`（可选）：若云数据库开启强制 SSL 设为 `true`。
- `AI_INTERNAL_TOKEN`（可选）：配置强随机字符串后，队友的 `agent` 服务可在后端通过请求头 `X-Internal-Token` 直接拉取指定 `roundId` 的脱敏可见快照。

### 2. 给 AI 队友的对接契约摘要
1. **读取当前轮次可见状态**：`GET /api/rounds/{roundId}/ai-snapshot`
   - 返回 `publicConfig`、`finance`、`inventory`、`marketing`、`ordersSummary`、`activeGate`、`publicEvents`、`activeRisks`、`allowedOps`（当前检查点合法的 `OP` 列表）、`evidenceData`，以及兼容现有 `agent/schemas.py` 的 `legacyAgentSimState` 字段。
2. **提交用户确认后的行动草案**：前端（或代理层）调用 `POST /api/rounds/{roundId}/commands`
   - 请求体：`{ "operationId": "op_...", "expectedStateVersion": 5, "command": { "type": "SUBMIT_OPS", "ops": [{ "op": "OP07", "cap": 20 }], "eventInstanceId": "可选事件ID" } }`
   - 草案须经用户点击明确确认，若期间 `stateVersion` 已变化将返回 `409 STATE_VERSION_CONFLICT` 及最新轮次状态，前端提示重新预览确认。

---

## 五、执行日志

- **2026-12-05 15:38**：完成规范核对，创建本开发执行记录文档。
- **2026-12-05 15:42**：完成 App 侧 npm 依赖安装（`pg`、`@types/pg`、`tsx`），核对 Next.js 16.4.6 `cacheComponents` 与 `serverExternalPackages` 官方文档。
- **2026-12-05 15:52**：完成 `lib/test-params.ts`、`lib/sim.ts`、`lib/baseline.ts`、`lib/projection.ts` 编写，首次运行 7 大数值回归测试全部 `0.00` 误差通过。
- **2026-12-05 15:58**：完成 PostgreSQL 事务存储层（`lib/db.ts`、`lib/round-store.ts`）与全部 `/api/rounds/**`、`/api/health` 路由。
- **2026-12-05 16:06**：完成四页（`HomeScreen`、`PrepareScreen`、`Workbench`、`ReviewScreen`）重构与 React 19 ESLint 严格规则对齐。
- **2026-12-05 16:10**：完成 `npm run test:sim`、`npx tsc --noEmit`、`npm run lint`、`npm run build` 全量验证，确认 `.next/standalone` 包含 `pg` 驱动，`agent/` 目录零改动，更新本记录结项。
