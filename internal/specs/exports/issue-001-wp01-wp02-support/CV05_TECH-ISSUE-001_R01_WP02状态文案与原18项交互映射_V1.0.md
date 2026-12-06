# CV-05｜TECH-ISSUE-001 R01 WP02未知结果UX状态与交互映射 V1.0

- **子任务：** `TECH-ISSUE-001-CV00-P0-REMEDIATION-ROUND-01-CV05`
- **主工作包：** `TECH-ISSUE-001-CV00-P0-REMEDIATION-ROUND-01`
- **专业：** CV-05 用户体验与视觉设计
- **权限：** A2，仅UX状态、文案与既有18项交互映射
- **汇报：** CV-00 ONLY
- **状态：** `COMPLETED_WITH_UX_GAP / CV00_REVIEW_PENDING / DRAFT / NOT_LOCKED / STANDBY`
- **执行日期：** 2026-12-06（UTC+8）

## 1. 结论摘要

1. `UNKNOWN_OUTCOME`必须作为**操作结果核查提示**独立呈现，不是第七种`TaskStatus`，也不等于`EXCEPTION`、`REJECTED`或`DEFINITE_ROLLBACK`。
2. 未取得同一原`operationId`的权威终态前，相关写入、时间推进及经营结束持续阻断；禁止盲目重复提交或生成新`operationId`。
3. `found=false`仅表示本次查询未读到回执，不证明原操作未执行或完整回滚；HTTP 500等不确定响应同样保持UNKNOWN。
4. 页面刷新、重开、客户端重启或网络恢复不构成终态，不得清除原阻断；必须恢复同一原`operationId`及权威待核验状态。
5. `COMMITTED`只在同一原`operationId`的权威持久回执确认后显示；操作已提交不自动等于任务已完成。
6. `DEFINITE_ROLLBACK`只有在权威证据证明原操作未提交且完整回滚后才能显示；不得从`found=false`、HTTP错误、单次ROLLBACK调用或`REJECTED`标签推断。
7. 既有18项交互可承载主要状态展示与门控：第2、4、6、7–13、16、17、18行；第16行为主要状态及回执查看位置，第2/17行为刷新恢复位置。
8. 原第16行“查看回执”可作为复用候选，查询目标必须是原`operationId`。查看回执只是只读查询，不等于状态恢复；查询未决时仍阻断。
9. 主要UX缺口是未知状态跨刷新持久恢复、确定回滚的权威证据及REJECTED无副作用语义。相关能力当前未被证明实现。
10. 不新增页面、按钮、交互ID、OP、任务、事件、TaskStatus或OrderStatus；不修改真实UI。

## 2. 输入、基线与证据边界

### 2.1 已读取的主要输入

- CV-00 R01 WP02未知结果UX状态映射任务书V1.0。
- CV-06 R02增量独立审计报告V1.0（OBS-R02-01至04）。
- CV-00 R02三专业集中整合报告V1.0及CV-06接收增量V1.0。
- CV-05 R02交互矩阵V1.5、状态文案V1.5、字段依赖/UX缺口V1.3。
- CV-04 R02技术依赖闭合增量V1.0及实施前置与依赖审查矩阵V1.0。
- CV-04 R01阶段0/WP01/WP02技术依赖与设计增量V1.0、核查矩阵V1.0及专业回执V1.0。
- CV-04历史A4技术实现设计V1.2（仅作为历史技术候选，不作为当前已批准实现）。
- CV-02 R02残余业务规则澄清V0.1。
- A4正式审批V1.0及A4追加审批V1.1。
- CV-02 R01 WP02业务语义定点澄清任务书V1.0。

### 2.2 证据状态

- CV-06 R02已将OBS-R02-01、02、03判为FAIL，OBS-R02-04判为BLOCKED/GAP_OPEN；R02-RISK-01继续HIGH/OPEN。
- CV-04 R02矩阵确认WP02依赖WP01，当前为`PARTIAL_IMPLEMENTATION_PRESENT / GAP_OPEN / TEST_NOT_RUN`。
- CV-04 R01已经交付WP02候选状态机及原operationId对账设计，但其新增状态、字段、接口、事务方案均为`PROPOSAL`，不是批准schema或已实现能力。
- CV-02 R02交付只处理撤回/FIFO等残余业务规则，不构成WP02业务语义澄清。
- CV-02 R01 WP02业务语义任务书已发布，但本轮检索未取得对应正式交付。因此REJECTED是否等于“明确拒绝且无副作用”、终态后的允许动作等，保留`UNKNOWN / BUSINESS_DEPENDENCY`。

