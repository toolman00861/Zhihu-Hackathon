# CV-05｜TECH-ISSUE-001 A4字段依赖与UX缺口清单 V1.2

- 本轮编号：`TECH-ISSUE-001-CV00-A4-SUPPLEMENT-EXECUTION-001-CV05`
- 继承任务：`TECH-ISSUE-001-CV05-A4-UX-UPDATE-001`
- 权限：A2；UX字段映射、状态文案及既有交互矩阵候选维护
- 日期：2026-12-05（UTC+8）
- 研发基线：`DELIVERY-V1.0 + DELIVERY-FINAL`
- 商业证据基线：`ARCHIVE-V1.0`
- 唯一活动候选数据库基线：`MASTER-CANDIDATE V0.5 / f75 SHA / DRAFT`（只读）
- 另行审阅候选：`MASTER-CANDIDATE V0.6.1 / DRAFT / ADDENDUM-01`（只读，不是正式主库）
- 正式主数据库：`UNKNOWN / NOT_AUTHORIZED`
- 文件状态：`DRAFT / NOT_LOCKED / CV00_REVIEW_PENDING`

## 1. 状态定义

- `EXISTING`：CV-04在指定main静态源码中直接发现；不代表运行或测试通过。
- `OFFLINE_VERIFIED`：CV-03离线工作簿/fixture可计算或对账；不代表当前main已有权威生产字段或真实引擎PASS。
- `PROPOSED`：为满足已批准语义提出的候选字段/能力；不是现有API/schema或已批准实现。
- `UNKNOWN`：现有证据不足，不能确认。
- `NOT_COMPUTABLE`：按当前权威字段无法可靠计算；不得显示为0。
- `UX_GAP`：原18项矩阵没有已实现的专用控件；仅在既有行登记候选，不新增交互ID。
- `APPROVED / NOT_LOCKED`：用户已批准业务选择，但尚未正式锁定。
- `PARTIALLY_APPROVED / NOT_LOCKED`：只允许执行已批准方向，剩余实施/技术细节保持OPEN/UNKNOWN。

## 2. A4-02/A4-03｜指定独立测试订单取消

