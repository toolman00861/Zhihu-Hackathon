# CV-04｜TECH-ISSUE-001 P0依赖闭合技术核验报告 V1.0

-   主工作包：`TECH-ISSUE-001-CV00-P0-DEPENDENCY-CLOSURE-001`
-   子任务：`TECH-ISSUE-001-CV00-P0-DEPENDENCY-CLOSURE-001-CV04`
-   日期：2026-12-05 UTC+8；权限A2，只读核验与技术设计
-   输入：CV00 P0方案V1.0；CV04技术设计/字段矩阵V1.2；实施拆分V1.1
-   汇报CV-00 ONLY；成果副本交CV-07归档
-   状态：`COMPLETED_WITH_LIMITATIONS / READY_FOR_CV00_REVIEW`
-   设计：`PROPOSAL / NOT_IMPLEMENTED / NOT_LOCKED`；代码授权`NOT_AUTHORIZED`；测试`NOT_RUN`

## 1. 执行结论

本轮已完成GitHub main HEAD/Tree与相关源码复核、CV04
V1.2/V1.1对照、XFI-01/02/03、CV04-OPEN-22/23/24依赖候选、WP01-WP08前置条件更新及A4/CV-00授权边界划分。

**本轮不关闭XFI/OPEN，不把候选转为正式规则。**

1.  当前GitHub基线已从V1.2记录的`77676e21...`更新为`c3f42572...`。最新HEAD只新增安全风险文档；经营核心源码Blob
    SHA与此前核验版本一致。V1.2旧HEAD不能继续作为当前实施基线。
2.  经营模拟仍由客户端`SimProvider`和`sessionStorage`管理。未发现服务端权威经营状态、`run_id`、单调`state_version`、订单版本、取消事实、持久操作回执、取消/FIFO原子事务或D23/D30快照存储。
3.  Agent后端只有`/health`、`/agent/report`、`/agent/draft`。报告/草案接口接收请求中的`SimState`并返回结果，不是权威经营命令执行引擎。
4.  XFI-01已批准的无有效确认分支不得重开：不取消、不挂起、不等待，CP03正常FIFO。待决的是确认凭证时间窗口、有效期、绑定对象及迟到/过期处理。
5.  XFI-02已知相对顺序为"适用取消检查→FIFO→原日末快照→动态风险判断"；D23精确CP03/CP03_POST、OBS02确认门槛、快照失败策略、D30快照与SYS02冻结/REV01顺序仍OPEN。
6.  XFI-03只讨论"已明确确认取消但事务确定失败且整体回滚"。这不同于结果未知；不得推断自动重试、自动继续FIFO或暂停整个CP03。
7.  OPEN-22：TEST-V1标准路径不可自然形成所需跨日待发货订单；应使用A4-02范围内指定的隔离fixture，不改`orderCap`、`shipPerDay`、`accept_day+3`或FIFO。
8.  OPEN-24：独立取消事实必须进入订单/物流/待发货/GMV/履约率投影；不新增正式`OrderStatus`"已取消"，不删除原始订单，不擅定GMV或履约率分母。
9.  WP01-WP05、WP07-WP08建议`BLOCKED`；WP06仅`READY_FOR_IMPLEMENTATION_REVIEW`，不等于实施就绪。
10. 新增Agent本地RAG风险：默认导入扫描`doc/*.md`且未见白名单，检索结果进入Agent提示上下文。Chroma实际是否含隐藏内容为UNKNOWN，不代表已发生泄露；建议作为安全验收闸门。

**总状态：P0技术依赖候选已整理，但依赖未闭合，完整实施令仍不可发布。**

## 2. 基线与审批保护

  -------------------------------------------------------------------------------------------
  项目                                当前基线
  ----------------------------------- -------------------------------------------------------
  研发规范                            `DELIVERY-V1.0 + DELIVERY-FINAL`

  商业证据                            `ARCHIVE-V1.0`

  测试数据                            `TEST-V1`，仅测试数据

  活动候选数据库                      `MASTER-CANDIDATE V0.5 / f75 SHA / DRAFT / READ_ONLY`

  正式主数据库                        `UNKNOWN / NOT_AUTHORIZED`

  GitHub                              `toolman00861/Zhihu-Hackathon / main / c3f42572...`
  -------------------------------------------------------------------------------------------