### 2.3 A4-01边界

A4-01当前为`PARTIALLY_APPROVED / NOT_LOCKED`。已批准方向包括：`UNKNOWN_OUTCOME`不是第七种任务状态；未知结果先查权威回执；核验前阻断写入、推进及结束；禁止盲目重试。持续异常阈值、权威回执字段/存储、对账责任及其他未批准细节继续UNKNOWN。UI仅展示/发起经授权请求，AI仅解释/建议，不直接写入任务状态。

## 3. UNKNOWN_OUTCOME全生命周期UX矩阵

### 3.1 UNKNOWN_OUTCOME

**展示条件：** 原命令已提交或尝试，存在原`operationId`，但尚未取得权威终态；或服务端响应、回执证据不确定。

**中文候选文案：**

> 操作提交结果待核验。请勿重复提交。系统将核对原操作编号及权威回执。核验完成前，相关写入、时间推进及经营结束保持阻断。

**English candidate:**

> The operation result is pending verification. Do not resubmit. The system will check the original operation ID and authoritative receipt. Related writes, time advancement, and round completion remain blocked until verification is complete.

允许：只读查看；使用同一原`operationId`查询权威回执。

禁止：重新提交原业务命令、创建新`operationId`替代原操作、推进时间、结束经营、将UNKNOWN改写为EXCEPTION/REJECTED/DEFINITE_ROLLBACK。

### 3.2 found=false

**中文候选文案：**

> 本次查询暂未找到原操作回执。该结果不代表原操作未执行或已完整回滚。请勿重复提交；相关写入、时间推进及经营结束继续阻断。

**English candidate:**

> No receipt was found in this check. This does not prove that the operation was not executed or fully rolled back. Do not resubmit; related writes, time advancement, and round completion remain blocked.

只允许针对同一原`operationId`进行只读查询。`found=false`不是终态，不得解除阻断。

### 3.3 HTTP 500及其他不确定响应

**中文候选文案：**

> 服务端返回不确定响应，原操作结果仍待核验。请勿重复提交。系统将使用原操作编号核对权威回执。

**English candidate:**

> The server returned an uncertain response. The original operation result is still pending verification. Do not resubmit. The system will check the authoritative receipt using the original operation ID.

不得将HTTP 500按普通REJECTED处理；网络恢复也不自动清除UNKNOWN。

### 3.4 COMMITTED

**展示条件：** 同一原`operationId`的权威持久回执明确为COMMITTED，且与原操作身份一致。

**中文候选文案：**

> 原操作已提交，且同一原操作编号的权威回执已确认。同一原操作的重复请求不得再次产生业务副作用。任务是否完成，仍以可信业务引擎的任务状态为准。

**English candidate:**

> The original operation has been committed, as confirmed by the authoritative receipt for the same operation ID. A duplicate request for the same original operation must not produce additional business side effects. Task completion remains subject to the trusted engine's task state.

只显示操作已提交，不自动显示任务COMPLETED或经营结束。若是取消命令，只有权威取消成功回执才显示“发货前取消已完成”。

### 3.5 REJECTED但无副作用语义未确认

当前回执结构中存在`REJECTED`，但单独的REJECTED标签不能由CV-05解释为完整回滚或零业务副作用。CV-02 R01业务澄清尚未取得。

**暂定中文文案：**

> 已收到拒绝回执，但当前证据尚不足以确认是否产生业务副作用。操作结果仍待核验，请勿重复提交；相关操作继续阻断。

**English candidate:**

> A rejection receipt was received, but the available evidence is not sufficient to confirm that no business side effects occurred. The result remains under verification. Do not resubmit; related actions remain blocked.

状态：`UNKNOWN / BUSINESS_DEPENDENCY`。不提供“拒绝后重新提交”入口，不解除阻断。

### 3.6 DEFINITE_ROLLBACK

**展示条件：** 权威证据证明原操作未提交且完整回滚；不存在仍在执行、排队或可能迟到提交的同ID事务。

**中文候选文案：**

> 原操作已确认未提交，事务已完整回滚。权威证据确认本次操作没有留下业务副作用。系统不会自动重试。

**English candidate:**

> The original operation is confirmed not to have committed and to have been fully rolled back. Authoritative evidence confirms that this operation left no business side effects. The system will not retry automatically.