| 关联字段/能力 | 当前证据 | 状态 | UX处理 | 缺口/限制 |
|---|---|---|---|---|
| `Order.id / sku / status / ship state / delivery state` | CV-04 V1.1当前main有订单ID、SKU、status及发货/交付字段；提交前仍需权威重读 | EXISTING（静态） | 展示权威订单状态；已发货/已交付不显示发货前取消候选 | 静态发现不代表真实UI或服务测试通过 |
| `Order.day → accept_day` | `Order.day`为承接时写入日期的候选映射；权威语义仍需实现前核实 | EXISTING（候选映射）/ OPEN | 未核实前不将其称为已确认生产`accept_day` | 不得使用缺失的`pending_since_day`反推历史 |
| 取消资格 | `eligible_day = accept_day + 3`；D18→D19/D20完整→D21 CP03 FIFO前 | 规则APPROVED；程序NOT_RUN | 仅由可信系统核验并展示，不由UI自行计算/写入 | 日期字段映射及真实程序测试仍OPEN/NOT_RUN |
| 用户明确确认 | CV-00补充审批明确只有有效明确确认才可进入取消提交流程 | APPROVED / NOT_LOCKED | 沿用V1.2既有`明确确认取消`候选；只在资格成立、状态可核实且FIFO前可用 | 当前main无专用确认控件/confirmationRef；候选非已实现按钮 |
| 用户未确认/未响应/无效确认 | CV-00补充审批明确：不取消、不挂起，CP03按既有正常FIFO继续 | APPROVED / NOT_LOCKED | 显示“未收到有效取消确认；本次不执行取消。CP03继续按既有正常FIFO处理该订单。” | 不得再记录为等待/暂停待决；正常FIFO可能改变订单及履约数据 |
| 取消专属副作用 | 未确认时没有取消提交、取消凭证、取消专属资源释放或取消净GMV调整 | 依已批准分支 | 将取消动作未发生与正常FIFO变化分开表达 | CV-03 V1.0 G03-T06较早写作订单/资金/库存/GMV不变；不得把它扩大解释为整个CP03无变化，留待CV-00协调模型表述 |
| 取消提交前复核 | A4-02要求再次核查仍未发货/未交付 | APPROVED / NOT_LOCKED | 用户明确确认后显示复核中；复核失败不提交 | 权威状态查询/版本字段/事务仍PROPOSED或UNKNOWN |
| FIFO已成功 | CV-00补充审批及A4-02原规则：FIFO成功发货后不再进入发货前取消路径 | APPROVED / NOT_LOCKED | 显示“该订单已发货，发货前取消不再适用。”；隐藏确认候选 | 当前main没有取消/FIFO原子互斥实现 |
| 订单状态未知 | 任务书要求明确提示无法核实、不能提交取消 | UNKNOWN / NOT_COMPUTABLE | 隐藏/禁用确认候选，显示“当前订单状态暂不可核实，不能提交取消。” | 不自行推定未知状态下FIFO是否执行；由可信引擎按权威状态处理 |
| 提交结果未知 | 稳定`operationId`/权威持久回执尚未实现 | UNKNOWN / OPEN | 查询原operationId；显示“取消提交结果待核验，请勿重复提交。”；不提供盲目重试 | 遵循A4-01既有UNKNOWN_OUTCOME：核查前阻断新写入/推进/结束 |
| 取消/FIFO原子互斥 | CV-04 V1.1提出订单状态条件更新/事务候选；当前main未发现取消函数/事务 | PROPOSED / NOT_IMPLEMENTED | 只显示权威回执，不模拟实现状态 | 订单版本、事务存储、互斥与回执仍OPEN |
| `operationId`/幂等回执 | CV-02/03/04要求稳定ID、同ID同内容返回原回执、同ID异内容拒绝 | PROPOSED / UNKNOWN | 结果未知先核查原回执，不新增重试按钮 | 持久化位置、字段及服务未实现 |
| `fixtureId`/独立测试隔离 | 当前main未见fixture标识/confirmationRef | PROPOSED / NOT_IMPLEMENTED | 只描述指定独立测试订单，不扩展主TEST | fixture创建/选择/隔离范围OPEN |
| 取消状态/凭证 | 当前`OrderStatus`无已取消状态；历史数据无取消状态历史 | UNKNOWN / PROPOSED | 不将“已取消”描述为当前已有枚举；成功只在权威回执确认后显示 | 未来状态/记录映射待技术设计 |
| 库存/资金/GMV影响 | CV-03离线模型定义取消成功后的预留释放、现金不变、净GMV变化等；真实取消函数未运行 | OFFLINE_VERIFIED / PROGRAM_NOT_RUN | 影响预览只读可信引擎返回值；不硬编码fixture金额 | G03取消成功分支不适用于未确认后正常FIFO发货分支 |

## 3. A4-05｜RISK-05字段依赖与快照

