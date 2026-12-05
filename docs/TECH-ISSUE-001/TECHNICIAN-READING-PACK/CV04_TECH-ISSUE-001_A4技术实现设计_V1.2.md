# CV-04｜TECH-ISSUE-001 A4技术实现设计 V1.2

- 任务编号：`TECH-ISSUE-001-CV04-A4-TECH-PLAN-001`
- 责任对话：CV-04｜技术架构与开发实施
- 权限：A2；只读核查、技术设计、字段建议及任务拆分
- 汇报对象：CV-00；技术增量交CV-07
- 日期：2026-12-04
- 版本关系：追加式V1.1；以V1.0为完整基底，仅修订RISK-04金额字段与RISK-05库存数量字段边界；V1.0原件保留。
- 设计状态：`DESIGN_DRAFT / NOT_IMPLEMENTED / NOT_LOCKED`
- 规范审批状态：A4-01/04/05 `PARTIALLY_APPROVED`；A4-02/03/06 `APPROVED`
- 唯一候选数据库基线：`MASTER-CANDIDATE V0.5 / f75 SHA / DRAFT`
- 正式主数据库：`UNKNOWN`
- 本文不改变任何审批状态、正式规则、正式参数或数据库版本。

---

## 0. 执行摘要

本设计将用户已批准的A4-01至A4-06方案转化为未来可实施的技术边界、字段映射、事务约束及工作包。所有新增字段、操作回执、快照、事务边界和调度模块均为`PROPOSED`，不是现有实现。

### 0.1 本轮结论

1. **G02 / A4-01：** 当前代码有六种任务状态类型，但没有完整状态机、可信业务引擎、稳定操作ID或权威持久回执。`UNKNOWN_OUTCOME`仍是操作结果核查状态，不是第七种任务状态。
2. **G03 / A4-02/A4-03：** A4-02补充审批已明确：无有效用户确认时不取消、不挂起、不等待，CP03继续正常FIFO；有明确确认时才进入取消提交流程，提交前复核并与FIFO订单级原子互斥。V1.2撤回V1.1中“新增已取消OrderStatus枚举”的候选，不新增未经批准的正式状态枚举；取消事实的权威技术表示仍为PROPOSED/OPEN。
3. **G04 / A4-04：** 生产金额使用最小货币单位整数并绑定`currency_code`及`minor_unit_scale`，按同日/币种/精度分组，不跨币种相加。TEST-V1的CNY cents仅为测试口径。
4. **G04 / A4-05：** 正式OBS02为D23日期节点，不由首次交付触发；当前main仍存在交付触发差异。D23 OBS02与D30 SYS02/最终复核均需独立不可变快照，并与`latestState`分离。当前没有快照实体/持久化能力；历史CP03_POST数据仅为代理，不得冒充快照。
5. **库存/金额字段：** `warehouse_qty`包含`reserved_qty`；`sellable_qty`只能来自权威独立字段/引擎回执；不可售类别未知时`non_sellable_qty`保持UNKNOWN，不默认0。金额缺币种或精度时UNKNOWN/NOT_COMPUTABLE。
6. **CP边界：** CV-02给出“当日接单→取消资格/确认/适用取消→FIFO→保存原日末快照→动态风险判断”的相对顺序；D23快照与具体CP03子阶段/CP03_POST的精确绑定，以及D30快照相对SYS02冻结的顺序，现有原件未唯一确定，登记`OPEN / NEEDS_CV00_COORDINATION`。
7. **基础设施边界：** 当前仓库没有API路由、数据库迁移/ORM/schema或权威服务端经营状态模块；`SimProvider`使用`sessionStorage`。本轮不创建API/schema，不选型，不修改代码或运行程序测试。

### 0.2 状态标记

| 标记 | 含义 |
|---|---|
| `EXISTING` | 当前main源码中存在且可定位 |
| `PROPOSED` | 本设计建议的未来字段、模块、流程或约束，尚未实现 |
| `UNKNOWN` | 当前源码/已批准资料不足以确定 |
| `BLOCKED` | 依赖未解决事项、审批或基础设施决定，当前不能进入实现 |
| `NOT_IMPLEMENTED` | 设计要求的功能在当前main中未发现 |

### 0.3 V1.1定点修订记录

| 修订项 | V1.0问题 | V1.1修订 | 依据/状态 |
|---|---|---|---|
| RISK-04实际支出 | `actual_paid_spend_cny`将生产金额固定为CNY | 改为`actual_paid_spend_minor`、`actual_paid_spend_currency_code`、`actual_paid_spend_minor_unit_scale` | CV-03 A4模型；PROPOSED，未实现 |
| RISK-04计划预算 | `planned_budget_cny`将计划预算固定为CNY | 改为`planned_budget_minor`、`planned_budget_currency_code`、`planned_budget_minor_unit_scale` | 仅用于资金不足未执行分支；PROPOSED |
| RISK-04完整性 | 缺失原因未形成独立字段 | 明确`data_completeness`及`missing_reason` | PROPOSED；缺失不按0 |
| RISK-05库存数量 | 可售数量可能被误解为`warehouse_qty - reserved_qty`的无条件公式 | 分开映射`warehouse_qty`、`reserved_qty`、`sellable_qty`、`non_sellable_qty`；仅在可信schema证明无不可售类别时条件性推导 | CV-03 A4模型；PROPOSED/UNKNOWN |
| G03取消的局部库存影响 | 取消时可售数量增加可能被误读为全仓通用公式 | 限定为该订单既有预留的释放效果，不构成全仓可售数量推导公式 | 保持G03已批准模型口径 |

V1.1只修订以上字段定义与对应映射，不改变A4审批、业务公式、风险阈值、库存分类机制或程序实现。
### 0.4 V1.2跨专业对齐修订记录

| 修订项 | V1.1遗留/输入差异 | V1.2对齐 | 状态 |
|---|---|---|---|
| A4-02未确认分支 | V1.1保留等待/继续FIFO OPEN | 按`TECH-ISSUE-001-A4-02-DECISION-01`更新为不取消、不挂起、不等待，CP03正常FIFO | APPROVED / NOT_LOCKED；代码NOT_IMPLEMENTED |
| 取消事实表示 | V1.1将“已取消”作为OrderStatus候选 | 撤回新增正式状态枚举候选；独立取消事实/回执记录仅为PROPOSED | PROPOSED / OPEN |
| operationId命名 | CV02/CV05使用`operationId`，CV04字段表使用`operation_id` | 统一语义，正式API/schema命名不锁定 | OPEN |
| OBS02日期触发 | main首次交付时触发OBS02 | 正式D23日期触发与交付事实分离 | APPROVED规则方向 / NOT_IMPLEMENTED |
| 快照边界 | V1.1提出日末快照点 | 按CV02 CP03相对顺序设计；精确CP03_POST绑定及D30/SYS02先后仍OPEN | OPEN / NEEDS_CV00_COORDINATION |
| 快照与latestState | 当前无持久快照 | append-only快照与可变latestState分离；同键幂等，不覆盖历史 | PROPOSED / NOT_IMPLEMENTED |
| 审计历史 | CV06审计含决策前未决项 | 补充审批只解决决策分支；CV06原件保留，程序测试仍NOT_RUN/BLOCKED | HISTORICAL_RETAINED |

V1.2只更新技术设计、字段映射与未来实施依赖，不修改正式规则、参数、审批状态、GitHub或数据库。

---

## 1. 基线、审批及源码证据

### 1.1 GitHub基线

- Repository：`toolman00861/Zhihu-Hackathon`
- Branch：`main`
- HEAD：`77676e21f957fcc859154dfd754e534a42b7f7cf`
- Tree SHA：`aa1dd41c46e323a46dc812155040250503fc0499`
- HEAD提交时间：`2026-12-03T11:32:57Z`
- 本轮重新读取后，HEAD与任务书指定版本一致。

### 1.2 A4决策状态

| 决策 | 用户选择 | 审批状态 | 技术落实范围 | 尚未批准/锁定 |
|---|---|---|---|---|
| A4-01 | A | PARTIALLY_APPROVED | EXCEPTION可恢复非终态；可信业务引擎负责；未知结果先查稳定操作ID及权威回执 | 异常阈值、持续性判定、回执字段与持久化位置 |
| A4-02 | A | APPROVED | 指定独立测试订单；只有明确确认才进入取消；未确认/未响应/无有效确认时不取消、不挂起，CP03继续正常FIFO；提交前复核未发货/未交付；取消/FIFO原子互斥 | 取消事实的权威技术表示、fixture、订单版本、事务、回执、UX入口及程序测试 |
| A4-03 | A | APPROVED | accept_day后两个完整模拟自然日；D18承接最早D21 CP03取消检查，且在FIFO前 | 代码实现及边界测试 |
| A4-04 | A | PARTIALLY_APPROVED | 同日CP03_POST；实际付费支出与付费来源实际承接核对；普通非阻断提示，不作因果判断 | 营销未执行分支的计划/尝试/失败/原因字段 |
| A4-05 | A | PARTIALLY_APPROVED | D23 OBS02/D30 SYS02突出展示；库存、履约、待结算分组；历史快照与latestState分离；未知不为0 | 精确CP快照边界、持久化、run_id/state_version、币种/精度及OBS02代码对齐 |
| A4-06 | A | APPROVED | 公开节点耗尽回落D30；逐日执行；隐藏强制事件中断；用户主动恢复 | 快进调度实现及测试 |

