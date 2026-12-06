# CV-00｜CROSSVEIL Demo 最小可交付专项技术任务书 V1.2

- **任务编号：** \`CROSSVEIL-DEMO-DELIVERY-001\`（沿用原编号）
- **关联派发令：** \`CV00_CROSSVEIL_DEMO_MINIMUM_DELIVERY_DISPATCH_V1.2.md\`
- **版本关系：** V1.2在V1.1基础上补充UNKNOWN_OUTCOME已知运行缺陷保护；V1.2为当前执行依据，V1.0/V1.1历史保留
- **日期：** 2026-12-06（UTC+8）
- **状态：** \`AMENDED / ACTIVE / RELEASED_FOR_EXECUTION\`
- **执行对象：** 研发技术团队；内部人员分工由团队自行确定
- **目标窗口：** 2026-12-07黑客松提交截止前
- **代码历史基线：** 本轮任务文件首次上传前，代码基线为\`main@b8192dcf1f622f2574690b00f956ed26b3613eb1\`。之后main新增的是本任务文件/索引/参考报告等文档提交；开工必须重新fetch main并记录HEAD。不得把文档提交误认为代码变更。

---

## 1. 本任务究竟交付什么

本任务交付的是**限时可运行技术Demo**，不是一次重新设计CROSSVEIL，也不是TECH-ISSUE-001的P0修复任务。

技术Demo应让评审能完成以下体验：

1. 进入P01，理解产品及当前合成案例；
2. 在P02按既有PRE01–PRE03完成准备；
3. 在P03使用现有确定性模拟器进行经营决策，并看到状态变化；
4. 在P03现有AI区域输入自然语言，得到真实模型生成的结构化行动建议；
5. AI建议经过现有操作表单、现有只读预览和用户明确确认；AI不直接执行写入；
6. 在P04查看本轮结果、现有BASE-001对照及补充的A/B/C/D测试策略摘要；
7. 在隔离Demo环境完成实际运行和浏览器验证。

**本任务不能单独证明完整CROSSVEIL产品定位已经全部实现。** 当前仓库中的Demo001是合成模拟案例；当前五张\`PUBLIC_EVIDENCE_CARDS\`是合成案例定义及TEST参数卡，不是原作者真实经验原文。GitHub仓库没有完整的ARCHIVE-V1.0商业证据数据库或243条原始资料全文。相关历史资料保存在项目Library，且部分CASE原文恢复状态并非全部完整。

因此：
- 本轮不得把Demo001或五路线TEST结果描述为真实卖家经营记录；
- 不得编造原作者的实际行为、经验摘录、动机或收益；
- 不得把TEST参数卡包装成真实商业证据；
- 若本轮没有获得经核验的原作者来源材料，P04必须继续清楚区分“合成模拟结果”和“真实经验来源尚未接入”；
- 完整的原作者经验对照、AI-F01至AI-F06全能力、AI-FINAL原始40项验收，不属于本轮最小技术交付的已完成范围。

## 2. 当前代码和功能基线：已存在的内容不得重复开发

以下为本轮只读核查及仓库开发记录确认的当前结构；技术团队开工后仍须按最新main复核。

### 2.1 已存在的App和模拟器

- Next.js App及P01–P04页面已存在。
- 确定性经营/事件引擎已存在，核心文件包括\`lib/sim.ts\`、\`lib/test-params.ts\`、\`lib/projection.ts\`。
- P03已有采购、营销、库存、订单、物流、财务、任务、事件、风险等工作台模块及手动操作表单。
- 手动操作已有只读预览和用户确认。
- App已有PostgreSQL存档、访客隔离、\`operationId\`幂等回执和统一命令接口的源码基础。
- P03已有GMV/营业收入、现金、利润等展示；财务区已有“累计承接GMV（参考）”和“净GMV（参考）”；物流模块已有“交付完成比例”。
- P04已有用户结果与BASE-001对照、18项指标和趋势图；BASE-001按结算状态受防剧透控制。
- \`scripts/smoke-sim.ts\`和\`CROSSVEIL_APP_开发执行记录.md\`记录了A/B/C/D/BASE-001五条30日回归路线及历史测试值。

**本轮不得重写或复制以上已经存在的引擎、手动操作流程、财务计算、BASE-001对照或数据模型。**

### 2.2 已存在的App API

- \`GET /api/rounds/{roundId}/ai-snapshot\`：读取脱敏AI可见快照。
- \`POST /api/rounds/{roundId}/commands\`：现有权威命令提交入口。
- \`GET /api/rounds/{roundId}/receipts/{operationId}\`：现有操作回执查询入口。

这些接口存在不等于当前所有异常恢复行为已经通过审计或真实运行验收。不得把接口存在描述为完整可靠的未知结果恢复能力。

### 2.3 已存在的Agent

- \`agent/main.py\`当前有\`/health\`、\`/agent/report\`、\`/agent/draft\`。
- \`agent/graph.py\`已有report/draft处理路径。
- \`agent/schemas.py\`已有草案请求模型，但关键上下文字段存在被\`extra="ignore"\`忽略的风险。
- Agent可读取DeepSeek配置，亦有本地Chroma和知乎知识库检索代码；真实模型调用和线上连通仍须实际验证。
- Agent不是当前已完整接入P03的用户端AI助手。

### 2.4 当前五张公开证据卡的真实性质

\`lib/test-params.ts\`中的\`PUBLIC_EVIDENCE_CARDS\`包括：
- \`EVD-CASE-01\`：Demo001合成案例定义；
- \`EVD-CAP-01\`、\`EVD-PUR-01\`、\`EVD-FEE-01\`、\`EVD-MKT-01\`：TEST参数或部分批准的测试口径。

这些卡片不是243条原始商业资料，也不是原作者真实经验摘录。Agent可使用它们解释当前合成模拟参数，但必须标明SIM/TEST性质。

---

## 3. ISSUE R01已完成成果与本任务边界（强制阅读）

### 3.1 CV-02 R01已完成：业务语义澄清

任务：\`TECH-ISSUE-001-CV00-P0-REMEDIATION-ROUND-01-CV02\`

已完成：
- COMMITTED业务语义；
- DEFINITE_ROLLBACK所需完整回滚证明条件；
- UNKNOWN_OUTCOME期间使用原operationId核验及禁止盲目重试；
- A4-01批准范围与未批准边界；
- 对REJECTED语义保留UNKNOWN/NOT_APPROVED。

本任务不得再次要求CV-02重新研究以上内容，也不得把REJECTED解释为确定回滚或零副作用。

### 3.2 CV-03 R01已完成：财务与库存不变量复核

任务：\`TECH-ISSUE-001-CV00-P0-REMEDIATION-ROUND-01-CV03\`

已完成：
- 幂等、COMMITTED副作用、确定回滚、UNKNOWN期间财务/库存保护的模型复核；
- 16项离线断言，结果16 PASS / 0 FAIL；
- 相关矩阵、证据CSV及交付归档。

限制：
- 16项PASS是离线模型断言，不是真实程序/DB/事务/并发测试；
- OPEN-24仍OPEN；
- GMV为模型参考；净GMV口径仍待确定；履约率分母存在来源/代码口径冲突；
- 不得据此新增或改写正式KPI、财务公式或TEST-V1参数。

本任务不得重复构建财务模型、重新跑一套离线断言来替代程序验收，或自行决定OPEN-24。

### 3.3 CV-04 R01已完成：阶段0/WP01/WP02技术核查与设计提案

任务：\`TECH-ISSUE-001-CV00-P0-REMEDIATION-ROUND-01-CV04\`

已完成：
- 阶段0环境、WP01权威执行、WP02 operationId/receipt的只读核查；
- 技术依赖图及状态机/持久化设计提案。

关键限制：
- 阶段0运行环境和部署证据仍UNKNOWN；
- CV-04提出的UNKNOWN持久化、receipt扩展、终态对账等方案仍为\`PROPOSAL / NOT_APPROVED / NOT_IMPLEMENTED\`；
- 本Demo任务不得直接采用该提案扩展schema或交易状态机；
- 本任务可独立实施P03 Agent草案接入，但必须复用当前已存在的App快照、手动表单、预览和命令接口，不得顺手改造WP02交易事务。

### 3.4 CV-05 R01已完成：UX状态映射

任务：\`TECH-ISSUE-001-CV00-P0-REMEDIATION-ROUND-01-CV05\`

已完成：
- UNKNOWN_OUTCOME生命周期及用户可见状态映射；
- 原18项交互映射；
- 原operationId查询、刷新恢复、终态展示的UX缺口识别。

限制：
- 原18项交互全部保留；
- 未证明后端权威状态能跨刷新恢复；
- 本Demo任务可以在P03现有AI模块增加自然语言输入组件，但不得改写原18项交互的业务含义、编号或状态机制；
- 不新增经营OP、TaskStatus、OrderStatus或正式任务模板。

### 3.5 CV-06 ISSUE R01独立审计已完成，但P0未关闭

任务：\`TECH-ISSUE-001-CV00-P0-REMEDIATION-ROUND-01-CV06\`

审计状态：\`REVIEW_COMPLETED_WITH_LIMITATIONS / CV00_REVIEW_PENDING\`。

必须保留：
- \`REJECTED = UNKNOWN / NOT_APPROVED\`；
- \`OBS-R02-01 = FAIL / STATIC_SOURCE_CONFLICT\`；
- \`OBS-R02-02 = FAIL / STATIC_SOURCE_CONFLICT\`；
- \`OBS-R02-03 = FAIL / STATIC_SOURCE_GAP\`；
- \`OBS-R02-04 = BLOCKED / GAP_OPEN\`；
- \`R02-RISK-01 = HIGH / OPEN\`；
- \`OPEN-24 = OPEN / UNKNOWN / A4_DECISION_REQUIRED / NOT_RUN\`；
- 真实程序、DB事务、并发、持久回执、刷新恢复和E2E测试仍NOT_RUN；
- TECH-ISSUE-001父专项仍\`P0_NOT_CLOSED\`。

**本Demo任务不负责修复、关闭或重新审计以上问题。** 不得把本Demo测试结果作为ISSUE P0验收结果。

### 3.6 R01成果文件位置

本仓库现已提供：
- \`internal/specs/exports/CV00_ISSUE_R01四专业集中整合报告_V1.0.md\`
- \`internal/specs/exports/CV06_ISSUE_R01增量独立审计报告_V1.0.md\`

CV-02/03/04/05原始专业交付包仍在项目Library，未全部复制进GitHub。需要追溯专业原件时，按CV-00集中整合报告中的原目录和文件名检索，不得自行制作替代版本。

---

## 4. DEMO-WP01｜P03自然语言AI最小辅助草案（DEMO-P0）

### 4.1 目标

在P03现有AI模块中增加自然语言输入，让用户描述当前经营问题或行动意图，Agent结合当前可信可见快照生成结构化建议。

最小流程：

**自然语言输入 → App服务端读取现有AI快照 → Agent真实模型生成结构化草案 → App校验并解释草案 → 用户将建议带入现有操作表单 → 现有引擎预览 → 用户使用现有确认控件提交。**

### 4.2 必须复用的现有流程

- 复用现有\`GET /api/rounds/{roundId}/ai-snapshot\`。
- 复用现有Agent\`/agent/draft\`，补齐其必要的上下文Schema。
- 复用现有\`task-form.tsx\`中的手动操作表单及\`PreviewBanner\`。
- 复用现有\`sendCommand\`及\`POST /commands\`作为唯一操作提交链路。
- AI只返回建议/结构化草案，不直接调用commands API，不自行创建operationId，不直接提交经营操作。
- 用户必须通过现有操作表单预览和现有确认控件作出决定。
- AI不可用时，现有手动表单必须仍可正常使用。

### 4.3 AI上下文和白名单

服务端从可信快照读取：
- roundId、stateVersion、lifecycle、day、checkpoint、guideStage；
- activeEventInstanceId、allowedOps；
- 当前公开任务、已触发公开事件、可见风险；
- 可见财务、库存、营销、订单状态；
- 当前公开证据卡及其SIM/TEST类型。

浏览器不得自行提交可信经营状态、allowedOps、隐藏事件配置或密钥。

Agent Schema必须保留并验证关键上下文；不能静默丢弃\`roundId\`、\`stateVersion\`、\`activeEventInstanceId\`或\`allowedOps\`。

Agent建议必须绑定生成时的roundId/stateVersion/事件上下文；状态变化后建议应提示过期并重新读取快照。

只允许当前快照\`allowedOps\`中的现有OP01–OP08。OP07的App/Agent参数口径差异仍未核定，未核定前不允许AI生成OP07建议；现有手动流程不在本任务中修改。

### 4.4 明确禁止：不重复实现ISSUE R01交易恢复

本任务不得修改或新建：
- \`lib/round-store.ts\`的事务、receipt或回滚机制；
- \`sim-provider.tsx\`的UNKNOWN_OUTCOME恢复状态机；
- \`app/api/rounds/[roundId]/commands/route.ts\`及receipts路由的业务语义；
- 数据库schema、receipt枚举、payload hash、operationId幂等或DEFINITE_ROLLBACK协议；
- \`REJECTED\`的正式业务含义。

原因：上述问题已由CV-02/03/04/05 R01分析并由CV-06 R01发现FAIL/BLOCKED，仍属于TECH-ISSUE-001。不能在Demo专项中另起一套修复，亦不能把CV-04 PROPOSAL当成已批准实现。

如果现有提交链出现HTTP错误、网络中断或结果不确定：
- 不创建新operationId盲目重试；
- 不把found=false解释为确定未执行；
- 不把REJECTED解释为确定零副作用；
- 停止本轮后续写入/推进并保留UNKNOWN，交由既有ISSUE流程处理。
  
此处是风险保护要求，不代表当前程序已通过UNKNOWN恢复验收。

**额外运行保护（依据CV-06 R01已核实的当前源码缺陷）：**
- 当前\`components/sim-provider.tsx\`中的\`reconcileUnknownOutcome()\`在判断回执结果前会清除前端UNKNOWN锁；\`found=false\`分支可能提示“服务端确认未执行”并解除阻断，但普通查询无记录不能证明原事务未提交。
- 当前客户端只把HTTP状态码\`>=502\`归入UNKNOWN；HTTP 500仍走普通错误分支。
- UNKNOWN只保存在React内存状态，未证明页面刷新后可从权威来源恢复。
- 因此，本Demo任务只执行稳定环境中的正常成功路径，不做HTTP 500、网络中断、提交响应丢失、found=false迟到提交或刷新恢复故障注入。
- 若正常演示期间意外发生结果不确定：立即停止该测试轮次；不要点击当前“核验回执”按钮来解除阻断，不要创建新operationId或继续提交；记录roundId、原operationId、时间和脱敏响应，保留现场，等待技术负责人对权威数据库进行核实并向CV-00报告。
- 以上是临时安全操作要求，不是新增恢复机制，也不代表当前程序已经具备可靠的UNKNOWN恢复能力。该缺陷继续由TECH-ISSUE-001处理。


### 4.5 模型与RAG

- 必须在独立Demo/staging环境取得一次真实模型调用证据，标记真实model/mode/request时间及脱敏结果。
- fallback_template必须明确标记降级，不能冒充真实模型输出。
- 本轮可以关闭本地RAG，使用当前快照及五张公开SIM/TEST证据卡；不得声称已经完成真实商业知识库检索。
- 未完成导入白名单、检索白名单、既有Chroma检查/清理及隐藏资料负向测试前，禁止运行默认全量ingest。
- 隐藏事件、未来事件、BASE-001私有策略、回归答案、其他轮次资料、凭证和内部任务文件不得进入模型上下文。

---

## 5. DEMO-WP02｜五路线只读结果展示（DEMO-P0）

### 5.1 已存在的结果基础

\`scripts/smoke-sim.ts\`及\`CROSSVEIL_APP_开发执行记录.md\`已记录A/B/C/D/BASE-001五条30日测试路线。

P04已经有用户本轮与BASE-001的18项标准指标对照及趋势展示。

### 5.2 本轮真正新增的内容

- 只补充A/B/C/D四条测试策略的只读摘要展示。
- 复用现有\`lib/sim.ts\`、\`lib/baseline.ts\`及现有测试场景构造/结果来源。
- 不得在React组件里复制经营公式或手工录入历史数字。
- BASE-001继续复用P04现有对照组件；不得再建一套重复BASE-001计算/比较表。
- BASE-001仍须遵守现有结算后展示和防剧透规则。
- 所有路线标记为TEST-V1模拟路线，不是原作者真实行为或真实卖家经营成绩。
- 复跑值与历史记录不一致时保留差异并报告，不得改引擎追数。

---

## 6. DEMO-WP03｜用户引导、页面导航及KPI可见性核查（DEMO-P0）

### 6.1 用户引导

以仓库现有\`CROSSVEIL_产品功能与页面体验需求说明_V1.0_TEXT-EXPORT.md\`为唯一产品体验参考之一，沿用P01–P04四页和P03现有模块。

只补充首次使用者理解案例、准备步骤、当前任务、预览确认、状态变化及AI建议边界所必需的简短提示。不得新增经营页面、正式任务模板、OP、TaskStatus或OrderStatus。

### 6.2 导航

核对P01开始/继续/历史，P02准备流程及返回，P03模块导航，P04结果及返回路径。修复仅限明显死链、错误导航、遮挡或状态提示问题，不重写页面架构。

### 6.3 KPI：只核查，不改口径

当前代码已显示：
- P03累计GMV/营业收入；
- 财务区累计GMV（参考）及净GMV（参考）；
- 物流区交付完成比例；
- P04累计GMV及净GMV摘要。

由于OPEN-24仍为\`OPEN / UNKNOWN / A4_DECISION_REQUIRED / NOT_RUN\`：
- 不新增正式KPI；
- 不重新计算、改名、改分母、改公式或把参考指标升级为正式指标；
- 不改变GMV、净GMV、履约率的含义；
- 只检查当前代码显示值与已有投影是否一致，记录可见性和文案风险；
- 如需改变口径或指标定义，停止修改并提交CV-00，不在本Demo任务中处理。

---

## 7. DEMO-WP04｜隔离环境集成部署（DEMO-P0）

- App须运行于支持Next.js Server Routes的Node环境。
- PostgreSQL使用独立Demo/staging数据库；不得连接、清理或覆盖原有正式/共享数据。
- Agent作为独立FastAPI服务部署，并通过App服务端到服务端调用。
- 当前根目录\`docker-compose.yml\`只有App和PostgreSQL，不含Agent；如需编排，使用独立Demo配置或明确的独立部署，不得把当前Compose描述成已包含Agent。
- 不覆盖旧测试站，不把旧静态站当作当前完整集成环境。
- 公网/共享环境必须确保Agent API认证fail-closed；密钥只存服务端环境，不得进入浏览器或日志。
- 不使用本地默认数据库密码作为公网密码。
- 记录环境/服务ID、部署ID、时间、实际部署Commit、构建标识、URL、DB连接状态、Agent健康状态和真实模型调用证据。
- 测试账户、数据库和轮次必须隔离并可重置。

---

## 8. DEMO-WP05｜回归、浏览器验证及最终交付（DEMO-P0）

### 8.1 原有Demo不回归

在feature branch上先验证当前已有流程，再验证新增功能：
- P01→P02→P03→P04页面可访问；
- PRE01–PRE03既有顺序流程不被改变；
- 现有手动操作、只读预览、用户确认和确定性引擎正常；
- 原有逐日推进、任务/事件和P04既有BASE-001对照不被破坏；
- Agent失败、超时或未配置时，手动经营流程仍可使用。

### 8.2 自动化验证

按项目现有脚本执行并记录真实退出码：
- \`npm run test:sim\`
- \`npx tsc --noEmit\`
- \`npm run lint\`
- \`npm run build\`
- Agent API Schema/单元测试；
- App→Agent真实模型联调；
- 五路线结果复跑。

上述历史开发记录中的PASS不能代替本分支重新执行。

### 8.3 本任务不承担的ISSUE P0测试

真实事务完整回滚、UNKNOWN跨刷新恢复、HTTP500未知状态、found=false迟到提交窗口、REJECTED语义、持久化UNKNOWN、并发竞争及DEFINITE_ROLLBACK证明，均属于ISSUE R01/P0后续实施与验收。

本Demo任务不得将其标记PASS，不得为了完成Demo而擅自修复或绕过。CV-06 R01报告中这些状态继续保留。

### 8.4 浏览器实测

在独立Demo/staging URL逐页留存P01、P02、P03、P04截图；记录AI输入、真实模型返回、结构化建议、现有预览及用户确认前后的状态。经营写入仅能在隔离测试轮次执行。

### 8.5 最终交付证据

- feature branch及PR；
- 起始main HEAD与最终commit；
- 修改文件清单；
- 自动测试命令、退出码和日志；
- 真实模型脱敏调用证据；
- 部署URL、服务标识及实际部署Commit；
- 数据库和Agent连通性证据；
- P01–P04浏览器截图；
- A/B/C/D结果与来源；
- BASE-001防剧透核验；
- 已知限制、未完成事项、回滚/重置步骤。

---

## 9. 本任务完成后，什么可以称为“Demo交付”？

### 9.1 可运行技术Demo

只有在WP01–WP05有实际证据、原有手动模拟流程无回归、部署环境可访问、AI最小辅助草案真实运行、五路线展示正确且P01–P04实测完成后，才可由CV-00判断是否达到\`DEMO_RUNNABLE / CV00_REVIEW_PENDING\`。

### 9.2 完整CROSSVEIL产品体验

本任务完成不代表以下内容全部完成：
- 真实原作者经验及可追溯原文已接入；
- 243条原始资料已全部恢复为可供模型安全使用的正文；
- P04已经实现原作者真实经历与用户模拟过程的逐项对照；
- AI-F01至AI-F06全部完成；
- AI-FINAL原始40项验收全部执行；
- TECH-ISSUE-001 P0已关闭；
- CV-06独立审计PASS；
- 宪章优化及A4审批已完成。

这些内容必须继续按原专项、证据恢复和审批流程推进，不能因为本轮Demo可以运行就标记完成。

---

## 10. 分支与变更保护

1. 开工时fetch最新main，记录HEAD。
2. 从最新main创建独立feature branch。
3. 本轮文档修订已进入main；它们不包含业务代码变更。
4. 禁止直接提交main、force push或删除历史实现。
5. 禁止修改\`lib/sim.ts\`、\`lib/round-store.ts\`、\`lib/test-params.ts\`、\`lib/projection.ts\`、现有commands/receipts API、\`components/sim-provider.tsx\`及数据库schema；如确有必要，先提交CV-00说明并走原ISSUE/CHANGE授权流程。
6. 新增AI功能必须在现有P03 AI区域内实现，不得替代原有手动表单。
7. 五路线展示为只读，不得改变经营状态。
8. 所有改动通过PR提交；CV-00复核后再决定合并。PR未合并前，原main及原Demo不受本轮代码改动影响。

---

## 11. 必须阅读的仓库文件及当前可用状态

| 文件 | 用途 | 当前仓库状态 |
|---|---|---|
| \`CROSSVEIL_APP_开发执行记录.md\` | App、引擎、五路线、数据库和历史测试记录 | 已存在 |
| \`internal/specs/CROSSVEIL_MVP_统一产品规范_DELIVERY-V1.0.md\` | 产品/业务基线 | 已存在 |
| \`internal/specs/CROSSVEIL_MVP_经营计算说明_DELIVERY-V1.0.md\` | 财务计算与测试口径 | 已存在 |
| \`internal/specs/exports/CROSSVEIL_产品功能与页面体验需求说明_V1.0_TEXT-EXPORT.md\` | 用户旅程及P01–P04体验要求 | 已存在；仅文本导出 |
| \`internal/specs/exports/CROSSVEIL_队员A_全栈与Agent开发任务书_V1.0_TEXT-EXPORT.md\` | 原Agent技术约束 | 已存在；仅文本导出 |
| \`internal/specs/exports/CROSSVEIL_AI_增量核查与技术改进状态说明_V1.0.md\` | AI代码差异、模型、RAG和接入风险 | 已存在 |
| \`internal/specs/SECURITY-RISK_AGENT-RAG-INGESTION_2026-12-04.md\` | RAG隐藏资料风险 | 已存在 |
| \`README.md\` | 当前描述有历史过时内容，须对照代码修订 | 已存在，需核实 |
| \`agent/README.md\` | Agent服务说明 | 已存在 |
| \`agent/API接口清单.md\` | Agent API说明，须按当前代码复核 | 已存在 |
| \`internal/specs/exports/CV00_ISSUE_R01四专业集中整合报告_V1.0.md\` | 四专业已完成成果及跨专业边界 | 已上传文本副本 |
| \`internal/specs/exports/CV06_ISSUE_R01增量独立审计报告_V1.0.md\` | R01 FAIL/BLOCKED/NOT_RUN和P0未关闭边界 | 已上传文本副本 |

原始商业证据数据库及参数工作簿不在GitHub仓库；它们位于项目Library。该资料不属于本轮技术任务默认RAG输入。未取得CV-00指定的、已核验且允许公开给当前Demo的案例证据包之前，不得自行从候选主库、243条登记或旧RAG集合抽取材料。

---

## 12. 完成回执

每个工作包交付时提交：
- 任务编号及工作包；
- 实际负责人（由技术团队自行决定）；
- 起始main HEAD、feature branch、commit/PR；
- 修改文件清单；
- 已完成及未完成内容；
- 测试命令、退出码、日志；
- 真实模型调用证据；
- 浏览器截图/部署URL；
- \`PASS / FAIL / NOT_RUN / BLOCKED / UNKNOWN\`状态及依据；
- 对原有手动Demo流程的回归结果；
- 下一步依赖和预计时间。

最终交付仅提交CV-00。技术团队内部自行协调人员分工，不要求用户承担技术执行或部门协调。