A4状态保持：A4-01/04/05 `PARTIALLY_APPROVED / NOT_LOCKED`；A4-02/03/06
`APPROVED / NOT_LOCKED`。A4-02
DECISION-01已明确无有效确认时正常FIFO，不得重新列为待决。未修改数据库/参数/审批，未生成V0.6.2。

## 3. GitHub基线与源码

### 3.1 当前HEAD

  ------------------------------------------------------------------------------------------------
  项目                                本轮核验
  ----------------------------------- ------------------------------------------------------------
  Repository / Branch                 `toolman00861/Zhihu-Hackathon` / `main`

  HEAD                                `c3f42572cfb9fb274553e7cce4cb94bfc97e4dc3`

  Tree SHA                            `ac8158c1ae32bac185081b9cb1f9fd4db348fb80`

  Commit时间                          `2026-12-04T12:45:12Z`（UTC+8 20:45:12）

  Commit message                      `docs(security): record Agent RAG ingestion exposure risk`

  变更                                55 additions / 0 deletions；更新README并新增RAG安全风险记录

  Tree                                `truncated=false`
  ------------------------------------------------------------------------------------------------

V1.2旧基线为`77676e21f957fcc859154dfd754e534a42b7f7cf` / Tree
`aa1dd41c46e323a46dc812155040250503fc0499`；上一轮参考为`897c491326ed40eb36969efe913cc89a44b1ad44`。GitHub
HEAD不等于CloudBase部署Commit，部署版本仍`DEPLOYED_BUILD_UNKNOWN`。

### 3.2 当前源码Blob

  --------------------------------------------------------------------------------------
  文件                                      Blob SHA
  ----------------------------------------- --------------------------------------------
  `lib/sim.ts`                              `8717396984a9fe76cb92cfc060402f14fc22935c`

  `components/sim-provider.tsx`             `7a7d48a4c8bdf94a8b2afe932ee3377b91eacddd`

  `components/workbench/workbench.tsx`      `fb46e74a71e0216acd059e51f0cdb70cff4e90f0`

  `components/workbench/task-form.tsx`      `cc242db6be974adfd79bb0965cb2fd43f14d170b`

  `components/workbench/module-panel.tsx`   `004a080d0269ed89995a2368c3209efa624e36e0`

  `components/review-screen.tsx`            `31c5580ad17d17624ed1184a77fe9057f31139e5`

  `agent/rag.py`                            `7f125bb7ad13e6d0e9510f35737baf681e73ff8d`

  `agent/nodes.py`                          `553bed8102e64ef244de3dcf5b862719f06b7d57`

  `agent/graph.py`                          `b8304cc3c38d72b1a78d9b91810565089aafb4c0`

  `agent/main.py`                           `9782c8c93a4143e41aaddef4c116ebfe26906f4d`

  `agent/schemas.py`                        `7783412a19e6f6178c1add44c90b2a3edf7ab049`
  --------------------------------------------------------------------------------------

### 3.3 与V1.2/V1.1设计比较

-   `OrderStatus`仍为四种状态；`TaskStatus`仍为六种。没有"已取消"状态。
-   `SimState.version=3`是结构版本；无`run_id`/单调`state_version`。
-   `Order`无`fixture_id`、独立`accept_day`、`Order.version`、确认凭证、取消事实或订单级资源引用。
-   `runCP03()`承接后直接FIFO；无取消闸门、取消事务及取消事实过滤。
-   `runCP01()`仍以`delivered > 0`触发OBS02；`confirmObserve()`不检查D23快照回执。
-   `advance()`执行当前日CP03，再进入下一模拟日执行CP01/CP02；D30经`settle()`冻结，但无独立快照。
-   `salesThb()`按`orders.length × priceThb`；无正式`netGMV`。`fulfillRate()`以已交付/已回款订单数除以全部订单数。
-   `pendingQty()`、订单分组和物流计数按现有OrderStatus读取。
-   Agent
    Graph接收请求中的SimState；未发现权威状态持久化/事务checkpointer。当前Next.js
    tree未发现`app/api`、数据库迁移、ORM schema或数据库客户端。

V1.2缺口判断仍成立，但Git基线已过时；V1.2字段矩阵仍为PROPOSED，不是实际API/schema。V1.1
WP03/WP05依赖更新仍适用，需追加本轮差异。原件保留，不覆盖。

## 4. XFI-01｜确认与FIFO

**已批准：**
无明确确认、未响应、确认无效或未到达时不取消、不挂起、不等待，CP03正常FIFO；FIFO发货后不得再走发货前取消。

