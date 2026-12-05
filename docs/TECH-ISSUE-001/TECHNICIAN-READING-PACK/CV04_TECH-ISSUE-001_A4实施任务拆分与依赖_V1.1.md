# CV-04｜TECH-ISSUE-001 A4实施任务拆分与依赖 V1.1

- 任务编号：`TECH-ISSUE-001-CV04-A4-TECH-PLAN-001`
- 本轮对齐：`TECH-ISSUE-001-A4-CROSS-FUNCTIONAL-ALIGNMENT-ROUND-01-CV04`
- 文件性质：技术工作包建议（PROPOSED），不是代码实施授权
- 基线：GitHub `main` / `77676e21f957fcc859154dfd754e534a42b7f7cf`
- Tree SHA：`aa1dd41c46e323a46dc812155040250503fc0499`
- 数据库候选基线：`MASTER-CANDIDATE V0.5 / f75 SHA / DRAFT`
- 日期：2026-12-04
- 当前状态：`ALIGNMENT_DESIGN_DELIVERED / IMPLEMENTATION_NOT_AUTHORIZED / NOT_LOCKED`
- 版本关系：V1.1追加更新WP03/WP05依赖；WP01/02/04/06/07/08范围沿用V1.0；V1.0原件保留。

## 1. 执行原则

1. 本轮只完成只读源码核查、技术设计、字段映射、跨专业一致性追踪及未来实施依赖。
2. 不修改GitHub，不创建分支/commit/PR/Issue，不运行Build、Lint、Smoke、产品、API、数据库或程序测试。
3. 所有工作包均为未来建议；须经CV-00明确实施授权及基线确认后方可启动。
4. A4-01/04/05仍为PARTIALLY_APPROVED；A4-02/03/06为APPROVED；六项全部NOT_LOCKED。
5. 不新增OP09、任务模板、事件、正式参数、订单挂起状态、售后机制或未经批准的正式状态枚举。
6. 不新增正式`OrderStatus`“已取消”枚举。V1.1该候选已在V1.2技术设计中撤回；取消事实权威表示仍为PROPOSED/OPEN。
7. 正式主数据库仍UNKNOWN；V0.5 f75为活动候选基线；V0.6.1仅为DRAFT追加候选。CV-07负责统一暂存/合并，不建立第二主库。
8. 本轮不向CV-02/03/05/06派发任务；其原件仅作为一致性核对输入。跨专业后续协调由CV-00统一安排。

## 2. 工作包拆分

| WP | 工作包 | 范围 | 主要交付 | 前置依赖 | 当前状态 |
|---|---|---|---|---|---|
| CV04-A4-WP01 | 权威命令执行边界 | UI/AI与可信经营引擎分层；命令校验、权威状态及状态版本边界 | 架构接口草案、命令流程 | CV-00未来实施授权；权威状态存储技术选型OPEN | PROPOSED |
| CV04-A4-WP02 | G02任务状态与操作回执 | 六状态状态机；EXCEPTION进入/恢复；稳定operationId、回执、UNKNOWN_OUTCOME核查 | 状态转换表、回执逻辑结构、异常恢复流程 | CV-02持续异常规则；CV-00确认回执治理；字段命名统一OPEN | BLOCKED（细节OPEN） |
| CV04-A4-WP03 | G03取消/FIFO原子交易 | 指定独立fixture、accept_day资格、有效确认、未确认正常FIFO、提交前复核、订单级CAS/互斥、幂等回执、资源一致性 | 取消交易设计、取消事实记录候选、事务写集、竞态方案 | fixture隔离；Order.day→accept_day权威映射；Order.version/事务存储；订单级SKU预留及履约资金预留引用；不新增状态枚举的取消事实表示；确认控件位置 | BLOCKED（决策分支已批准；实现依赖OPEN） |
| CV04-A4-WP04 | G04 RISK-04同日核对 | 日级实际付费支出、付费来源承接计数、CP03_POST评估 | 日级字段与风险判断接口 | CV-03字段/公式；逐记录币种精度；CV-02未执行分支 | PROPOSED |
| CV04-A4-WP05 | G04 RISK-05快照 | D23 OBS02日期触发、D30 SYS02最终快照、三组分项、append-only snapshot、latestState分离、历史缺失回执 | Snapshot逻辑模型、字段映射、捕获顺序及读取接口草案 | D23与交付触发分离；run_id/state_version；快照store；精确CP边界；币种精度与权威库存字段 | BLOCKED（实现/捕获边界OPEN） |
| CV04-A4-WP06 | G01快进调度 | 下一公开节点、D30回落、逐日执行、事件中断及用户恢复 | Scheduler流程、节点映射和中断条件 | CV-02公开节点/隐藏事件CP边界 | PROPOSED |
| CV04-A4-WP07 | 旧状态兼容与迁移 | sessionStorage v3兼容、状态版本迁移、旧订单缺失字段处理 | 迁移方案和回滚边界 | CV-07基线/历史数据核验；权威状态存储方案 | BLOCKED |
| CV04-A4-WP08 | 实施验收与独立复核 | 自动化/集成/并发/恢复/快照测试及证据整理 | 测试用例、执行证据、缺陷报告 | 真实实现版本、测试环境及单独测试授权；CV-06独立审计 | NOT_STARTED |