六项A4锁定状态均为`NOT_LOCKED`。本设计不是规则锁定文件。

### 1.3 当前源码清单

| 文件 | Blob SHA | 本轮核查范围 |
|---|---|---|
| `lib/sim.ts` | `8717396984a9fe76cb92cfc060402f14fc22935c` | L13-L110类型；L180-L338初始化/状态读取；L368-L545命令；L546-L773观察、CP、结算、推进 |
| `lib/test-params.ts` | `9cbb0999c1a5fb518bb184984a4814565041e7be` | L19-L61测试参数及SKU/渠道 |
| `components/sim-provider.tsx` | `7a7d48a4c8bdf94a8b2afe932ee3377b91eacddd` | L13-L91 sessionStorage与apply |
| `components/workbench/workbench.tsx` | `fb46e74a71e0216acd059e51f0cdb70cff4e90f0` | L45-L168工作台与单日推进按钮 |
| `components/workbench/task-form.tsx` | `cc242db6be974adfd79bb0965cb2fd43f14d170b` | L34-L68任务显示；L154-L320观察/OP草案UI |
| `components/workbench/module-panel.tsx` | `004a080d0269ed89995a2368c3209efa624e36e0` | L56-L106风险总览；L176-L229订单/库存；L243-L280财务 |
| `components/review-screen.tsx` | `31c5580ad17d17624ed1184a77fe9057f31139e5` | L14-L102结算复盘与基准路线占位 |
| `scripts/smoke-sim.ts` | `20389f22b04faf65c4c3f9b2e92e8ebff29f2f45` | L1-L51既有离线Smoke脚本（本轮未运行） |
| `package.json` | `d04200c51251793bcde027ffae65b41dd9633663` | 当前依赖及脚本 |

源码链接以固定commit为准：
- `https://github.com/toolman00861/Zhihu-Hackathon/blob/77676e21f957fcc859154dfd754e534a42b7f7cf/lib/sim.ts`
- `https://github.com/toolman00861/Zhihu-Hackathon/blob/77676e21f957fcc859154dfd754e534a42b7f7cf/components/sim-provider.tsx`
- `https://github.com/toolman00861/Zhihu-Hackathon/blob/77676e21f957fcc859154dfd754e534a42b7f7cf/components/workbench/workbench.tsx`
- `https://github.com/toolman00861/Zhihu-Hackathon/blob/77676e21f957fcc859154dfd754e534a42b7f7cf/components/workbench/task-form.tsx`
- `https://github.com/toolman00861/Zhihu-Hackathon/blob/77676e21f957fcc859154dfd754e534a42b7f7cf/components/workbench/module-panel.tsx`
- `https://github.com/toolman00861/Zhihu-Hackathon/blob/77676e21f957fcc859154dfd754e534a42b7f7cf/components/review-screen.tsx`

---

## 2. 当前系统结构与共性缺口

### 2.1 已有实现（FACT）

1. `lib/sim.ts`定义`SimState`、`Order`、`TaskStatus`以及采购、营销、草案确认、观察、CP01/02/03、结算和单日推进函数。
2. `TaskStatus`已有六个值：未开始、待处理、处理中、已完成、异常、已跳过；不存在第七个任务状态。
3. `OrderStatus`当前只有待发货、已发货、已交付、已回款；没有已取消。
4. `SimProvider`使用`sessionStorage`键`crossveil-round-v3`保存当前状态；状态版本不为3或已结算时移除该项。该实现是浏览器会话存储，不是服务器权威账本。
5. `SimProvider.apply()`在客户端调用传入函数，成功后替换React状态；没有稳定operationId、持久回执或跨请求事务。
6. 工作台只有“下一天”按钮；`advance()`每次推进一个模拟日。
7. 仓库文件树未发现`app/api`路由、数据库迁移、ORM schema或数据库客户端；`package.json`当前依赖中也未发现数据库/ORM依赖。
8. `scripts/smoke-sim.ts`存在离线脚本，但本轮未执行。

### 2.2 共性技术结论

- 当前前端状态可以支撑单机演示逻辑，不足以证明权威状态、幂等执行、原子交易和持久回执。
- 未来应把“用户界面/AI请求”与“可信经营命令执行”分层。UI/AI不直接写任务状态、订单状态、资金或库存。
- 未来的服务端命令入口、持久化存储、操作回执、状态版本和事务能力全部是`PROPOSED`；存储产品、部署拓扑和身份方案保持`OPEN`，本轮不选择。
- 不应把本地`seq`生成的消息/订单ID当作跨请求幂等键；其用途是本地展示和顺序标记。
- 所有交易写入必须先核验权威状态，不能仅依赖浏览器缓存。

---

## 3. G02 / A4-01：任务状态与操作回执设计

### 3.1 当前实现核查

- `TaskStatus`六状态定义：`lib/sim.ts` L72。
- `TASK_DEFS`及任务配置：L128附近。
- `currentTask()`仅选择`待处理`任务：L313-L323；当前没有对`异常`任务提供恢复/核对工作流。
- `confirmPurchase()`成功后直接把D01改为已完成：L368-L392。
- `confirmMarketing()`成功后直接把D02改为已完成：L417-L439。
- `confirmObserve()`直接把指定观察任务改为已完成：L546-L552。
- `runCP01()`会自动将SYS01改为已完成：L554-L600。
- 没有发现任务状态统一状态机、异常持续性阈值、operationId或权威持久回执。

### 3.2 获批状态语义

保持现有六种任务状态，不新增状态：

`NOT_STARTED / PENDING / PROCESSING / COMPLETED / EXCEPTION / SKIPPED`

推荐状态转换约束（将获批方向转成技术约束；持续性阈值仍OPEN）：

| 当前状态 | 目标状态 | 条件 | 责任层 |
|---|---|---|---|
| NOT_STARTED | PENDING | 既有规则定义的任务触发条件满足 | 可信业务引擎 |
| PENDING | PROCESSING | 权威引擎确认真实处理已开始 | 可信业务引擎 |
| PROCESSING | COMPLETED | 权威回执证明操作已完成并提交 | 可信业务引擎 |
| PROCESSING | EXCEPTION | 引擎确认任务发生达到未来批准阈值的持续性业务异常 | 可信业务引擎 |
| EXCEPTION | PENDING | 根因解除且状态对账通过，尚未完成 | 可信业务引擎 |
| EXCEPTION | COMPLETED | 权威持久回执证明此前操作实际上已完成 | 可信业务引擎 |

明确禁止：
- 单次非法输入、普通参数校验失败、用户取消草案、网络超时本身，不得直接设置EXCEPTION。
- `UNKNOWN_OUTCOME`不是TaskStatus，不得映射为EXCEPTION。
- UI仅展示状态和发起命令；AI仅解释/建议；二者均不得直接修改任务状态。
- 未核实操作结果时，不允许重放同一业务操作或继续推进/结束。

### 3.3 建议的操作回执逻辑结构（全部PROPOSED）

| 字段 | 目的 | 状态 |
|---|---|---|
| `operation_id` | 同一命令重试时识别同一操作 | PROPOSED |
| `round_id` | 将回执绑定到单轮经营 | UNKNOWN（当前无轮次ID） |
| `command_type` | 标记采购/营销/取消/推进等命令 | PROPOSED |
| `payload_hash` | 防止同一operation_id被不同参数复用 | PROPOSED |
| `expected_state_version` | 提交前比较预期状态版本 | PROPOSED |
| `result_state_version` | 记录成功提交后的状态版本 | PROPOSED |
| `receipt_status` | 记录命令是否已接收/提交/拒绝/待核查 | PROPOSED |
| `result_code` | 记录确定结果或拒绝原因 | PROPOSED |
| `committed_at` | 记录权威提交时间 | PROPOSED |
| `evidence_ref` | 关联事件、任务或交易凭证 | PROPOSED |

回执字段和枚举只是设计建议，不是正式schema。权威回执的持久化位置、保留期限、异常重试策略和对账责任人均为`OPEN`。

### 3.4 UNKNOWN_OUTCOME处理序列