**源码缺口：**
当前P03订单展示按日/SKU/来源/状态分组；无独立订单详情、取消确认控件、`confirmationRef`、`run_id`、`fixture_id`、独立`accept_day`、订单版本或稳定操作ID。

**候选（PROPOSAL）：**
CP03前预览及明确确认；凭证绑定`run_id + fixture_id + order_id`并关联资格日/订单版本；CP03闸门重验凭证、fixture、资格、订单状态和版本；无效/过期/错绑/已发货则跳过取消并正常FIFO；有效确认使用稳定`operationId`，未知结果查询原权威回执。

**A4决定：**
确认窗口、有效期、提前/迟到确认、绑定对象、订单/版本变化或fixture重置后的失效规则。
**CV-00授权：**
语义获批后实现凭证、预览/确认接口、闸门校验、回执及日志。

## 5. XFI-02 / OPEN-23｜D23/D30快照

**已知相对顺序：**
`适用取消检查 → FIFO → 原日末快照 → 动态风险判断`。精确CP03/CP03_POST挂点仍OPEN。

**源码差异：**
OBS02仍由首次交付触发；确认函数不检查快照；无snapshot实体、append-only存储、hash、run_id/state_version；D30
settle冻结但不生成快照。

**D23候选：**
D23日期节点触发OBS02处理；完成当日业务及取消检查/FIFO；捕获独立D23快照，记录run_id、模拟日、checkpoint、state_version、schema_version、captured_at及hash；持久化后读回核验；保存且可读后才标记可展示；动态风险读取该快照，不以latestState/历史CP03_POST代理替代。OBS02确认可用时点由审批后的时序决定。

**D30候选：**
`D30当日业务完成 → 捕获并保存D30快照 → 核验回执 → SYS02冻结 → 创建REV01`。此顺序尚未批准。

**A4决定：**
D23精确CP、OBS02激活/捕获/回执/展示/确认顺序、快照失败是否阻断确认/推进/风险判断；D30快照与SYS02冻结/REV01顺序及失败策略。
**CV-00授权：** A4决定后实现snapshot
store、append-only、hash/幂等、读回执、run_id/state_version及latestState分离。CV-04不选存储产品。

## 6. XFI-03｜确定回滚后的FIFO

需区分：无有效确认（已批准正常FIFO）；确认取消但事务确定失败且整体回滚（后续FIFO仍OPEN）；提交结果未知（按A4-01查询原operationId，未知期间不得盲重试/相关写入）。

**不变量候选：**
回滚后取消事实/回执/资源释放/净GMV不得部分保留；不自动生成新operationId重试。

**待评估路径（均非已批准）：** A. 完全回滚后目标订单回到正常FIFO；B.
本次CP03跳过目标订单、其他订单继续；C.
阻断整个CP03，等待明确恢复/人工处理。

**A4决定：**
明确失败回滚后的目标订单及其他订单续行路径。CV-03核对模型影响，CV-00集中提交用户。批准后CV-00授权实现。

## 7. CV04-OPEN-22｜标准路径不可达与fixture

TEST-V1为`orderCap=30`、`shipPerDay=30`、初始`orders=[]`。当前CP03同次推进先承接再FIFO最多发货30单。在标准初始条件且无外部注入/人为积压前提下，不自然形成所需跨日待发货订单；这是静态推导，不是运行测试。

**候选：**
在CV-00指定的隔离fixture建立可识别订单，具备独立run_id、fixture_id、订单ID、accept_day、资格日、版本、资源预留来源及初始状态，并与正式/共享演示数据隔离。不得修改`orderCap`、`shipPerDay`、`accept_day+3`或FIFO。

-   现有A4-02指定独立测试订单范围内，fixture技术机制可由CV-00授权后实施，不需新A4。
-   扩展普通用户订单取消或修改既有参数/规则，须CHANGE + A4。

## 8. CV04-OPEN-24｜取消事实投影

  读取项           当前逻辑                             风险
  ---------------- ------------------------------------ ----------------------
  待发货           `pendingQty()`按待发货状态计数       未排除独立取消事实
  订单列表         按day/SKU/source/status分组          无取消事实展示
  物流计数         统计status非待发货                   取消事实可能误读
  销售额/GMV代理   `orders.length × priceThb`           取消订单可能仍计入
  净GMV            无正式字段/函数                      口径未定
  履约率           已交付/已回款数 ÷ 全部订单数         取消订单分母处理未批
  资源             reserved/fulfillReserveCny为聚合值   无订单级引用