## 3. WP03｜A4-02取消/FIFO依赖更新

### 3.1 已解决的决策依赖

`TECH-ISSUE-001-A4-02-DECISION-01`已由用户于2026-12-04明确批准方案A：
- 无明确确认/未响应/无有效确认：不执行取消；
- 不建立订单取消挂起/等待状态；
- CP03继续正常FIFO；
- 不暂停整个CP03或其他订单；
- FIFO成功发货后不得再走发货前取消；
- 原子互斥、稳定operationId、幂等回执、资源一致性要求全部保留。

因此V1.0中“用户未确认时CP03继续边界未定”的决策阻断已在决策层解决。CV06 V1.0的AUD-A4-02决策前审计记录保持历史原件，不因补充审批而静默关闭。

### 3.2 仍未解决的技术依赖

1. 独立测试fixture的权威标识、创建/隔离与订单选择范围；
2. `Order.day`是否可作为权威`accept_day`，及旧订单缺失字段处理；
3. `Order.version`或等效条件更新/锁定机制；
4. 不新增正式OrderStatus枚举时，取消事实的权威持久化表示及FIFO/订单查询/GMV读取模型的一致映射；
5. 稳定`operationId`、payload hash、权威持久回执及查询接口；
6. 取消交易与FIFO共享订单级事务/竞争边界；事务存储位置OPEN；
7. 当前`reserved`与`fulfillReserveCny`均为聚合值，缺少订单级SKU reservation ref及履约资金 allocation ref，无法证明只释放指定订单预留一次；
8. CV-05 V1.2所列P03订单详情候选位置在当前main并不存在独立详情组件；具体确认控件与提交时点仍为UX_GAP；
8. 未知提交结果的回执查询及A4-01阻断处理。

## 4. WP05｜A4-05快照依赖更新

### 4.1 已确认的业务方向

- D23是正式OBS02日期节点；交付事实只影响快照内容，不提前触发OBS02。
- D30是SYS02/最终复核节点；当日业务完成后冻结，不运行D31。
- D23/D30历史快照不可变，`latestState`独立更新。
- 库存资产、未完成履约、待结算权益三组分开。
- `warehouse_qty`包含`reserved_qty`；无权威`sellable_qty`且不可售类别未知时显示UNKNOWN/NOT_COMPUTABLE。
- 金额逐记录绑定`currency_code`及`minor_unit_scale`；缺失不汇总、不补0。
- 历史CP03_POST代理不得冒充OBS02/SYS02快照。

### 4.2 仍未解决的技术依赖

1. 当前`runCP01()`按首次交付触发OBS02，需未来按D23日期节点对齐；
2. 当前无`run_id`及单调递增`state_version`；`SimState.version=3`是结构版本；
3. 当前无immutable snapshot store、append-only权限、snapshot hash及保留策略；
4. 当前无权威`latestState`持久投影；
5. 精确CP边界未唯一确定：CV-02仅明确“取消→FIFO→保存原日末快照→动态风险判断”；D23快照相对CP03_POST、D30快照相对SYS02冻结的先后仍`OPEN / NEEDS_CV00_COORDINATION`；
6. 快照写入失败是否阻断D23继续操作或D30冻结尚未批准；
7. `sellable_qty`权威字段及`non_sellable_qty`生产schema仍UNKNOWN；
8. 待结算/成本金额逐记录币种与精度缺失，生产金额汇总仍不可计算。