```mermaid
sequenceDiagram
    participant UI as UI / AI
    participant Engine as Trusted Business Engine
    participant Store as Authoritative Receipt Store
    UI->>Engine: Submit operationId + expectedStateVersion
    Engine->>Store: Check existing receipt
    alt Existing committed receipt
        Store-->>Engine: Original committed result
        Engine-->>UI: Return original result (no re-execution)
    else No receipt
        Engine->>Store: Execute and persist atomically
        Store-->>Engine: Authoritative receipt
        Engine-->>UI: Return committed result
    else Client outcome unknown
        UI->>Engine: Query by operationId
        Engine->>Store: Read authoritative receipt
        Store-->>Engine: Receipt / unresolved
        Engine-->>UI: Reconciled result or remain blocked
    end
```

规则：
1. 用户确认前生成并固定本次`operation_id`；网络重试沿用同一个ID，不生成新ID。
2. 同一`operation_id`且相同payload，返回原权威回执，不重复执行。
3. 同一`operation_id`但payload不同，拒绝并记录冲突。
4. 客户端超时/断线后进入独立的`UNKNOWN_OUTCOME`核查态；该状态属于操作协调层，不是任务状态。
5. 核查完成前阻断写入、推进和结束；先查询权威回执，不盲目重试。
6. 回执确认COMMITTED，应用权威结果；回执确认REJECTED/NOT_COMMITTED，才允许用户重新形成新的命令；若仍无法核实，保持阻断并升级人工对账。
7. `state_version`采用条件更新/CAS的设计方向，避免旧页面状态覆盖新状态。版本字段与持久化方式均为PROPOSED。

### 3.5 OPEN

- 持续性异常阈值及“持续”的可验证定义。
- 哪些业务事件有权触发EXCEPTION。
- 权威回执的持久化位置、字段、保留期和读取权限。
- 对账责任层及超时后何时升级人工处理。
- 任务状态和操作回执之间的恢复优先级。

---

## 4. G03 / A4-02/A4-03：独立测试订单取消与FIFO原子互斥

### 4.1 当前实现核查（FACT）

- `OrderStatus`当前只有`待发货`、`已发货`、`已交付`、`已回款`四种值；没有取消状态：`lib/sim.ts` L23。
- `Order`没有`fixtureId`、`Order.version`、取消事实记录、确认凭证或订单级SKU/履约预留引用：L26-L39。`reserved`及`fulfillReserveCny`是聚合状态，不能直接证明某笔订单对应的预留额。
- `runCP03()`先承接需求并增加SKU/履约资金预留，再清空需求，最后按订单`n`排序的待发货订单执行FIFO：L648-L702。
- FIFO发货会扣现金及履约预留、计履约费用、减少`onHand`和`reserved`，并将订单改为`已发货`。
- 未发现取消资格函数、取消命令、取消事务、稳定operationId或持久回执。
- `TaskForm`的OP集合仍为OP01–OP08；本轮不新增OP09。
- `Order.id`由当前本地`seq`生成；不能直接当作跨请求稳定幂等键。

### 4.2 资格日期与订单范围（已批准规则 / 技术映射仍OPEN）

`eligible_day = accept_day + 3`

| 成功承接日 | 完整等待日 | 最早资格检查 |
|---|---|---|
| D18 | D19、D20 | D21 CP03 FIFO前 |
| D01 | D02、D03 | D04 CP03 FIFO前 |
| D20 | D21、D22 | D23 CP03 FIFO前 |

- 只允许CV-00明确指定的独立测试订单fixture；主TEST自动取消保持关闭。
- 资格检查使用成功承接日`accept_day`；不得用缺失的`pending_since_day`反推历史。
- 当前`Order.day`是在CP03承接时写入的候选来源；其权威映射仍须核验。
- 已发货或已交付订单不得进入发货前取消路径。
- 资格检查、有效确认、提交前复核及取消提交均须位于当日FIFO之前；`CP03_POST`不得追溯取消已发货订单。

### 4.3 A4-02补充审批后的分支行为（APPROVED / NOT_LOCKED）

权威依据：`TECH-ISSUE-001_CV00_A4-02用户未确认分支补充审批记录_V1.0.md`，记录编号`TECH-ISSUE-001-A4-02-DECISION-01`，用户于2026-12-04明确选择方案A。

| CP03取消检查时的条件 | 必须行为 | 取消专属副作用 |
|---|---|---|
| 不符合`accept_day + 3`或不是指定fixture | 不进入取消流程；正常FIFO | 无 |
| 无明确确认、未响应、确认无效或确认未到达 | 不取消、不挂起、不等待；CP03继续正常FIFO | 无 |
| 已明确确认且提交前复核仍未发货/未交付 | 允许进入原子取消提交流程 | 仅提交成功后按模型不变量释放一次 |
| 提交前发现已发货/已交付，或FIFO已先成功 | 拒绝发货前取消；保留权威FIFO/履约结果 | 无取消副作用 |
| 已提交命令但结果未知 | 查询原稳定operationId权威回执；不得盲目重试 | 依A4-01未知结果治理，核查前不得继续相关写入/时间推进 |

**未确认分支已不再是待决事项。** 未确认时不得把沉默、超时或未操作解释为同意；不得建立取消挂起/等待状态；不得暂停整个CP03，也不得因该分支暂停其他订单。此时指定订单及其他订单均按既有正常FIFO规则处理。

**确认交互时点的技术候选：** 为避免在CP03中等待用户，本设计建议在CP03取消闸门之前提供资格及影响预览，并接收用户明确确认；CP03到达取消闸门时只处理已存在且有效的确认凭证。若无有效确认，直接跳过取消分支并继续FIFO。该预览/确认入口在P03既有订单详情候选位置的具体控件及时间点尚未在当前main实现，CV-05 V1.2也将其标为UX_GAP；本段属于技术候选，不构成新增页面、交互ID或正式UI锁定。

### 4.4 明确确认取消分支（PROPOSED实现流程）

```mermaid
flowchart TD
    A[CP03开始] --> B[当日需求承接并预留资源]
    B --> C[筛选CV-00指定独立测试订单]
    C --> D{满足accept_day + 3?}
    D -- 否 --> F[正常FIFO]
    D -- 是 --> E[展示订单及取消影响并请求明确确认]
    E --> G{CP03取消闸门前已有有效确认凭证?}
    G -- 否 --> N[不取消、不挂起、不等待]
    N --> F
    G -- 是 --> H[重新读取权威订单状态及版本]
    H --> I{仍待发货且未交付?}
    I -- 否 --> J[拒绝取消；保留权威状态]
    I -- 是 --> K[订单级CAS/锁与FIFO互斥]
    K --> L[原子写取消事实、回执及资源分录]
    L --> M{提交结果可确认?}
    M -- 是 --> O[取消成功；从FIFO队列排除]
    M -- 否/未知 --> P[按operationId查询权威回执；未知时阻断]
    O --> F
    J --> F
    F --> Q[完成CP03原日末业务]
    Q --> R[按既有CP契约保存日末快照候选]
    R --> S[动态风险判断]
```

说明：
1. 资格检查及影响预览是只读动作，不释放资源、不改变订单状态。
2. 用户明确确认是取消提交的必要条件；没有有效确认时不创建取消事实，也不产生取消分录。
3. 用户未确认时直接正常FIFO，不在CP03等待用户操作。
4. 已确认但提交结果未知，不属于未确认分支；按A4-01先核查原operationId。
5. CV-05当前根目录V1.2仅把P03订单详情列为最接近位置；当前main实际只有按组展示的Orders列表，未发现独立订单详情组件或取消确认控件。控件挂载位置保持OPEN。

### 4.5 订单级原子互斥、复核与幂等（PROPOSED）

**共同竞争对象：** 同一个`run_id + order_id`。取消与FIFO必须进入同一权威交易边界，并对同一订单记录执行条件更新/锁定；不得由前端先改订单、后补资金或库存。

**提交前复核：**
- 重读权威订单记录，而非使用预览时的浏览器缓存；
- 校验`run_id`、指定`fixture_id`、`order_id`、`accept_day`、当前模拟日及资格；
- 校验当前仍未发货、未交付，且订单版本与预期版本一致；
- 校验尚不存在已提交的取消事实；
- 全部通过后才允许原子取消事务。

**取消/FIFO互斥：**
- FIFO路径与取消路径必须竞争同一订单键及版本/锁。
- 取消先提交：取消事实与资源写集一起提交；FIFO读取时发现已提交取消事实，不再发货该订单。
- FIFO先提交：订单变为`已发货`；取消提交前复核失败。
- 同一订单只能有一个动作成功；失败方不得继续写入资源分录。
- `Order.version`+条件更新/CAS或等效事务锁只是候选技术手段；当前main没有订单版本或权威事务层，具体实现OPEN。