最小证据类别：同一原`operationId`身份绑定、事务最终结果、完整写集回滚/状态未改变证据、无迟到提交可能、可追溯对账结论。业务副作用是否完整为零还依赖CV-03财务/库存不变量原件；CV-04 R01报告说明该基线未全部恢复并逐项核读，相关部分保持`SOURCE_DEPENDENCY / UNKNOWN`。具体字段和接口仍为PROPOSAL。

`DEFINITE_ROLLBACK`是技术候选终态/UX事实分类，不是当前已实现schema。不得由found=false、HTTP错误、单次ROLLBACK调用或REJECTED标签推断。

若该原操作是XFI-03取消命令，已批准的XFI-03=B仍适用：前序订单正常FIFO；目标订单到达FIFO队首时停止本轮剩余FIFO；后续订单不得越过；目标订单不显示取消成功。其他一般命令的后续新意图规则仍依赖CV-02澄清。

### 3.7 刷新/重开/客户端重启

**中文候选文案：**

> 上一操作结果仍待核验。原操作编号：{原operationId}。请勿重复提交。相关写入、时间推进及经营结束仍保持阻断。

刷新、重开、客户端重启和网络恢复不是终态。应从权威持久记录恢复同一原`operationId`及UNKNOWN状态。当前unknownOutcome仅在React内存中，未证明跨刷新持久恢复，故本项为UX_GAP/TECH_DEPENDENCY。

若原operationId无法恢复：

> 当前无法读取原操作核查状态。为避免重复执行，相关写入、时间推进及经营结束继续阻断。请勿重新提交。

不得生成新ID替代旧ID。

## 4. 原operationId查询与终态恢复

1. 原`operationId`是本次已提交/尝试操作的唯一查询对象；查询必须使用原ID，不创建替代ID。
2. 原18项第16行已有“查看回执”交互，是最合适的复用位置。候选为让该既有查看回执行为绑定原`operationId`并只读查询，不增加新按钮或交互ID。
3. 当前静态源码存在receipt查询API，路径包含原`operationId`；但当前查询`found=false`处理不安全，不能将其当作终态恢复。
4. 查询回执仅提供核查证据，不等于状态恢复；只有可信业务引擎核验权威终态后，才允许展示COMMITTED或DEFINITE_ROLLBACK。
5. 查询结果仍未知、接口失败、权限失败、版本不一致或found=false，均保持UNKNOWN和持续阻断。
6. 同一原`operationId`的重复请求不得重复产生业务副作用。CV-04提出的同ID同payload返回原回执、同ID不同payload冲突属于技术候选；具体实现和schema仍需审批/实施授权。

## 5. 页面刷新后的持续阻断

- **第2行（P01/SAVE-03）：** 恢复活动轮次时重新呈现原操作待核验状态。
- **第17行（P01/P03恢复）：** 刷新、退出、重开或网络恢复后，恢复同一原operationId及未知锁。
- **第16行（P03/SAVE）：** 显示原操作状态及只读回执查询。
- **第4行（CP01推进）及第6行（CP03 PRE/POST）：** 未核验前不推进可能改变经营状态的时间节点。
- **第7–13行：** 既有采购、营销、物流、事件等写入入口受统一阻断，不允许绕过。
- **第18行（P04/SYS02/REV01）：** 未核验前不完成经营结束/最终复核。

当前前端内存状态不足以保证这些限制。服务端权威状态及写入门控是必要依赖；单纯禁用按钮不构成安全保证。

## 6. 原18项交互映射结论