| 关联字段/能力 | 当前证据 | 状态 | UX处理 | 缺口/限制 |
|---|---|---|---|---|
| `warehouse_qty` | CV-03定义为逐SKU仓内实物数量，包含reserved；CV-04当前来源为`onHand` | EXISTING来源 / PROPOSED快照映射 | 逐SKU单独展示 | 不得把reserved再次加到仓内数量 |
| `reserved_qty` | CV-03定义为`warehouse_qty`子集；CV-04当前来源为`reserved` | EXISTING来源 / PROPOSED快照映射 | 单独展示，明确为仓内子集 | 不得重复加总 |
| `sellable_qty` | CV-03有TEST-V1离线样本；CV-04当前main只有`onHand-reserved`派生helper，非独立权威生产字段 | UNKNOWN / NOT_COMPUTABLE（生产） | 有权威、独立、完整引擎字段/回执才展示；否则“暂不可计算/数据不足” | 不得由前端用`warehouse-reserved`或`onHand-reserved`自行推导 |
| `non_sellable_qty` | CV-03缺失/UNKNOWN；CV-04 V1.1列为待核验候选 | UNKNOWN / OPEN | 显示“未知/尚未核实”，不补0 | 当前生产schema未核实 |
| 条件性可售派生 | CV-04 V1.1提出只有可信schema/数据证明不存在不可售类别且SKU/仓库/模拟日/单位/范围一致时，后端才可条件性计算 | PROPOSED / BLOCKED | UX不执行计算，只展示可信引擎输出 | CV-06指出schema未证明不存在不可售类别；提案未批准/未实现 |
| `inbound_qty` | CV-04当前main有`inbound`来源；CV-03定义采购在途 | EXISTING来源 / PROPOSED快照映射 | 独立列示，不并入仓内数量 | 成本币种/精度需核实 |
| `warehouse_cost` | CV-03说明仓内成本池含预留库存 | TEST-V1离线可核 / PRODUCTION METADATA OPEN | 预留库存不重复计价；金额仅在币种/精度完整时展示 | 不与在途成本重复归属 |
| 未完成业务/履约 | 订单状态可部分核实；无完整独立业务义务表 | PARTIAL / UNKNOWN | 只展示可核实待发货、运输中状态/数量 | 不宣称覆盖全部其他业务义务；金额不明时不显示合计 |
| 待结算权益 | 订单数可离线核；生产逐记录`currency_code`/`minor_unit_scale`缺失 | PRODUCTION NOT_COMPUTABLE（金额） | 订单数/状态可独立显示；金额按币种/精度分组 | 不跨币种相加，不把待结算当现金 |
| `currency_code` / `minor_unit_scale` | CV-03/04均指出生产逐订单/逐账本字段缺失；TEST-V1 CNY cents仅内部复算 | UNKNOWN / NOT_COMPUTABLE（生产金额） | 通用`amount_minor`；逐记录币种/精度完整才显示；按币种/精度分组 | 缺失显示暂不可判断/暂不可汇总，不显示0、不固定CNY |
| D23 OBS02 | CV-00正式规则D23节点；CV-04 V1.1当前main首次交付触发；CV-03 910状态点无独立OBS02行 | CONFLICT / IMPLEMENTATION GAP | UX按正式D23节点表达；没有独立快照显示“D23历史快照暂不可读取” | 不得将首次交付改写为正式触发点 |
| D30 SYS02/最终复核 | D30 CP01–CP03完成后冻结；历史910点无独立SYS02行 | OPEN / NOT_IMPLEMENTED | 有独立快照才展示；否则“D30最终快照暂不可读取” | 不运行D31；无持久snapshot store |
| immutable snapshot / latestState | CV-04 V1.1当前main无append-only快照集合/持久快照存储 | PROPOSED / NOT_IMPLEMENTED | 历史快照只读不可变；latestState仅当前态 | 不得用latestState或CP03_POST代理冒充D23/D30快照 |
| 三组资源分组 | A4-05已批准方向：库存资产、未完成业务/履约、待结算权益 | PARTIALLY_APPROVED / NOT_LOCKED | 三组独立展示，不做无定义总额 | A4-05其他技术细节仍OPEN |

## 4. 来源时序冲突与待整合事项（非新增正式缺陷编号）

1. **CV-03 G03-T06旧测试表述：** CV-03模型V1.0早于CV-00 A4-02补充审批。旧表“用户未确认/明确拒绝→订单/资金/库存/GMV不变”不得被理解为整个CP03停止变化；按后续批准，仅取消动作及取消专属副作用不发生，正常FIFO仍继续并可能改变订单/履约数据。CV-05未修改CV-03原件，需CV-00在跨专业整合时核对模型口径。
2. **CV-04 V1.1旧技术分支：** 其G03流程图将未确认分支留作等待/继续待确认；该文件早于补充审批。CV-05依后续审批更新UX候选，不修改CV-04原件；技术设计待CV-00整合时核对。
3. **CV-06 V1.0旧审计状态：** 审计报告/测试计划早于补充审批，A4-02未确认分支BLOCKED为审计时点状态。后续业务选择已明确，但程序/事务/回执仍未实现；CV-05不改写CV-06审计文件。
4. **A4-05 OBS02差异：** 正式D23节点与当前main首次交付触发不一致，UX按D23正式节点表达；技术对齐仍OPEN，CV-05不修改规则或代码。