**稳定operationId与回执：**
- 每个逻辑取消命令只生成一个稳定`operationId`；网络重试复用同一ID及同一规范化payload。
- 回执至少可追溯`operationId`、`payload_hash`、`run_id`、`order_id`、确认凭证引用、提交结果、资源分录引用及时间信息。
- 同ID、同payload：返回原权威回执，不重复执行。
- 同ID、不同payload：拒绝冲突，不覆盖原回执。
- 不同ID再次取消已有取消事实的订单：拒绝，不重复释放资源。
- 结果未知：先按原ID查询权威持久回执；未知未解除前禁止盲目重试。
- CV-02/CV-05使用`operationId`，CV-04既有字段矩阵使用`operation_id`；本轮统一语义，不擅自固定正式API/schema命名。

### 4.6 不新增正式订单状态枚举：取消事实表示（PROPOSED / NEEDS_CV00_COORDINATION）

V1.1曾把`OrderStatus`扩展为`已取消`作为技术候选。该候选与本轮任务书“不得新增未经批准的正式状态枚举”不符，V1.2明确撤回，不作为实施依据。

当前`OrderStatus`保持四个既有值，不增加`已取消`或其他新枚举。为了让FIFO及查询能够识别成功取消，V1.2提出一个**独立、追加式取消事实/回执记录**候选（例如`OrderCancellationRecord`），记录`run_id`、`order_id`、`fixture_id`、`operationId`、`payload_hash`、`confirmationRef`、承接日、提交时订单版本、订单级SKU预留引用、订单级履约资金预留引用、提交时间及资源分录引用。该记录不是新的`OrderStatus`、TaskStatus、OP或售后状态。

若该候选获后续授权，FIFO选择、待发货计数、订单查询、GMV/净GMV及复盘读取必须一致地识别已提交取消事实；不得只写回执而让订单继续被FIFO重复处理。由于当前数据模型没有取消记录、订单版本或权威持久化，取消事实的最终规范表示及所有读取模型映射仍为`PROPOSED / OPEN`，须CV-00协调确认后方可实施。

### 4.7 取消交易资源与财务不变量（模型依据：CV-03 01_G03公式口径）

| 项目 | 取消成功后的模型不变量 | 当前实现/限制 |
|---|---|---|
| 仓内实物`warehouse_qty` | 不变 | 来源为`onHand` |
| 指定SKU预留`reserved_qty` | 仅释放该订单原有预留一次 | 当前`reserved`为逐SKU聚合值，无订单级reservation_ref；必须先有订单级分配引用并与取消事实原子提交 |
| `sellable_qty` | 只表达模型层预留释放的守恒效果；无权威字段时不生成生产可售值 | 不得使用客户端`onHand-reserved`作为权威快照值 |
| 现金 | 不变 | 当前`cashCny` |
| 履约资金预留 | 释放该订单对应预留一次 | 当前`fulfillReserveCny`为聚合值；缺少订单级allocation_ref；不是收入或资产 |
| 可用资金 | 因预留释放相应增加 | `availableCash()`派生 |
| 累计GMV | 保留原已承接GMV，不回删 | 当前`salesThb()`按`orders.length`计算，不是净GMV |
| 净GMV | 减去被取消订单商品金额 | 当前无正式`netGMV`字段/函数；PROPOSED |
| 收入/退款/本单COGS | 均不增加；未交付不确认收入，不生成退款，未发货不结转COGS | 不新增售后机制 |
| 未满足需求 | 不将已承接后取消的订单重新计为未承接需求 | PROPOSED模型口径 |
| 取消凭证/回执 | 与资源分录同一原子提交 | 当前无持久回执 |

CV-03离线模型金额单位为TEST-V1内部CNY cents，不得推定为生产货币口径。生产金额须逐记录绑定`amount_minor`、`currency_code`及`minor_unit_scale`；缺失时不得伪造金额或跨币种汇总。

### 4.8 字段映射及状态

| 字段/对象 | 当前main | 未来技术候选 | 状态/限制 |
|---|---|---|---|
| `order_id` | `Order.id`，本地seq生成 | 权威订单主键 | EXISTING / 跨请求稳定性不足 |
| `accept_day` | `Order.day` | 经核验的成功承接日字段 | UNKNOWN / 候选映射 |
| `fixture_id` | 无 | CV-00指定独立测试fixture引用 | PROPOSED / OPEN |
| `confirmationRef` | 无 | 明确用户确认凭证引用 | PROPOSED / OPEN |
| `Order.version` | 无 | 订单级条件更新版本 | PROPOSED / OPEN |
| `sku_reservation_ref` | 只有逐SKU聚合`reserved` | 指向该订单已占用的SKU预留分配 | PROPOSED / OPEN；无引用不能精确释放 |
| `fulfillment_reserve_ref` | 只有聚合`fulfillReserveCny` | 指向该订单对应履约资金预留分配 | PROPOSED / OPEN；无引用不能精确释放 |
| `OrderStatus` | 四个既有值 | 保持不扩展正式枚举 | EXISTING / 不新增“已取消” |
| `OrderCancellationRecord` | 无 | 独立追加式取消事实及回执关联 | PROPOSED / NEEDS_CV00_COORDINATION |
| `operationId` / `operation_id` | 无 | 稳定命令ID及幂等查询键 | PROPOSED / 正式命名OPEN |
| `payload_hash` | 无 | 同ID请求内容一致性校验 | PROPOSED |
| `cancel receipt` | 无 | 权威持久操作回执 | PROPOSED / 存储位置OPEN |

## 5. G04 / A4-04：RISK-04同日来源标记核对

### 5.1 当前实现核查

- `SimState.marketingSpendCny`是累计营销支出：`lib/sim.ts` L74-L108。
- `runCP02()`计算当日计划投入、预算可用性和实际支出；成功支出后更新累计营销支出；资金不足时仅写风险消息，不保存结构化计划/尝试/失败记录：L602-L635。
- `Order.source`为`natural | paid`，`Order.day`记录承接日期：L23-L39。
- `runCP03()`根据自然/付费需求承接订单，随后将`state.demand`清空：L648-L702。
- 当前没有`dailyMarketingSpend`、营销计划尝试/失败结构或CP03_POST风险快照。

### 5.2 已批准的唯一同日判断

在当日CP03_POST，沿用CV-03已核验的同日主分支：

`actual_paid_spend_minor(d, currency_code, minor_unit_scale) = Σ(-cash_delta_minor)`

筛选条件：`ledger.event = marketing`、`day = d`、`cash_delta_minor < 0`。金额只在相同`currency_code`及`minor_unit_scale`组内汇总；不同币种或不同精度组不得相加。

`paid_source_accepted_orders(d) = COUNT(DISTINCT order_id)`

筛选条件：`order.source ∈ {M02, M03}`且`accept_day = d`；只计成功承接订单。

为避免跨币种相加，技术实现按`(day, currency_code, minor_unit_scale)`形成同日金额组；同日触发仍遵循已批准主分支：当输入完整、当日付费来源实际承接订单数为0，且至少一个有效同日币种组的实际支出金额大于0时，显示普通、非阻断提示。该分组方式只是对已批准`spend(d)>0`的币种安全实现，不新增金额阈值或风险规则。

若相关账本记录缺少金额、币种代码、精度或完整性信息，结果为`UNKNOWN / NOT_COMPUTABLE`，不得按0处理。若同一币种代码出现无法核实的精度冲突，不合并相关金额组，结果按缺失/冲突处理。

严禁：
- 将paid来源标签说成因果增量证明。
- 说广告无效、营销失败或ROI失败。
- 使用CPA、ROAS、百分比或其他未经批准阈值。
- 将自然需求M01或EV-M01外部事件需求算作付费来源订单。
- 缺失数据时将未知值按0处理。

付费来源承接订单数应以当日实际成功创建的订单为依据，不以付费潜在需求数替代。若外部事件未来进入引擎，必须保留独立origin标识，不得混入paid。

### 5.3 最小同日数据字段

| 字段 | 用途 | 必要性/状态 |
|---|---|---|
| `day` | 同日窗口键 | EXISTING，可由`Order.day`及state.day映射 |
| `channel_id` | 区分M02/M03付费渠道 | EXISTING：`state.channel` |
| `actual_paid_spend_minor` | 当日已发生marketing账本支出的最小货币单位整数；同日、同币种、同精度组内汇总 | PROPOSED；由权威账本`cash_delta_minor < 0`计算 |
| `actual_paid_spend_currency_code` | 实际支出对应的权威币种代码 | PROPOSED；必须来自逐条账本记录，不得从TEST-V1或界面默认值推断 |
| `actual_paid_spend_minor_unit_scale` | 实际支出对应的最小单位精度（整数小数位数） | PROPOSED；必须来自权威记录/受控来源，不得默认 |
| `planned_budget_minor` | CP02_PRE计划预算的最小货币单位整数 | PROPOSED；仅用于资金不足未执行独立分支，不进入RISK-04主分支触发公式 |
| `planned_budget_currency_code` | 计划预算对应币种代码 | PROPOSED；必须与计划预算金额绑定 |
| `planned_budget_minor_unit_scale` | 计划预算对应最小单位精度 | PROPOSED；必须与计划预算金额绑定 |
| `paid_source_accepted_order_count` | 当日M02/M03来源且成功承接的distinct订单数量 | EXISTING可从orders筛选派生；建议保存同日聚合 |
| `natural_source_accepted_order_count` | 防止自然需求被误计为付费 | EXISTING可派生 |
| `external_event_accepted_order_count` | 防止EV-M01外部事件被误计为付费 | PROPOSED；事件来源目前未实现 |
| `data_completeness` | 标明本分支所需账本、币种、精度及订单来源数据是否完整 | PROPOSED；数据质量字段，不是任务状态 |
| `missing_reason` | 记录导致金额/判断不可计算的缺失或冲突原因 | PROPOSED；不在本轮固定原因枚举 |
| `evaluated_at_checkpoint` | 明确CP03_POST | PROPOSED |