| 原行 | 位置 | 承载判断 | 本轮用途 |
|---:|---|---|---|
| 2 | P01/SAVE-03 | 部分承载 | 恢复轮次及原operationId |
| 3 | P02/PRE01–03 | 非主位置 | 不得以重新开始绕过原阻断 |
| 4 | P03/CP01 PRE/POST | 可承载门控 | 阻断时间推进 |
| 5 | P03/CP02 PRE/POST | 不直接承载 | 仅查看可信当前信息 |
| 6 | P03/CP03 PRE/POST | 可承载门控 | 阻断可能改变状态的后续推进 |
| 7 | P03/D01 OP01 | 可承载阻断 | 阻断采购写入 |
| 8 | P03/OP02 | 可承载阻断 | 阻断补货写入 |
| 9 | P03/D02 OP03 | 可承载阻断 | 阻断营销写入 |
| 10 | P03/OP04/05/06 | 可承载阻断 | 阻断渠道调整 |
| 11 | P03/OP07/物流 | 部分承载 | 订单事实只读；相关写入阻断 |
| 12 | P03/D03 | 可承载阻断 | 阻断事件操作写入 |
| 13 | P03/EVT-01/OP08 | 可承载阻断 | 阻断重大事件操作写入 |
| 14 | P03/风险 | 只读承载 | 仅展示可信风险事实 |
| 15 | P01–04/AI | 有限解释 | AI解释，不判断或修改状态 |
| 16 | P03/SAVE | 部分承载/核心位置 | UNKNOWN、COMMITTED、DEFINITE_ROLLBACK及原ID查看回执 |
| 17 | P01/P03/恢复 | 部分承载/核心位置 | 刷新/重开后恢复同一状态 |
| 18 | P04/SYS02/REV01 | 可承载门控 | 阻断经营结束及最终复核 |
| 19 | P01–04/来源及可访问性 | 有限/非主位置 | 显示证据来源及不可核实限制 |

**结论：** 既有18项可以承载主要状态文案、统一门控及恢复后的状态展示；但不能替代权威持久化未知状态、原operationId终态对账及完整回滚证明。第16行“查看回执”只能作为查询位置候选，不能被描述为状态恢复。真实控件绑定及程序门控未测试。

## 7. UX_GAP、依赖与需协调事项

| 编号 | 缺口 | 状态 |
|---|---|---|
| UX-WP02-GAP-01 | UNKNOWN_OUTCOME跨刷新/重启持久恢复 | UX_GAP / TECH_DEPENDENCY / OPEN |
| UX-WP02-GAP-02 | 原operationId精确查询与第16行查看回执绑定 | PARTIAL / UX_GAP-CONDITIONAL |
| UX-WP02-GAP-03 | DEFINITE_ROLLBACK权威终态及完整证据 | UX_GAP / EVIDENCE_DEPENDENCY / OPEN |
| UX-WP02-GAP-04 | REJECTED是否证明无副作用 | UNKNOWN / BUSINESS_DEPENDENCY |
| UX-WP02-GAP-05 | HTTP 500及found=false错误分类 | IMPLEMENTATION GAP / OPEN |
| UX-WP02-GAP-06 | 全部写入、推进、结束入口的持续阻断 | UX MAPPING PARTIAL / ENGINE DEPENDENCY OPEN |
| UX-WP02-GAP-07 | COMMITTED与任务COMPLETED区分 | UX COPY MAPPED / EVIDENCE DEPENDENCY |

### CV-02业务依赖

CV-02 R01 WP02业务语义任务书已在Library发布，但本轮未取得正式交付。以下事项保持UNKNOWN：

- REJECTED是否等于未产生任何业务副作用；
- REJECTED与DEFINITE_ROLLBACK的准确区分；
- 一般操作在DEFINITE_ROLLBACK后的允许后续动作；
- A4-01未批准的超时、重试次数、补偿策略及阈值。

### CV-04技术依赖

CV-04 R01设计已取得，但均为PROPOSAL。实施/验收必须遵循阶段0→WP01→WP02；阶段0运行证据及WP01生产存储/身份/运行时尚未闭合。代码、API、schema、DB、部署改动和真实测试均未授权。

## 8. 状态与权限保护

- `UNKNOWN_OUTCOME`不是第七种TaskStatus。
- 不新增TaskStatus、OrderStatus、页面、按钮、交互ID、OP、任务或事件。
- 不把REJECTED等同完整回滚。
- 不将COMMITTED直接等同任务COMPLETED。
- 不将found=false、HTTP错误或客户端超时显示为失败/回滚。
- 不显示未验证的资源释放、取消成功、任务完成或程序PASS。
- `R02-RISK-01 = HIGH / OPEN`继续有效；WP02仍`BLOCKED / GAP_OPEN / TEST_NOT_RUN`。
- A4-01仍`PARTIALLY_APPROVED / NOT_LOCKED`。
- 未关闭任何正式缺陷；未改变任何审批或LOCK状态。
- 未修改真实UI、代码、API、schema、数据库、部署或正式参数。
- Build、Lint、Smoke、API、DB、并发、刷新恢复、故障注入及E2E均`NOT_RUN`。

**最终状态：`COMPLETED_WITH_UX_GAP / CV00_REVIEW_PENDING / DRAFT / NOT_LOCKED / STANDBY`。**