## 5. 审批、版本及执行边界

- A4-02：`APPROVED / NOT_LOCKED`；未确认分支已由CV-00补充审批明确。
- A4-05：`PARTIALLY_APPROVED / NOT_LOCKED`；快照存储、生产币种/精度、权威库存字段及OBS02代码映射仍OPEN/UNKNOWN。
- 原18项交互矩阵18/18保留；不新增页面、按钮、交互ID、OP09、任务、事件或售后机制。
- CV-03、CV-04、CV-06原始文件均保留，不覆盖、不修改。
- V1.2原件保留；本文件为V1.1追加增量。
- 未修改GitHub、正式数据库、V0.5、V0.6.1、正式规则、参数或审批记录。
- 真实UI、Build、Lint、运行、程序测试、用户测试及本轮CV-06独立复审均`NOT_RUN`。

**结论：** 本清单更新了A4-02未确认分支状态及A4-05字段/快照依赖；所有未实现技术能力继续保持OPEN/UNKNOWN/PROPOSED，不将候选UX标记为正式规则或LOCKED。


## 6. A4追加审批V1.1字段依赖增量

本节按`TECH-ISSUE-001_CV00_A4追加审批记录_V1.1.md`追加UX依赖。业务行为状态与技术字段/实现状态分开管理；A4批准逻辑不等于批准具体API/schema。

| 关联 | 字段/能力 | 业务审批状态 | 当前技术证据 | UX处理 | 缺口/限制 |
|---|---|---|---|---|---|
| XFI-01 | 同日确认凭证有效窗口 | APPROVED / NOT_LOCKED | 当前无经证明的持久确认凭证/模拟日门控 | 当前模拟日有效，截止CP03取消/FIFO闸门开始前 | 不得自设秒级/分钟级超时；闸门状态权威来源UNKNOWN |
| XFI-01 | 凭证逻辑绑定 | APPROVED / NOT_LOCKED（逻辑约束） | run_id、fixture_id、稳定订单身份、accept_day、订单版本、预览指纹等具体字段仍PROPOSED/UNKNOWN | 只有当前run、指定fixture、唯一订单、可信资格日、预览内容及订单状态版本全部匹配才可消费 | A4不批准字段名称、API、schema或存储结构；不得将PROPOSED写成EXISTING |
| XFI-01 | 闸门前撤回 | APPROVED / NOT_LOCKED | 未发现可证明的撤回服务/专用既有控件 | 撤回仅使确认凭证失效；不提交取消命令，不改变订单、SKU预留及履约资金预留 | 撤回操作如何映射至原18项交互仍UX_GAP / OPEN；不新增按钮/交互ID |
| XFI-01 | 次日重新预览确认 | APPROVED / NOT_LOCKED | 当日可信状态及新预览服务未证明实现 | 不跨日复用旧凭证；次日仍符合资格时基于当日可信状态重新预览并重新确认 | 不由前端自行推导资格或重用旧preview |
| XFI-01 / SAVE | operationId生命周期 | 仅实际取消命令提交后产生 | 稳定ID、权威持久回执、查询/对账服务PROPOSED / UNKNOWN | 确认/撤回阶段无取消operationId；UNKNOWN_OUTCOME只查询原ID | 确认凭证与交易operationId不可混为一物 |
| XFI-03 | 完整回滚证明 | APPROVED / NOT_LOCKED（FIFO方案B前提） | 当前真实事务回滚/写集一致性未测试 | 只有权威证据确认提交失败且完整回滚后，才显示CONFIRMED_ROLLBACK | 不得把UNKNOWN_OUTCOME误写为回滚；真实事务测试NOT_RUN |
| XFI-03 | FIFO队首停止 | APPROVED / NOT_LOCKED | 队列游标、目标订单队首识别及停止回执字段UNKNOWN/未证明实现 | 前序订单正常FIFO；目标订单到队首时停止本轮剩余FIFO；后续订单不得越过 | 不新增订单挂起状态/OrderStatus/OP09；不是永久停单 |
| XFI-02 / D23 | 同一D23快照身份与源状态 | APPROVED / NOT_LOCKED（恢复行为） | snapshot store、snapshot identity、source-state version未证明实现 | 只恢复同一D23快照及同一D23源状态 | snapshot_id等字段仍PROPOSED；幂等恢复NOT_RUN |
| XFI-02 / D23 | D23完整性核验及读回门控 | APPROVED / NOT_LOCKED | 持久化、完整性核验及读回服务未证明实现 | OBS02不完成/不可确认；动态风险判断不执行；D24等待 | 不重跑已完成取消检查/FIFO；源状态无法证明时BLOCKED |
| XFI-02 / D30 | 同一D30快照身份与源状态 | APPROVED / NOT_LOCKED（恢复行为） | snapshot store及源状态持久恢复未证明实现 | D30经营不重跑；只读恢复/最终化待完成 | snapshot_id等字段仍PROPOSED；幂等恢复未测试 |
| XFI-02 / D30 | SYS02/REV01同快照绑定 | APPROVED / NOT_LOCKED（业务约束） | SYS02/REV01快照绑定能力UNKNOWN / NOT_IMPLEMENTED | 同一D30快照保存、核验、读回成功后才完成SYS02；完整REV01引用同一D30 snapshot_id | 失败时不运行D31；不以latestState/CP03_PRE/POST代理 |

