# CV-00｜渡海 CROSSVEIL · Demo 最小可交付专项正式派发令 V1.2

- **任务编号：** \`CROSSVEIL-DEMO-DELIVERY-001\`（沿用原编号，不创建新任务）
- **版本：** V1.2（安全边界补充修订版）
- **日期：** 2026-12-06（UTC+8）
- **发布方：** CV-00｜项目总控与决策中心
- **执行对象：** 研发技术团队
- **人员分工：** 由技术团队内部自行决定；CV-00 不指定队员与工作包的一一对应关系
- **状态：** \`AMENDED / ACTIVE / RELEASED_FOR_EXECUTION\`
- **版本关系：** 本V1.2在V1.1基础上补充已知UNKNOWN_OUTCOME运行风险保护；V1.0/V1.1均保留为历史版本，不删除、不覆盖。V1.2自发布起作为当前执行依据。
- **任务性质：** 黑客松 Demo 限时交付专项；不构成正式产品规范、业务规则、参数或A4审批
- **目标窗口：** 立即执行，目标于2026-12-07赛事提交截止前完成；具体截止时刻以赛事正式通知为准

---

## 一、本次修订说明

CV-00复核原V1.0后，发现需要进一步明确：

1. ISSUE R01中CV-02/03/04/05已完成的分析和设计成果，不应在Demo任务中重复研究或重新设计。
2. CV-04提出的WP02状态机、回执字段、持久化UNKNOWN等仍为\`PROPOSAL / NOT_APPROVED / NOT_IMPLEMENTED\`，不得被Demo任务直接当作已批准方案实施。
3. CV-06 ISSUE R01独立审计已完成，但仍保留三项FAIL、一项BLOCKED及OPEN-24；真实程序测试仍为NOT_RUN，P0父专项仍未关闭。
4. OPEN-24的GMV、净GMV及履约率口径仍需A4决定；Demo任务不得自行确定或改变口径。
5. 原V1.0未把产品体验需求说明及R01集中整合/审计报告列为必读资料，技术人员容易遗漏已完成成果和未决边界。
6. 原V1.0没有充分区分“可运行的限时技术Demo”与“完整体现真实原作者经验的CROSSVEIL产品体验”。

本V1.1已修正上述范围问题；V1.2进一步补充CV-06已发现的UNKNOWN_OUTCOME前端恢复缺陷保护。原任务编号、目标方向和五个工作包保留；不重做已完成专业任务，不扩大权限，不改变正式规则。

## 二、唯一目标

在不破坏现有P01–P04确定性模拟Demo的前提下，交付一个可在隔离环境展示的最小技术Demo：

- 现有P01–P04和人工操作/确定性经营流程继续可用；
- P03现有AI区域增加自然语言输入及真实模型辅助草案；
- AI只提出建议，不直接执行经营写入；
- P04补充A/B/C/D测试策略的只读结果展示，复用现有BASE-001对照；
- 补足现有页面的必要引导和导航核验；
- App、PostgreSQL、Agent在独立Demo/staging环境完成联调；
- 提供真实测试、浏览器和部署证据。

**产品表达必须继续围绕“理解商业经验、参与决策、观察状态变化、复盘决策后果”，不得把产品改造成通用经营游戏或普通聊天助手。**

## 三、五个工作包

| 工作包 | 优先级 | 交付目标 | 内部安排 |
|---|---|---|---|
| DEMO-WP01｜P03 AI最小辅助草案 | DEMO-P0 | 自然语言输入、真实模型生成结构化建议、绑定当前可见状态、使用现有表单预览与确认 | 技术团队自行决定 |
| DEMO-WP02｜五路线结果展示 | DEMO-P0 | 补充A/B/C/D只读策略摘要；复用现有BASE-001对照，不重复实现 | 技术团队自行决定 |
| DEMO-WP03｜引导、导航及KPI可见性核查 | DEMO-P0 | 按产品需求完善必要引导；检查P01–P04导航；KPI只核查，不改口径 | 技术团队自行决定 |
| DEMO-WP04｜隔离环境集成部署 | DEMO-P0 | App、PostgreSQL、Agent及真实模型在独立Demo/staging环境连通 | 技术团队自行决定 |
| DEMO-WP05｜回归、浏览器测试及交付证据 | DEMO-P0 | 验证本轮新增能力和原有Demo不回归，提供可核验交付材料 | 技术团队自行决定 |

\`DEMO-P0\`仅表示本轮黑客松交付优先级，不是TECH-ISSUE-001的P0缺陷等级，也不改变AI-FINAL的P0/P1/P2分类。

## 四、必须先阅读的仓库文件

### A. 本轮派发文件

1. \`internal/specs/exports/CV00_CROSSVEIL_DEMO_MINIMUM_DELIVERY_DISPATCH_V1.2.md\`
2. \`internal/specs/exports/CV00_CROSSVEIL_DEMO_MINIMUM_DELIVERY_TASKBOOK_V1.2.md\`

### B. 已完成ISSUE R01成果（本轮边界依据）

3. \`internal/specs/exports/CV00_ISSUE_R01四专业集中整合报告_V1.0.md\`
4. \`internal/specs/exports/CV06_ISSUE_R01增量独立审计报告_V1.0.md\`

### C. 产品和研发依据

5. \`internal/specs/exports/CROSSVEIL_产品功能与页面体验需求说明_V1.0_TEXT-EXPORT.md\`
6. \`CROSSVEIL_APP_开发执行记录.md\`
7. \`internal/specs/CROSSVEIL_MVP_统一产品规范_DELIVERY-V1.0.md\`
8. \`internal/specs/CROSSVEIL_MVP_经营计算说明_DELIVERY-V1.0.md\`
9. \`internal/specs/exports/CROSSVEIL_队员A_全栈与Agent开发任务书_V1.0_TEXT-EXPORT.md\`
10. \`internal/specs/exports/CROSSVEIL_AI_增量核查与技术改进状态说明_V1.0.md\`

### D. Agent、安全及接口依据

11. \`README.md\`（已知部分描述落后于当前代码，只作为待核对文档，不作为现行架构事实）
12. \`agent/README.md\`
13. \`agent/API接口清单.md\`（须以当前代码复核）
14. \`internal/specs/SECURITY-RISK_AGENT-RAG-INGESTION_2026-12-04.md\`
15. \`internal/specs/README.md\`

以上15项均应在仓库中检索。原始R01专业交付包仍保存在项目Library，V1.2技术任务书列出其目录及检索方式；本次上传的CV-00整合报告和CV-06审计报告用于技术人员快速掌握已完成事项与限制。

## 五、执行边界

1. 技术团队自行决定成员分工、工作包负责人、协作关系和实施顺序；CV-00只规定目标、范围、约束、交付和验收。
2. 代码修改使用独立feature branch和PR；不得直接修改main或force push。
3. 本轮只允许在隔离Demo/staging环境实施和测试；不得覆盖现有演示环境或正式数据。
4. AI只生成结构化建议，不得直接写入现金、库存、订单、任务、经营日期或数据库。
5. AI建议必须通过现有操作表单、现有只读预览及用户明确确认流程；不得新建第二套命令执行/账本写入路径。
6. 不修改正式业务规则、财务公式、TEST-V1、OP01–OP08、任务模板、事件脚本、检查点或BASE-001策略。
7. 不修改ISSUE R01尚未批准的回执状态机、REJECTED语义、UNKNOWN持久化/终态对账方案、数据库schema或交易事务机制。
8. OPEN-24仍为A4待决；不得新增、重算、重新定义或升级GMV、净GMV、履约率的正式口径。
9. 未完成RAG导入与检索双重白名单、旧索引核查及隐藏内容负向测试前，禁止运行默认全量RAG ingest。
10. AI或模型不可用时，现有手动表单和确定性模拟流程必须继续可用。

## 六、与原有主线的关系

- TECH-ISSUE-001继续独立推进；本Demo任务不关闭P0父专项。
- CV-02/03/04/05 R01已完成的业务澄清、离线不变量、技术设计和UX状态映射不重复执行。
- CV-06 ISSUE R01独立审计已交付，当前状态为\`REVIEW_COMPLETED_WITH_LIMITATIONS / CV00_REVIEW_PENDING\`；审计发现必须保留。
- CV-07 ISSUE R01追加归档仍按原流程等待CV-00复核及正式派发。
- 宪章优化ROUND-01继续独立推进。
- Demo任务完成不等于ISSUE修复完成、独立审计PASS、A4批准、LOCK或正式验收。

## 七、回执要求

技术团队先回复：

1. 已收到并阅读V1.2统一派发令及V1.2技术任务书；
2. 已阅读R01集中整合报告及CV-06审计报告；
3. 内部自行确定的人员分工和工作包负责人；
4. 当前main HEAD、feature branch及起始代码基线；
5. 每个工作包的预计完成时间和最早可演示时间；
6. 现有Demo保持可运行的保护措施；
7. 当前阻断及需要CV-00协调的事项。

每个工作包完成后阶段性回执；最终提交PR、部署Commit、测试结果、P01–P04截图、模型调用脱敏证据、五路线数据来源及已知限制。

**派发结论：沿用原任务编号，按V1.2立即执行。**