`minor_unit_scale`为整数精度字段，用于表示该币种金额以最小货币单位整数存储时对应的十进制位数；金额字段必须与币种代码和精度成组保存。本轮不指定币种清单、精度表或货币换算规则。日级支出应优先从权威账本记录汇总，不依赖浏览器累计值差分。跨币种不得直接相加，也不得在本轮引入汇率换算。TEST-V1中的CNY cents只说明当前测试源的内部单位，不是生产端币种默认值。

### 5.4 营销未执行分支（PARTIALLY_APPROVED / OPEN）

资金不足导致计划未执行是独立分支。当前代码没有完整记录计划、尝试和失败事实。以下字段均为PROPOSED，补齐并经过CV-03核验前不得自动判断：

- `planned_budget_minor`
- `planned_budget_currency_code`
- `planned_budget_minor_unit_scale`
- `attempted`
- `execution_failed`
- `reason`
- 可信`CP02_PRE`计划未执行记录ID/来源

计划预算金额必须与币种代码及最小单位精度绑定。该组字段只服务于独立的“资金不足导致营销计划未执行”分支，不作为RISK-04主分支实际支出触发条件，也不得与实际支出金额混用。`actual_paid_spend_minor`仅记录已发生的支出，不替代计划预算字段。

不得使用`cash_missed`或“当日没有支出”代替“因资金不足导致营销计划未执行”。预算耗尽、主动暂停、无付费渠道、未计划投放与资金不足必须能够区分；其正式枚举和规则保持OPEN。若计划预算的金额、币种、精度、尝试/失败事实或可信CP02_PRE记录缺失，独立分支保持`NOT_COMPUTABLE / OPEN`。

缺失任一必要事实时输出`NOT_COMPUTABLE / UNKNOWN`，而不是“无风险”。

---

## 6. G04 / A4-05：D23/D30不可变快照与latestState

### 6.1 当前实现核查（FACT）

- `SimState`含`day`、`onHand`、`reserved`、`inbound`、`avgCost`、`orders`、`receivableCny`等字段；没有`run_id`、单调递增`state_version`或快照集合：`lib/sim.ts` L74-L108。
- `SimState.version: 3`是当前状态结构版本，不是每次业务变更递增的`state_version`。
- `inventoryAssetCny()`把采购在途、仓内库存及已发货订单成本合并：L273-L282；不是A4-05三组独立日末快照。
- `pendingSettlementCny()`返回当前累计`receivableCny`：L284-L286；不能替代逐订单/逐币种待结算快照。
- `runCP01()`在首次发生交付时，将OBS02从`未开始`设为`待处理`：L554-L600；正式定义为D23 OBS02，二者存在静态差异。
- `settle()`设置`settled`、SYS02完成并创建REV01：L704-L715；没有保存D30独立快照。
- `SimProvider`通过`sessionStorage`保存当前状态；没有append-only快照集合或服务端持久化：`components/sim-provider.tsx` L13-L91。
- 当前仓库递归Tree未发现`app/api`路由、数据库迁移、ORM schema或数据库客户端。

### 6.2 正式节点与代码触发差异（APPROVED规则 / NOT_IMPLEMENTED）

正式边界：
- D23是OBS02公开观察节点；是否已经交付只影响快照履约事实，不决定OBS02是否提前触发。
- D30是SYS02/最终复核节点；D30当日业务完成后冻结，不运行D31。
- D23及D30历史快照独立保留，后续风险处理不得覆盖历史。

当前main差异：
- `runCP01()`仅在`delivered > 0`时设置OBS02待处理；没有D23日期触发。
- 若首次交付早于D23，当前代码可能提前激活OBS02；若D23无交付，当前代码又可能不激活OBS02。
- `settle()`冻结当前状态，但没有生成D30 SYS02 snapshot。

技术对齐候选：
1. OBS02按模拟日期D23正式节点触发。
2. 交付/未交付只作为D23快照`open_fulfillment`内容，不改变节点日期。
3. D23与D30分别生成独立快照。
4. 不得用首次交付替代D23，也不得用CP03_POST代理数据冒充正式快照。
5. 本轮不修改`runCP01()`、`settle()`或OBS02正式规则。

### 6.3 日内CP边界：已知相对顺序与未决精确边界

CV-02 V1.1 §2.3明确的CP03业务相对顺序：

`当日接单 → 发货前取消资格检查/用户确认/适用取消 → FIFO发货 → 保存原日末快照 → 动态风险判断`

现有原件支持：
- A4-02适用取消在当日FIFO之前；
- 日末快照在当日FIFO业务完成之后；
- 日末快照先于后续动态风险判断。

但现有原件没有唯一确定：
1. D23 OBS02快照绑定哪个精确CP03子阶段/事件名；
2. CV-03 A4-04同日风险判断点为`CP03_POST`时，快照是CP03_POST内部风险判断之前的独立写入，还是另一个日末事件；
3. D30 final snapshot相对`settle()`、SYS02任务完成及最终冻结的精确先后；
4. 快照写入失败是否阻断当日推进或D30冻结。

因此：
- `D23_OBS02`、`D30_SYS02`仅为业务`checkpoint_code`候选值，不等于现有CP代码。
- 快照相对CP03_POST风险判断及D30 SYS02冻结的精确顺序登记为`OPEN / NEEDS_CV00_COORDINATION`。
- 不将“FIFO后、动态风险判断前捕获”或“D30冻结前捕获”写成正式CP规则或LOCKED设计。

### 6.4 快照逻辑结构（PROPOSED）

| 字段 | 目的 | 当前状态/限制 |
|---|---|---|
| `snapshot_id` | 单个不可变快照唯一标识 | 无；PROPOSED |
| `run_id` | 区分不同经营轮次 | 当前SimState无此字段；OPEN |
| `simulated_day` | 模拟日（D23/D30） | 当前`SimState.day`存在 |
| `checkpoint_code` | `D23_OBS02` / `D30_SYS02`业务节点标签 | PROPOSED；精确CP映射OPEN |
| `source_state_version` | 快照捕获时的单调递增状态版本 | 当前无；`SimState.version=3`是结构版本，不可代替 |
| `schema_version` | 快照数据结构版本 | PROPOSED；与state_version分离 |
| `captured_at` | 实际捕获时间戳 | 无；不得与模拟日混用 |
| `capture_source` | 可信引擎/CP事件来源 | PROPOSED |
| `inventory_by_sku[]` | 逐SKU库存字段与未知状态 | PROPOSED |
| `open_fulfillment[]` | 待发货、运输中、交付未回款等状态 | PROPOSED |
| `settlement_rights[]` | 已交付未到账权益，按币种/精度分组 | PROPOSED |
| `unknown_fields[]` | 缺失字段、冲突、不可计算原因 | PROPOSED |
| `snapshot_hash` | 内容完整性核验 | PROPOSED；算法/规范化规则OPEN |

**建议唯一键（PROPOSED）：** `(run_id, simulated_day, checkpoint_code)`。
- 同一键、同一内容hash重复提交：返回既有快照，不重复写入。
- 同一键、不同内容hash：拒绝覆盖并记录冲突。
- 不同run_id之间不得复用快照唯一键。
- `run_id`及`state_version`当前缺失；没有可靠轮次及状态版本前，无法实现可验证的生产级快照幂等。

### 6.5 不可变快照与latestState分离（PROPOSED）

**Immutable snapshot：**
- D23 OBS02和D30 SYS02分别形成独立快照。
- 采用append-only语义；已提交快照不可更新或删除。
- 后续风险处理、用户操作或`latestState`变化不得修改历史快照。
- 重复保存按唯一键及内容hash幂等；同键不同内容进入冲突，不覆盖。

**latestState：**
- 是当前最新经营状态的可变投影/读取对象。
- 可随已确认业务命令更新，但不得回写历史snapshot。
- 需要独立`latest_state_version`及更新时间候选字段；当前未实现。
- 当前`sessionStorage`只是浏览器会话状态，不是持久快照库或跨设备权威状态。