## 5. 依赖关系（未来建议，不是本轮派发）

```mermaid
flowchart TD
    A[CV-00明确未来实施授权] --> B[WP01权威命令边界]
    B --> C[WP02操作回执/状态治理]
    B --> D[WP03取消/FIFO原子事务]
    B --> E[WP04 RISK-04]
    B --> F[WP05 D23/D30快照]
    G[已批准A4规则及正式CP契约] --> D
    G --> F
    H[CV-03模型证据] --> D
    H --> E
    H --> F
    I[CV-05 UX候选/既有页面组件核验] --> D
    I --> F
    J[CV-07基线与历史数据核验] --> K[WP07兼容/迁移]
    C --> L[WP08未来验收]
    D --> L
    E --> L
    F --> L
    K --> L
    L --> M[CV-06独立审计]
    M --> N[CV-00复核]
```

依赖图仅记录来源和技术先后，不代表CV-04向其他专业对话派发任务。所有跨专业协调由CV-00统一下达。

## 6. 推荐未来执行顺序

1. CV-00确认后续是否授权服务端权威经营引擎、事务和持久回执实现；本轮不选数据库产品。
2. CV-00集中协调A4-02取消事实表示、确认控件时点、A4-05精确CP快照边界及快照写入失败策略；未确认前相关实现保持BLOCKED。
3. 基于批准范围，由CV-04另行获得代码实施授权后，才可开展WP01/WP02及WP03/WP05。
4. 其他专业原件中的旧OPEN/UX_GAP/审计状态保持原始版本；如需更新，由CV-00统一协调，不由本对话自行派发。
5. 实施完成后另行取得测试授权，建立实际程序测试证据；CV-06独立审计，CV-07按SHA和审批状态暂存/合并，CV-00复核。
6. 本轮不自动触发上述实施步骤。

## 7. 未来验收闸门（全部NOT_RUN）

- **G03未确认：** 有资格但无有效确认时不取消、不挂起、不等待；CP03及其他订单按正常FIFO；无取消专属副作用。
- **G03已确认：** 资格/fixture/确认凭证/提交前状态复核全部通过后才尝试取消；与FIFO竞争同一订单，只有一个成功。
- **G03幂等：** 同operationId同payload返回原回执；同ID异payload拒绝；不同ID不得重复取消；未知结果先查回执。
- **G03资源：** 取消事实、SKU预留、履约预留、净GMV和回执原子一致；事务失败无部分副作用；不新增OrderStatus/OP09/售后机制。
- **G05 D23：** 无交付也按D23触发OBS02；D23前交付不得提前触发OBS02。
- **G05 snapshot：** D23/D30独立不可变；同键同hash幂等、同键异hash拒绝；latestState更新不改变历史快照。
- **G05 unavailable：** 缺快照显示暂不可读取，不以latestState或CP03_POST代理替代。
- **G05字段：** 库存/履约/待结算分组；未知不补0；金额缺币种/精度不汇总；无权威sellable且non_sellable未知时NOT_COMPUTABLE。
- **全局：** 状态/回执/快照持久化、旧状态兼容、权限边界及审计日志可追溯。

## 8. 当前阻断/开放项

- 权威状态、操作回执及快照持久化位置未定；
- fixture隔离及`accept_day`权威映射未定；
- 取消事实记录的权威表示、`Order.version`、事务隔离和操作ID字段命名未定；
- 订单详情确认控件及提交时点尚未在当前main实现；
- D23 OBS02交付触发差异尚未修复；
- D23/D30快照精确CP边界、写入失败策略及保留策略未定；
- `run_id`/`state_version`缺失；
- `sellable_qty`/`non_sellable_qty`生产字段及金额逐记录币种精度未核实；
- 所有程序测试NOT_RUN；CV06原测试计划及历史缺陷不因本轮更新而关闭。

## 9. 权限与状态

本任务拆分仅为`PROPOSED`。未获得CV-00独立代码实施授权前，不启动WP01–WP08代码变更；测试用例均为未来计划，当前全部`NOT_RUN`。不得把设计交付标记为程序PASS、LOCKED、正式主库合并或项目最终验收。

**汇报：CV-00 ONLY；同一成果副本交CV-07归档。**