**候选（PROPOSAL）：**
保留原始订单；不新增OrderStatus；用独立追加式取消事实记录关联run/fixture/order/operation/确认凭证/版本/资源分录；所有FIFO、待发货、订单、物流、GMV/净GMV、收入、履约率投影统一识别该事实；取消事实、SKU预留、履约资金预留及回执同一原子事务提交。

**A4决定：**
累计GMV、净GMV、履约率分母、订单/物流展示、销售额/收入/退款/KPI口径。
**CV-00授权：** 口径批准后实现取消事实、统一投影、资源引用及原子写集。

## 9. WP01--WP08状态与依赖

  -----------------------------------------------------------------------------------------------------------------------------------------------------------------
  WP                工作包                  建议状态                            关键前置条件
  ----------------- ----------------------- ----------------------------------- -----------------------------------------------------------------------------------
  WP01              权威命令执行边界        `BLOCKED`                           CV-00确定架构范围；权威状态存储/身份/部署选型OPEN；Agent API不是经营引擎

  WP02              G02任务状态与操作回执   `BLOCKED`                           A4-01剩余异常规则；operationId/回执存储/查询/对账；WP01

  WP03              G03取消/FIFO原子交易    `BLOCKED`                           XFI-01/03；OPEN-22/24；fixture；accept_day映射；Order.version/CAS；订单级资源引用

  WP04              G04 RISK-04同日核对     `BLOCKED`                           A4-04未执行分支；权威账本及币种/精度；CV-03公式；CP03_POST

  WP05              G04 RISK-05快照         `BLOCKED`                           A4-05精确CP与失败策略；OPEN-23；run_id/state_version；snapshot store/hash/幂等

  WP06              G01快进调度             `READY_FOR_IMPLEMENTATION_REVIEW`   A4-06已批；需CV-02公开节点/隐藏事件CP映射及CV-00授权；仅评审准备

  WP07              旧状态兼容与迁移        `BLOCKED`                           WP01目标存储；CV-07历史基线；旧订单字段映射；sessionStorage v3迁移/回滚

  WP08              实施验收与独立复核      `BLOCKED`                           WP01--07实现；部署身份；独立测试环境/轮次/重置责任；CV-06独立审计
  -----------------------------------------------------------------------------------------------------------------------------------------------------------------

依赖：WP01为WP02--05基础；WP02为WP03提供回执治理；WP03依赖A4-02/03及XFI/OPEN；WP04依赖权威账本；WP05依赖状态版本和快照；WP06需CV-02节点映射；WP07依赖WP01和CV-07历史核验；WP08最后集成测试并由CV-06独立审计。

最低验收均为未来测试、当前NOT_RUN：WP01权威命令与权限；WP02幂等回执；WP03取消/FIFO互斥和资源原子性；WP04同日币种精度分组；WP05不可变快照与latestState分离；WP06逐日调度/事件中断/用户恢复；WP07迁移对账/回滚；WP08
Build/Lint/API/DB/并发/幂等/snapshot/UI/E2E证据及CV-06审计。

## 10. A4与CV-00授权边界

**需要用户A4决定：** XFI-01确认窗口/有效期/绑定/过期与迟到处理；XFI-02
D23精确CP、OBS02确认门槛、快照失败策略、D30与SYS02/REV01顺序；XFI-03确定回滚后的FIFO续行路径；OPEN-24
GMV/净GMV/履约率分母及订单展示；A4-01异常阈值/持续性/恢复语义；A4-04未执行营销分支字段/语义；普通用户取消扩张、改变orderCap/shipPerDay/accept_day+3/FIFO或新增正式状态/OP/售后，必须CHANGE +
A4。

**A4决定后只需CV-00明确实施授权：** WP01权威命令边界；WP02
operationId/receipt；WP03
fixture/版本/CAS/资源引用/原子事务；WP04账本字段及聚合；WP05
run_id/state_version/snapshot；WP06已批准规则调度；WP07迁移/对账/回滚；WP08测试与CV-06审计准备；RAG
allowlist/检索过滤/索引检查。

基础设施不由CV-04自行选定。若涉及新增预算、敏感数据驻留/访问、不可逆迁移、重大供应商锁定或超出授权，CV-00应提交用户A4；其他技术选择也须先有CV-00实施授权。