**存储及失败策略：**
- 可信状态存储、snapshot store、operation receipt store的产品/位置/保留期限均OPEN。
- 快照写入失败必须保留明确失败/不可读取状态；不得以`latestState`或CP03_POST历史代理补位。
- 快照写入失败是否阻断D23继续操作、D30最终冻结或只影响历史查看，现有批准规范未明确，登记`OPEN / NEEDS_CV00_COORDINATION`。

### 6.6 三组快照内容及字段边界

**A. 库存资产（逐SKU）**

| 字段 | 来源/定义 | 规则 |
|---|---|---|
| `warehouse_qty` | 当前来源候选为`SimState.onHand[sku]` | 仓内实物数量，包含已预留数量 |
| `reserved_qty` | 当前来源候选为`SimState.reserved[sku]` | `warehouse_qty`子集，不重复相加 |
| `sellable_qty` | 必须来自权威独立字段/可信引擎回执 | 无权威来源且不可售类别未知时`UNKNOWN / NOT_COMPUTABLE` |
| `non_sellable_qty` | 当前无独立字段 | `UNKNOWN`，不得默认0 |
| `inbound_qty` | 当前来源候选为`SimState.inbound[sku]` | 采购在途单独列示，不并入仓内数量 |
| `warehouse_cost` | 仓内成本池 | 包含预留库存，不重复计价；币种/精度缺失时金额不可汇总 |

当前客户端` sellable(state, sku) = onHand - reserved`仅是演示辅助函数，`module-panel.tsx`用于客户端展示；它不是权威独立`sellable_qty`字段或可信引擎回执。不得将其写入生产RISK-05快照作为权威可售数量。

只有可信schema及业务不变量证明不存在不可售库存类别，且SKU、仓库、模拟日、计量单位、统计范围和时点完全一致时，才可提出后端条件性推导；该条件仍为PROPOSED。字段不存在本身不证明不可售类别不存在。

**B. 未完成业务/履约**
- 待发货订单数/订单引用；
- 已发货未交付订单数/运输中数量；
- 交付未回款状态（与待结算权益组避免重复计数）；
- `fulfillment_reserve`仅作为锁定资金备忘项，不是现金收入或额外资产；
- 金额或成本币种/精度不明确时只显示可核实状态/数量，不显示不可靠金额。

**C. 待结算权益**
- 已交付未到账订单数；
- 待结算净金额按`currency_code`及`minor_unit_scale`分组；
- 逐记录金额使用`amount_minor`；
- 任一记录缺币种、精度或完整性时金额为`UNKNOWN / NOT_COMPUTABLE`；不跨币种相加、不伪造精度；
- 当前`receivableCny`为聚合字段，不能证明逐订单币种/精度完整。

### 6.7 历史快照缺失的读取行为

- D23独立快照不存在或不可读取：显示“D23历史快照暂不可读取”。
- D30独立快照不存在或不可读取：显示“D30最终快照暂不可读取”。
- 不得用`latestState`替代历史快照。
- 不得用CV-03历史CP03_POST代理数据冒充OBS02/SYS02快照。
- CV-03 910个历史状态点没有OBS02/SYS02独立记录；D23/D30数据仅供离线字段核验，状态为`PROXY_ONLY_NOT_OBS02_OR_SYS02_SNAPSHOT`。

## 7. G01 / A4-06：下一公开节点及D30回落调度

### 7.1 当前实现核查

- `advanceBlocker()`只检查结算状态、D01和D02：`lib/sim.ts` L717-L722。
- `advance()`每次执行当前日CP03，再进入下一日执行CP01/CP02；到达D30后结算：L724-L737。
- `runCP02()`只处理自然需求、付费需求和资金不足消息；没有D18 EV-M01/D03事件处理：L602-L635。
- `runCP03()`没有EV-D01动态积压事件中断：L648-L702。
- `TASK_DEFS`中D03/EVT-01均写明“本轮不触发”，没有事件触发引擎。
- `Workbench`仅提供“下一天”按钮：`components/workbench/workbench.tsx` L69-L122、L150-L168。
- D30现有`advance()`在完成当前日CP03后调用`settle()`，不会调用D31；这一点与批准方向一致。

### 7.2 公开节点映射（沿用既有节点，不新增节点）

| 公开节点 | 既有任务/对象 | 当前代码差异 |
|---|---|---|
| D01 | D01首次采购 | 当前D01任务为待处理并阻断推进；没有明确的日节点调度对象 |
| D08 | D02首次营销 | 当前D02在首购后立即可处理；`confirmMarketing()`立即运行CP02，没有D08日期门控 |
| D13 | OBS01销售观察 | 当前OBS01在首次承接订单后触发，不是D13日期触发 |
| D23 | OBS02履约/资金观察 | 当前OBS02在首次交付后触发，不是D23日期触发 |
| D30 | SYS02结算 | 当前D30单日结算路径存在；没有快进调度器 |

公开节点清单以既有产品/规则资料为准；本设计不新增公开节点，不把普通到货、交付、回款日擅自列为公开停靠点。

### 7.3 目标调度逻辑（PROPOSED）

1. 读取当前模拟日、当前CP/执行边界、公开节点状态和任务状态。
2. 选择时间顺序上最近的尚未经过公开节点作为快进目标。
3. 若用户未指定目标且所有公开节点均已通过/跳过，则目标回落D30。
4. 对每个中间模拟日逐日执行同一经营引擎；不得直接把`day`改成目标日。
5. 每日执行前后检查强制前置任务及隐藏事件：
   - D18：CP02生成需求后、接单前检查EV-M01/D03。
   - EV-D01：在批准的CP03动态积压检查点判断。
6. 隐藏强制事项触发时立即停止快进，保留已提交状态和事件上下文。
7. 事件处理完成后不自动恢复；必须由用户主动继续。
8. 到达D30后完成当日业务、保存D30快照、完成SYS02并冻结；不运行D31。

### 7.4 必须修正的当前门控差异

- 当前`advanceBlocker()`在D02未完成时从D01后即阻断推进；但既有D08营销节点要求营销决策在D08发生。未来实现需按正式日期映射D02门控，不能让D02在D01完成后自动成为立即阻断项。
- 当前`confirmMarketing()`在确认时直接调用`runCP02()`；若正式营销决策节点为D08，需确保D01至D07按既有规则处理自然需求，而不提前产生D08营销行为。
- OBS01/OBS02应由正式D13/D23节点触发，而不是由首次承接/首次交付触发。
- 以上是代码映射差异；规则含义不由CV-04单独修改，须CV-02/00确认映射后进入后续实现。

### 7.5 执行边界和幂等

建议为每日CP边界保留执行标记或权威事件账本，避免快进中断后重跑已经完成的CP。当前只有`cp02Day`，没有同等的CP01/CP03执行标记。

新增`cp01_completed_day`、`cp03_completed_day`、`last_checkpoint`、`fast_forward_target_day`、`pause_reason`等字段属于PROPOSED。字段是否落在SimState或服务端持久状态中，待架构决策。

---

## 8. 建议的逻辑架构（不代表已创建API或数据库）

```mermaid
flowchart LR
    UI[Existing UI] --> CMD[Proposed Command Boundary]
    AI[AI Draft / Advice] --> CMD
    CMD --> AUTH[Trusted Business Engine]
    AUTH --> RULE[Rules and State Transition]
    AUTH --> TX[Atomic Transaction Boundary]
    TX --> STATE[(Authoritative State Store - OPEN)]
    TX --> RECEIPT[(Operation Receipt Store - OPEN)]
    AUTH --> SNAP[(Immutable Snapshot Store - OPEN)]
    AUTH --> UI
```

- UI/AI只提交经过确认的命令，不直接更新账本。
- 可信业务引擎验证任务状态、订单状态、日期资格、用户确认和状态版本。
- 交易边界负责原子更新订单、库存预留、履约资金预留和操作回执。
- 权威状态、操作回执、快照存储位置均为OPEN；不在本轮选型。
- 本轮没有新增真实API、数据库schema、migration、server action或部署配置。

---

## 9. 技术依赖及OPEN事项