## 7. A4追加审批后的状态边界

- XFI-01、D23快照失败、D30快照失败及XFI-03四项补充决策：`APPROVED / NOT_LOCKED`。
- A4-05整体：仍`PARTIALLY_APPROVED / NOT_LOCKED`；本轮只批准D23/D30失败处理子项，不升级整体状态。
- `NO_VALID_CONFIRMATION`、`CONFIRMED_ROLLBACK`、`UNKNOWN_OUTCOME`、`CANCEL_CONFIRMED_BY_AUTHORITATIVE_RECEIPT`是UX事实分类，不是新增正式状态枚举。
- D23/D30快照失败策略获批不代表snapshot store、持久化、完整性核验、读回、幂等恢复或REV01绑定已实现。
- 原18项交互矩阵18/18保留；四页结构P01–P04保留；不新增页面、按钮、交互ID、OP、任务、事件、TaskStatus、OrderStatus、订单挂起状态或售后机制。
- 真实UI、API、DB、快照、并发、幂等、故障注入及E2E测试均`NOT_RUN`或按缺少前置证据登记`BLOCKED`。
- 本文件为`DRAFT / NOT_LOCKED / CV00_REVIEW_PENDING`，仅向CV-00提交；同一成果副本提供CV-07归档登记。



### 6.1 恢复中状态文案的数据依赖

| 关联 | 能力 | UX要求 | 当前证据/限制 |
|---|---|---|---|
| XFI-02 / D23 | 可信快照恢复状态 | 只有可信系统明确返回同一D23快照正在恢复/核验时，才显示“同一D23快照恢复处理中” | 当前未证明存在恢复状态字段/API；缺失时只显示“历史快照暂不可读取”，不得由UI推断 |
| XFI-02 / D30 | 可信最终快照恢复状态 | 只有可信系统明确返回同一D30快照正在恢复/核验时，才显示“同一D30最终快照恢复处理中” | 当前未证明存在恢复状态字段/API；缺失时只显示“D30最终快照暂不可读取/最终复核待完成”，不得由UI推断 |

以上文案是展示候选，不新增TaskStatus、OrderStatus或快照正式状态枚举。