`PROPOSED`不是正式schema；取消事实记录不是正式OrderStatus；`READY_FOR_IMPLEMENTATION_REVIEW`不是实施就绪；CV-04自检不代替CV-06独立审计或用户验收。

## 11. 新增Agent RAG安全风险

源码事实：`agent/rag.py`默认`DEFAULT_DOCS_DIR = REPO_ROOT / "doc"`；`ingest_repo_docs()`使用`glob("*.md")`扫描该目录全部顶层Markdown，未见显式安全白名单；`search_local_rag()`查询Chroma，未见本地可见性过滤；`agent/nodes.py route_node()`调用`search_rag()`并把命中写入`rag_chunks`，后续进入提示上下文。项目`doc/`含内部技术资料；`agent/data/chroma/`不在Git
Tree，现有Chroma内容为UNKNOWN。

这是条件性代码路径风险，不是已确认泄露。建议导入allowlist、检索同等过滤、核查已有Chroma；若曾导入不允许chunk，按批准流程重建派生索引并留痕；测试隐藏事件、未来事件、BASE-001私有结果不进入提示。建议作为WP08安全闸门或由CV-00另行派发，不扩大模型可见范围。

## 12. 原CV09 Demo任务沿用

继续沿用`TECH-ISSUE-001-CV09-DEMO-ACCESS-RECOVERY-001-CV04`，不创建重复任务，也不将GitHub
HEAD认定为部署版本。CloudBase部署侧证据、Work Cloud
Browser访问、独立测试轮次、隔离与重置责任仍需补齐；这些缺口阻断真实写入测试和最终验收。隔离/轮次/重置未确认前，不建议CV-09进行经营状态变更。本轮未部署、未改访问控制、未创建测试轮次。

## 13. 自检与最终状态

**已完成：**
P0方案V1.0、CV04设计V1.2、字段矩阵V1.2、实施拆分V1.1、OPEN登记、XFI复核台账读取；GitHub
main HEAD/Tree/提交及相关源码重新读取；依赖、审批边界和WP状态建议形成。

**未执行（NOT_RUN）：** Build/Lint/Smoke/UI/E2E；Agent
API及RAG运行；Chroma集合检查；数据库/迁移/事务/并发/幂等/快照测试；CloudBase部署侧核验；Work
Browser重访；fixture创建、经营状态写入或重置。

**未修改：**
GitHub代码/分支/PR/Issue；API/schema/数据库/迁移；部署/访问控制/环境变量/Chroma；TEST-V1/正式参数/GL-CR01至08/审批；XFI、OPEN、CV06-QA-L01、GL-DEF01；正式主库及候选库。未生成V0.6.2。

  项目                 状态
  -------------------- -------------------------------------------------
  CV04本轮子任务       `COMPLETED_WITH_LIMITATIONS`
  当前GitHub基线       `RECHECKED / c3f42572...`
  XFI-01/02/03         `OPEN`
  CV04-OPEN-22/23/24   `OPEN`
  WP01--WP05           `BLOCKED`
  WP06                 `READY_FOR_IMPLEMENTATION_REVIEW`（非实施就绪）
  WP07--WP08           `BLOCKED`
  代码实施             `NOT_AUTHORIZED / NOT_STARTED`
  程序测试             `NOT_RUN`
  CV09轨道             原任务继续，未关闭
  CV-04后续状态        `STANDBY`

## 14. 提交CV-00建议

1.  集中审阅XFI-01/02/03与OPEN-22/23/24并形成A4议案，不将候选标记为APPROVED。
2.  明确WP01基础设施评估约束；CV-04不自行选型。
3.  在A4-02范围内确定隔离fixture方式，不改TEST-V1参数。
4.  集中决定取消事实在订单/物流/GMV/净GMV/履约率的正式投影口径。
5.  将RAG可见性风险纳入Agent安全验收，先核验索引状态，不运行默认ingest。
6.  保持原CV09 Demo核验任务，不重复编号。
7.  待CV-02/03/05回执收齐后由CV-00整合，再启动CV-06独立复核和CV-07归档。
8.  只有A4批准、CV-00具体WP实施授权、CV-04刷新基线、CV-06确认规格无冲突、CV-07完成归档后，才发布正式代码实施包。

**本报告仅为A2技术核验与设计候选。仅向CV-00汇报；成果副本交CV-07归档。完成后CV-04进入STANDBY。**