| 编号 | 事项 | 当前状态 | 影响/限制 |
|---|---|---|---|
| CV04-OPEN-01 | 权威经营状态与回执持久化位置/技术栈未定 | OPEN / BLOCKED | G02/G03/G04/G01跨请求可靠性；本轮不选型 |
| CV04-OPEN-02 | A4-01持续异常阈值和持续性判定未定 | OPEN / BLOCKED | EXCEPTION进入条件不可编码 |
| CV04-OPEN-03 | UNKNOWN_OUTCOME回执字段、读取权限及对账责任未定 | OPEN / BLOCKED | 无法定义最终恢复流程 |
| CV04-OPEN-04 | 独立取消fixture标识、创建与隔离范围未定 | OPEN / BLOCKED | G03不能安全限定指定订单 |
| CV04-OPEN-05 | 用户未确认时CP03行为 | RESOLVED_BY_DECISION / NOT_LOCKED | 按DECISION-01：不取消、不挂起、不等待；CP03正常FIFO。实现及测试仍未完成；不关闭CV06历史审计记录 |
| CV04-OPEN-06 | 订单版本字段及事务存储方式未定 | OPEN / BLOCKED | 取消/FIFO订单级互斥不能实现 |
| CV04-OPEN-07 | RISK-04计划未执行字段语义及reason枚举未定 | OPEN / BLOCKED | 资金不足分支NOT_COMPUTABLE |
| CV04-OPEN-08 | 日级营销支出权威来源未定 | OPEN / BLOCKED | 同日RISK-04无法稳定回溯 |
| CV04-OPEN-09 | 金额逐记录币种代码与最小单位精度未在当前程序实现 | OPEN / BLOCKED | 生产RISK-04及RISK-05待结算金额不可可靠汇总 |
| CV04-OPEN-10 | OBS02现有交付触发与D23日期节点不一致 | FAIL_STATIC / OPEN_FOR_IMPLEMENTATION_ALIGNMENT | 正式D23保持；当前代码不得覆盖正式规则 |
| CV04-OPEN-11 | D01/D08/D13/D23公开节点代码日期门控未实现 | OPEN / BLOCKED | G01节点映射不完整 |
| CV04-OPEN-12 | EV-M01/D03及EV-D01/EVT-01当前main无事件实现 | OPEN / BLOCKED | 隐藏事件无法中断快进 |
| CV04-OPEN-13 | state version迁移和旧sessionStorage数据兼容策略未定 | OPEN / BLOCKED | 升级后旧轮次恢复风险 |
| CV04-OPEN-14 | D23/D30快照精确CP边界、保留策略及写入失败行为未唯一确定 | OPEN / NEEDS_CV00_COORDINATION | D23快照相对CP03_POST动态风险判断；D30快照相对SYS02冻结；失败是否阻断推进均待协调 |
| CV04-OPEN-15 | 生产schema是否存在不可售库存类别、权威sellable及non_sellable来源未核实 | UNKNOWN / BLOCKED | 不得默认0或无条件推导可售数量 |
| CV04-OPEN-16 | 不新增正式OrderStatus枚举时，取消事实的权威表示及所有读取模型映射未批准 | PROPOSED / NEEDS_CV00_COORDINATION | V1.1“已取消”枚举候选已撤回；独立追加式取消事实记录仅为候选 |
| CV04-OPEN-17 | 用户确认预览/确认控件在P03既有界面的具体位置与提交时点未实现 | UX_GAP / OPEN | CV05 V1.2只指出订单详情候选；当前main无独立订单详情组件/取消确认控件 |
| CV04-OPEN-18 | `run_id`、单调`state_version`及快照唯一键的权威来源未实现 | OPEN / BLOCKED | 当前SimState无run_id/state_version；`version=3`是结构版本 |
| CV04-OPEN-19 | 快照store的存储位置、append-only权限、hash规范及保留策略未定 | OPEN / BLOCKED | 不创建数据库schema或存储产品选型 |
| CV04-OPEN-20 | `operationId`与`operation_id`正式字段命名及回执payload规范未统一 | OPEN | 语义一致，正式API/schema命名不由本轮擅自固定 |
| CV04-OPEN-21 | 当前仅有逐SKU聚合`reserved`及全局`fulfillReserveCny`，缺订单级预留分配/引用 | OPEN / BLOCKED | 无法证明取消只释放该订单的SKU预留及履约资金预留一次；须先建立权威分配映射 |

---
## 10. 后续测试设计（本轮全部NOT_RUN）

以下为未来验收用例；本轮未执行Build、Lint、Smoke、产品程序、UI/API/DB、单元、集成、并发或E2E测试。

| 用例 | 场景 | 预期 | 当前状态 |
|---|---|---|---|
| G02-T01 | 单次非法输入 | 任务保持原状态，不产生EXCEPTION | NOT_RUN |
| G02-T02 | 达到未来批准的持续异常条件 | 可信引擎设置EXCEPTION；阈值未定前不执行 | BLOCKED |
| G02-T03 | 根因解除、对账通过、任务未完成 | EXCEPTION恢复PENDING | BLOCKED |
| G02-T04 | 权威回执证明操作已提交 | EXCEPTION可恢复COMPLETED | BLOCKED |
| G02-T05 | 客户端超时且结果未知 | UNKNOWN_OUTCOME阻断写入/推进/结束；先查回执 | BLOCKED |
| G02-T06 | 同operationId同payload重复请求 | 返回原回执，不重复执行 | BLOCKED |
| G02-T07 | 同operationId不同payload | 拒绝冲突 | BLOCKED |
| G03-T01 | D18承接订单，D20 CP03取消检查 | 不具备资格，不取消，正常FIFO | NOT_RUN |
| G03-T02 | D18承接订单，D21 CP03 FIFO前检查 | 达到日期资格；仍须有效确认及提交前复核 | NOT_RUN |
| G03-T03 | 达到资格但用户未确认/未响应/无有效凭证 | 不取消、不挂起、不等待；CP03及其他订单正常FIFO；无取消专属副作用 | NOT_RUN |
| G03-T04 | 用户明确确认并通过提交前复核 | 只对指定fixture进入取消事务 | BLOCKED |
| G03-T05 | 预览后订单已发货/已交付 | 权威复核拒绝取消；不得使用过期预览 | BLOCKED |
| G03-T06 | 取消与FIFO并发竞争同一订单 | 订单级原子互斥，恰好一个动作成功 | BLOCKED |
| G03-T07 | 同operationId、同payload重放 | 返回原持久回执；资源只释放一次 | BLOCKED |
| G03-T08 | 同operationId、不同payload | 拒绝冲突 | BLOCKED |
| G03-T09 | 新operationId再次取消已有取消事实订单 | 拒绝，不重复释放资源 | BLOCKED |
| G03-T10 | 取消事务中途失败 | 取消事实、回执、SKU预留、履约预留、净GMV全部回滚 | BLOCKED |
| G03-T11 | 取消命令结果未知 | 查询原operationId权威回执；未知未解除不得盲重试/推进 | BLOCKED |
| G03-T12 | 状态枚举及操作集合核查 | 不新增OrderStatus正式枚举、不新增OP09/挂起状态/售后机制 | NOT_RUN |
| G03-T13 | `accept_day`字段映射 | 证明Order.day是权威成功承接日后才可用于资格 | BLOCKED |
| G03-T14 | 订单级SKU/履约预留分配 | 只释放指定订单实际占用预留一次；其他订单及SKU聚合守恒 | BLOCKED |
| G04-T01 | 当日实际付费支出>0，付费承接=0 | CP03_POST普通非阻断提示 | NOT_RUN |
| G04-T02 | 只有自然需求承接 | 不计入付费承接 | NOT_RUN |
| G04-T03 | 只有EV-M01外部事件承接 | 不计入付费承接 | NOT_RUN |
| G04-T04 | 当日付费承接>0 | 不显示零付费承接提示；不作因果结论 | NOT_RUN |
| G04-T05 | 营销日支出金额、币种代码或精度缺失/冲突 | UNKNOWN / NOT_COMPUTABLE，不按0、不合并冲突组 | NOT_RUN |
| G04-T06 | 计划因资金不足未执行但预算/attempted/failed/reason/CP02_PRE记录缺失 | NOT_COMPUTABLE | NOT_RUN |
| G04-T07 | 多币种同日营销支出 | 分币种/精度组汇总，不跨组相加 | NOT_RUN |
| G04-T08 | TEST-V1使用CNY cents | 仅测试口径，不作为生产默认 | NOT_RUN |
| G05-T01 | D23到达但尚无交付 | 按正式日期触发OBS02；快照履约分组可为空/未知 | NOT_RUN |
| G05-T02 | D23之前已发生首次交付 | 不提前触发D23 OBS02；交付仅进入履约事实 | NOT_RUN |
| G05-T03 | D23 CP03 FIFO完成后到达快照候选点 | 捕获原日末状态；精确CP阶段仍待协调 | BLOCKED |
| G05-T04 | D23快照保存后latestState变化 | 原snapshot不可变 | BLOCKED |
| G05-T05 | 同run/day/checkpoint及相同hash重复保存 | 返回既有快照，不重复写入 | BLOCKED |
| G05-T06 | 同run/day/checkpoint但不同hash | 冲突拒绝，不覆盖历史 | BLOCKED |
| G05-T07 | D30当日业务完成及最终冻结 | 保存D30独立快照；冻结后不运行D31；快照与SYS02冻结先后须先明确 | BLOCKED |
| G05-T08 | D23/D30独立快照不存在 | 显示历史快照暂不可读取，不以latestState或CP03_POST代理替代 | NOT_RUN |
| G05-T09 | 金额缺currency_code/minor_unit_scale | 不汇总、不补0；仅显示可核实数量/状态 | NOT_RUN |
| G05-T10 | 无权威sellable_qty且non_sellable_qty未知 | UNKNOWN / NOT_COMPUTABLE；不使用客户端onHand-reserved | NOT_RUN |
| G05-T11 | 可信schema证明无不可售类别且统计范围/单位/时点一致 | 才可提出条件性后端推导，须带可追溯回执 | BLOCKED |
| G05-T12 | CP03_POST历史代理被尝试当作OBS02/SYS02快照 | 拒绝替代，标记代理来源 | NOT_RUN |
| G05-T13 | 快照写入失败 | 保留失败/不可读取事实，不用latestState替代；是否阻断推进待CV-00决定 | BLOCKED |
| G01-T01 | 仍有下一个公开节点 | 快进停在最近节点 | NOT_RUN |
| G01-T02 | 所有公开节点通过/跳过，无其他目标 | 回落D30 | BLOCKED |
| G01-T03 | 快进经过中间日期 | 每日同一引擎执行，不跳日 | BLOCKED |
| G01-T04 | D18 CP02隐藏强制事件触发 | 立即中断，未接单 | BLOCKED |
| G01-T05 | EV-D01在CP03触发 | 按批准CP边界中断 | BLOCKED |
| G01-T06 | 事件处理完成 | 不自动恢复，等待用户主动继续 | NOT_RUN |
| G01-T07 | D30结束 | 完成当日业务后冻结，不运行D31 | NOT_RUN |

所有用例均为未来验收设计，不构成程序测试结果。CV-06 V1.0原70项测试计划及其PASS/FAIL/BLOCKED/NOT_RUN历史状态不在本轮修改；其AUD-A4-02决策前审计记录保持原件，程序实施与测试仍未完成。

---
## 11. 验收与权限声明

- A4-02补充审批方案A已纳入技术分支设计：未确认时不取消、不挂起、不等待，CP03正常FIFO；确认取消分支保留提交前复核、订单级互斥、稳定operationId及幂等回执。
- A4-05正式D23 OBS02日期触发与当前main首次交付触发差异已定位；D23/D30不可变快照与latestState分离方案已提出。
- 字段/模块状态及跨专业一致性见配套V1.2字段矩阵与跨专业一致性矩阵。
- 新字段、取消事实记录、事务、回执、快照、状态版本及存储均为PROPOSED/OPEN/BLOCKED，不是当前实现。
- A4-02整体保持`APPROVED / NOT_LOCKED`；A4-05保持`PARTIALLY_APPROVED / NOT_LOCKED`；六项A4审批状态均未改变。
- CV02 V1.1、CV05 V1.2、CV06 V1.0为本轮读取的原始版本；其历史文本不在本轮修改。CV06原审计发现不得因决策补充而静默关闭。
- GitHub代码、分支、commit、PR/Issue：未修改/未创建。
- 正式API、数据库schema、迁移、候选数据库、参数及审批：未修改。
- Build/Lint/Smoke/产品运行/UI/API/DB/程序测试：全部`NOT_RUN`。
- 本轮仅完成只读源码核查、文件/字段对齐及未来实施设计；不构成程序PASS、规则LOCK或项目最终验收。

**汇报：CV-00 ONLY；同一成果副本交CV-07归档。**

---

## 12. V1.1定点修订依据与范围

### 12.1 直接依据

- CV-04原件：`CV04_TECH-ISSUE-001_A4技术实现设计_V1.0.md`、`CV04_TECH-ISSUE-001_A4字段与代码映射矩阵_V1.0.xlsx`、`CV04_TECH-ISSUE-001_A4实施任务拆分与依赖_V1.0.md`、V1.0 SHA清单及Library索引。
- CV-03模型依据：`CV03_TECH-ISSUE-001_A4财务与风险模型增量_V1.0.xlsx`（工作表`03_R04公式口径`、`05_R05字段与分组`、`06_R05历史代理核验`、`06A_R05逐SKU代理`）；`CV03_TECH-ISSUE-001_A4公式口径与边界测试报告_V1.0.md`（§4、§5）；`CV03_TECH-ISSUE-001_A4字段缺口与可计算性清单_V1.0.md`（§2、§4、§6、§7）；CV-03专业回执及SHA清单。

### 12.2 关键来源口径

- RISK-04：CV-03定义实际支出为同日`marketing`账本负现金变动的最小货币单位之和；当前TEST-V1来源单位为CNY cents，但生产逐记录`currency_code`与`minor_unit_scale`缺失。计划预算只属于资金不足未执行的独立分支；缺少可信CP02_PRE记录时保持`NOT_COMPUTABLE / OPEN`。
- RISK-05：CV-03定义`warehouse_qty`包含`reserved_qty`，`reserved_qty`是仓内数量子集；`non_sellable_qty`为缺失/UNKNOWN。TEST-V1有特定离线数量样本，不构成生产schema证明。没有权威`sellable_qty`且不可售类别未知时，不可计算生产可售数量。
- CV-03指出RISK-05待结算金额须按币种分组，逐记录币种/精度缺失时不得跨币种汇总。本次仅定点修订RISK-04金额字段及RISK-05库存数量字段，不扩大修订RISK-05待结算金额字段。

### 12.3 V1.0保留与状态

- V1.0原文件及其SHA清单保持不变；V1.1是追加式新版本。
- 本次字段名称、字段组合、条件推导均为`PROPOSED`技术设计，不是已实现代码、数据库schema或正式业务规则。
- A4-01/04/05仍为`PARTIALLY_APPROVED`；A4-02/03/06仍为`APPROVED`；六项均`NOT_LOCKED`。
- 不修改GL-CR01至GL-CR08、正式参数、TEST-V1、CONFIG_APPROVED、GitHub或正式数据库。
- 本轮未执行Build、Lint、Smoke、产品程序、API、数据库或程序测试；相关测试状态均为`NOT_RUN`。


## 12. V1.2来源、版本与跨专业对齐依据

### 12.1 直接任务依据
- `TECH-ISSUE-001_CV00_CV04_A4-02取消FIFO与A4-05快照技术对齐任务书_V1.0.md`
- `TECH-ISSUE-001_CV00_A4正式审批记录_V1.0.md`
- `TECH-ISSUE-001_CV00_A4-02用户未确认分支补充审批记录_V1.0.md`（`TECH-ISSUE-001-A4-02-DECISION-01`）

### 12.2 专业输入
- CV-02：`CV02_TECH-ISSUE-001_A4获批澄清条款增量_V1.1.md`，§2.2、§2.3、§2.5。
- CV-03：`CV03_TECH-ISSUE-001_A4财务与风险模型增量_V1.0.xlsx`，工作表`01_G03公式口径`、`02_G03边界测试`、`05_R05字段与分组`、`06_R05历史代理核验`、`06A_R05逐SKU代理`、`07_快照与latestState`；另见公式报告及字段缺口清单V1.0。
- CV-04：V1.1技术设计、V1.1字段映射矩阵及V1.0实施任务拆分。
- CV-05：当前根目录V1.2状态文案与布局候选、交互矩阵增量；历史V1.2草稿不混用。
- CV-06：独立规格审计报告V1.0及测试计划V1.0；仅作为审计时点证据，不改写其历史状态。
- 数据库候选：V0.5 f75与V0.6.1均只读；V0.5为活动候选基线，V0.6.1为DRAFT追加候选。

### 12.3 GitHub只读证据
- Repository：`toolman00861/Zhihu-Hackathon`
- Branch：`main`
- HEAD：`77676e21f957fcc859154dfd754e534a42b7f7cf`
- Tree SHA：`aa1dd41c46e323a46dc812155040250503fc0499`
- `lib/sim.ts` Blob：`8717396984a9fe76cb92cfc060402f14fc22935c`
- `components/sim-provider.tsx` Blob：`7a7d48a4c8bdf94a8b2afe932ee3377b91eacddd`
- `components/workbench/task-form.tsx` Blob：`cc242db6be974adfd79bb0965cb2fd43f14d170b`
- `components/workbench/module-panel.tsx` Blob：`004a080d0269ed89995a2368c3209efa624e36e0`
- 递归Tree未发现`app/api`路由、数据库迁移、ORM schema或数据库客户端。

### 12.4 历史状态处理
- V1.0/V1.1设计、V1.0字段矩阵、V1.0实施任务拆分均保留原件。
- V1.1中“OrderStatus新增已取消状态”的建议在V1.2撤回，不作为实施依据；V1.2不新增正式订单状态枚举。
- CV-00补充审批解决了“未确认时CP03是否继续FIFO”的决策分支；CV02 V1.1、CV05 V1.2及CV06 V1.0历史文件不在本轮修改。
- CV06 AUD-A4-02决策前审计文本保留；决策分支后续获补充批准，但取消事务、UX、程序实现与测试仍未完成。
- 所有新技术字段和存储方案均为PROPOSED/OPEN；无任何LOCK或代码实施。