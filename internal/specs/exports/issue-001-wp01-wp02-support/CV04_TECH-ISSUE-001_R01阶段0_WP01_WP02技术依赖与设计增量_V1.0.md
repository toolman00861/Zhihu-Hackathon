# CV-04｜TECH-ISSUE-001 P0-REMEDIATION-ROUND-01 阶段0/WP01/WP02技术依赖与设计增量 V1.0

-   子任务：`TECH-ISSUE-001-CV00-P0-REMEDIATION-ROUND-01-CV04`
-   权限：A2，只读技术核查与设计提案
-   汇报：CV-00 ONLY
-   当前main HEAD：`b8192dcf1f622f2574690b00f956ed26b3613eb1`
-   状态：`DESIGN_DELIVERED_WITH_LIMITATIONS / STAGE0_RUNTIME_UNKNOWN / WP01_PARTIAL / WP02_BLOCKED / TEST_NOT_RUN`

## 1. 执行结论

本轮已读取指定任务书、R02集中整合与审计输入、CV-04 R02成果及当前GitHub
main关键源码。未修改代码/API/schema/DB/部署/环境变量，未运行程序测试，未经营写入。

-   **阶段0：`PARTIAL / DEPLOYMENT_UNKNOWN / TEST_ENVIRONMENT_UNKNOWN`。**
    当前GitHub main
    HEAD可核实；Demo部署commit、部署时间、实际运行版本、独立测试环境、环境所有者、数据库实例映射、备份/回滚责任均无可核验运行证据，保持UNKNOWN。不得推断部署版本等于main。
-   **WP01：`PARTIAL_IMPLEMENTATION_PRESENT / RUNTIME_UNKNOWN / TEST_NOT_RUN`。**
    有服务端命令入口、访客cookie身份、PostgreSQL连接池候选、round行锁、state_version、同事务写入round状态和receipt基础。未证实线上运行路径；存在PGHOST配置检测与连接串解析不一致；生产身份/权限与数据隔离证据不足。
-   **WP02：`PARTIAL_FOUNDATION / BLOCKED_FOR_SAFE_RECONCILIATION`。**
    operationId、payload hash、COMMITTED/REJECTED
    receipt和查询API存在；没有持久化UNKNOWN_OUTCOME或DEFINITE_ROLLBACK终态。客户端UNKNOWN状态仅React内存，刷新/重启丢失。found=false被客户端当作"确认未执行"并解除阻断，不足以证明完整回滚。HTTP
    500也未统一归类为UNKNOWN。
-   **实施/验收顺序严格为阶段0→WP01→WP02。**
    WP02风险优先级高，但不得跳过阶段0和WP01。

## 2. 输入与证据边界

已完整读取： -
`CV00_CV04_TECH-ISSUE-001_R01_阶段0_WP01_WP02技术依赖与设计任务书_V1.0.md` -
`CV00_R02三专业集中整合报告_V1.0.md` -
`CV00_R02_CV06审计接收与集中整合增量_V1.0.md` -
`CV06_R02_P0-R02增量独立审计报告_V1.0.md` -
`CV00_CV06_P0-R02增量独立审计任务书_V1.0.md` -
`CV02_R02_残余业务规则澄清增量_V0.1.md` -
`CV04_TECH-ISSUE-001_R02技术依赖闭合增量_V1.0.md` -
`CV04_TECH-ISSUE-001_R02实施前置与依赖审查矩阵_V1.0.xlsx` - CV04
R02专业回执及索引。

CV-03模型/不变量基线原始工作簿本轮未全部恢复并逐项核读。需要CV-03原件确认的业务不变量标记`SOURCE_DEPENDENCY / UNKNOWN`，不补造。

## 3. GitHub当前main证据

仓库：`toolman00861/Zhihu-Hackathon`；默认分支：`main`。
最新commit检索结果：`b8192dcf1f622f2574690b00f956ed26b3613eb1`。
Commit时间：`2026-12-05T10:09:04Z`；说明：新增Docker
Compose应用+PostgreSQL本地/自托管栈。

实际读取： - `lib/db.ts` - `lib/round-store.ts` - `lib/api-auth.ts` -
`app/api/rounds/[roundId]/commands/route.ts` -
`app/api/rounds/[roundId]/receipts/[operationId]/route.ts` -
`app/api/health/route.ts` - `components/sim-provider.tsx` -
`docker-compose.yml` - `Dockerfile` - `.env.example`

应用关键业务源码与此前R02审查的相关实现保持一致；但HEAD已前进，当前报告以本轮HEAD为基线。源码存在不等于已部署或运行。

## 4. 阶段0｜环境与部署核查

  ----------------------------------------------------------------------------------------------------
  核查项                          结果                    证据/限制
  ------------------------------- ----------------------- --------------------------------------------
  GitHub仓库/默认分支             FACT                    `toolman00861/Zhihu-Hackathon` / `main`

  当前main HEAD                   FACT                    `b8192dcf1f622f2574690b00f956ed26b3613eb1`

  Demo实际部署commit/镜像digest   UNKNOWN                 无部署平台记录

  Demo部署时间/运行版本           UNKNOWN                 未取得发布记录；未调用真实Demo health

  独立测试环境ID/URL              UNKNOWN                 未取得环境标识

  环境所有者/测试责任人           UNKNOWN                 无正式登记

  Demo/测试/生产数据库实例映射    UNKNOWN                 Compose只定义本地Postgres

  测试数据隔离/重置方式           UNKNOWN                 无隔离证明

  备份/恢复/回滚边界及责任人      UNKNOWN                 无策略或演练证据

  程序测试                        NOT_RUN                 未执行Build/Lint/Smoke/API/DB/并发/E2E
  ----------------------------------------------------------------------------------------------------

### 4.1 Compose配置静态审查

main新增`docker-compose.yml`，静态包含`postgres:16-alpine`、app服务、healthcheck、`crossveil-pg`命名卷及8080端口。此文件注释定位为本地/自托管，不是Demo生产部署证据。

风险： 1.
`POSTGRES_PASSWORD=password`及应用连接串内固定密码不可视为生产密钥管理方案。
2. 命名卷不等于备份；没有备份、恢复、保留或回滚策略证据。 3.
`depends_on: service_healthy`仅表示容器启动依赖，不证明业务运行正确。 4.
未执行`docker compose up`、healthcheck或连接测试。

## 5. WP01｜权威命令执行与持久化

### 5.1 已有源码基础（静态FACT）

-   commands POST route读取visitor
    cookie、解析`operationId`、`expectedStateVersion`和command，再调用`executeRoundCommand()`。
-   `api-auth.ts`通过`cv_visitor_token`形成访客标识，cookie使用httpOnly、sameSite=lax，生产环境secure。
-   Postgres分支对`cv_rounds`执行`SELECT ... FOR UPDATE`，校验visitorId、schema/config版本及state_version。
-   `withPgTransaction()`执行BEGIN/COMMIT，异常时尝试ROLLBACK。
-   成功路径在同一事务内更新`cv_rounds`、插入新增快照（如有）及`cv_operation_receipts`。
-   `cv_rounds`含visitor_id、state_version、schema_version、sim_state。
-   `/api/health`静态返回storageMode、Postgres
    configured/connected及engine/config版本。

### 5.2 缺口与风险

**WP01-OPEN-01｜PGHOST配置检测与解析不一致。**
`isPostgresConfigured()`检查DATABASE_URL、PGHOST或POSTGRES_URL；`resolveConnectionString()`仅读取DATABASE_URL或POSTGRES_URL。仅配置PGHOST时，系统可能判定Postgres已配置，但连接池未使用PGHOST构造连接参数。需先确定唯一配置契约并校验，当前不修改。

**WP01-OPEN-02｜访客身份不等于完整安全验收。** 有访客token与round
visitorId隔离，但cookie部署域/代理、多实例一致性、会话撤销/轮换、CSRF策略及授权边界未取得运行证据。

**WP01-OPEN-03｜请求payload运行时校验不足。**
route主要检查command对象及type字符串，之后作TypeScript类型断言；不能据此证明所有command-specific字段均有运行时schema校验。

**WP01-OPEN-04｜权威持久化运行证据缺失。**
DDL和代码路径存在，但实际Demo/生产数据库、连接、DB权限、备份、恢复、迁移及多实例证据UNKNOWN。

**WP01-OPEN-05｜COMMIT期间故障结果可能不确定。**
事务包装器异常时尝试ROLLBACK；若网络在COMMIT期间断开，客户端不能仅凭ROLLBACK调用证明最终是否提交。当前没有持久化协调状态消除此不确定性。

### 5.3 WP01设计提案（PROPOSAL）

-   所有状态变更命令经唯一服务端命令边界执行；客户端只提交意图和状态版本。
-   分层校验command envelope、command-specific
    payload、operationId、expectedStateVersion及visitor scope。
-   round状态和业务回执只由权威数据库事务更新，客户端投影只读。
-   明确单一Postgres连接配置来源，启动时验证完整性，避免"配置检测成功但连接参数未解析"。
-   为环境记录稳定environment_id、部署commit/镜像digest；main
    HEAD不得作为部署身份。
-   环境证据包包括部署元数据、health脱敏输出、DB只读健康证据、schema版本和环境负责人登记。

所有字段/结构均为PROPOSAL，未批准、未实现。

## 6. WP02｜operationId与持久回执

### 6.1 已有源码基础（静态FACT）

-   客户端每次命令生成operationId。
-   服务端计算`SHA256(JSON.stringify(command))`并与`(round_id, operation_id)`关联。
-   `cv_operation_receipts`主键为`(round_id, operation_id)`，包含command_type、payload_hash、expected/result
    state_version、receipt_status、result_code、message、response_snapshot、created_at。
-   receipt状态约束仅允许COMMITTED/REJECTED。
-   同ID同payload重放原回执；同ID不同payload返回409。
-   round状态更新与COMMITTED receipt插入处于同一Postgres事务。
-   业务校验失败会写REJECTED receipt，round业务状态不更新。
-   查询API返回receipt；无记录时返回`found=false`。

### 6.2 缺口

1.  schema没有UNKNOWN_OUTCOME或DEFINITE_ROLLBACK状态。
2.  客户端`unknownOutcome`仅保存在React
    useState，刷新/重启后不保证保留。
3.  查询成功后客户端无条件清除unknown锁；若found=false，会提示"服务端确认未执行"并解除阻断，证据不足。
4.  客户端只将HTTP \>=502及fetch异常归入UNKNOWN；HTTP
    500可能进入普通JSON错误路径。
5.  原operationId未形成可跨刷新恢复的权威待核验记录。
6.  receipt查询缺少事务终态证明、commit/rollback证据、对账版本及完整审计指纹。
7.  payload_hash只覆盖command
    JSON，未绑定roundId、visitorId、expectedStateVersion及协议版本等完整请求语义。
8.  state_version冲突等在receipt查询前直接返回的分支不创建receipt；响应丢失时需区分明确拒绝与结果未知。
9.  COMMIT期间连接异常时不能用一次ROLLBACK调用证明DEFINITE_ROLLBACK。

## 7. WP02候选状态机（PROPOSAL，非正式规范）

建议区分服务端权威状态和客户端观察状态。

服务端候选： - `RECEIVED`：operationId及请求指纹已持久登记。 -
`PROCESSING`：执行中，须定义租约/超时接管。 -
`COMMITTED`：业务状态与成功receipt同事务提交并可读回。 -
`REJECTED`：业务规则拒绝，业务状态未改变且拒绝receipt已持久提交。 -
`DEFINITE_ROLLBACK`：存在可验证事务回滚/无业务提交证据，operationId终态固定。 -
`UNKNOWN_OUTCOME`：不能证明成功、拒绝或完整回滚，持久化并阻断后续写入。 -
`CONFLICT`：同operationId绑定不同canonical request hash。

状态名、转换条件、PROCESSING及DEFINITE_ROLLBACK证明方式须CV-00协调CV-02/CV-03/CV-06后审批；不得假定A4-01已批准扩展。

客户端候选：
`IDLE → SUBMITTING → ACKNOWLEDGED_COMMITTED / ACKNOWLEDGED_REJECTED / UNKNOWN_LOCKED`

进入UNKNOWN_LOCKED时保存原round_id、operation_id、canonical_request_hash及时间；不生成新ID替代原请求；刷新/重启后从权威待核验记录恢复。查询失败、无回执或状态不一致时继续锁定，只有服务端可审计终态证明才能解除。

禁止： - 仅凭HTTP错误码或found=false转成REJECTED/DEFINITE_ROLLBACK。 -
UNKNOWN状态下盲目新ID重试。 -
COMMITTED与REJECTED等终态对同一operationId反向改写。

## 8. 原operationId终态对账设计（PROPOSAL）

候选查询键：round_id、operation_id、visitor/session
scope；可选request_hash仅用于一致性校验。

候选响应：found、operation_status、request_hash、round_state_version、result_state_version、transaction_reference、commit_evidence、rollback_evidence、first_seen_at、last_updated_at、reconciliation_version、evidence_complete、next_action（只读）。

  ---------------------------------------------------------------------------------------------------
  查询结果                       处理                                         写入锁
  ------------------------------ -------------------------------------------- -----------------------
  COMMITTED且回执/版本一致       同步客户端状态                               可解除该操作锁

  REJECTED且证明业务状态未变     展示拒绝原因                                 可解除该操作锁

  DEFINITE_ROLLBACK且证据完整    展示确定失败/完整回滚                        按规则允许后续新意图

  RECEIVED/PROCESSING            继续核对                                     保持

  UNKNOWN_OUTCOME                人工/后台对账                                保持

  found=false                    证据不足，检查请求到达、事务日志、迟到窗口   保持

  查询失败/权限失败/版本不一致   不推断终态                                   保持

  hash不一致                     记录冲突                                     保持
  ---------------------------------------------------------------------------------------------------

DEFINITE_ROLLBACK不能仅由"没有receipt"推断。候选证明至少应包含：原operationId已登记；请求指纹与round/visitor
scope匹配；数据库事务最终结果证据；业务状态版本未因该命令推进；不存在仍执行/排队/可迟到提交的同ID事务；越过经批准的请求/事务完成窗口或取得数据库事务终态；对账结论和证据指纹已持久记录。否则保持UNKNOWN。

## 9. 事务边界候选（PROPOSAL）

A.
单Postgres事务内登记operation、更新round、写终态receipt；需专门解决COMMIT未知窗口及登记随事务回滚的问题。

B. 持久operation
ledger先登记RECEIVED，再由worker/执行者claim并推进PROCESSING；业务状态与终态receipt同事务提交。需租约、fencing、超时接管和僵尸worker治理。

C. 仅当未来命令触发外部副作用时评估transactional
outbox；当前模拟引擎数据库内状态变更未必需要消息队列，不应为复杂度而采购基础设施。

本轮不选定方案；建议CV-00组织A/B故障窗口比较后再决策。

## 10. 阶段0→WP01→WP02依赖图

``` mermaid
flowchart TD
  S0["阶段0：代码/部署/环境/DB身份/隔离/恢复证据"]
  G0{"CV-00确认阶段0基线？"}
  W1A["WP01-A：命令入口、身份与权限"]
  W1B["WP01-B：Postgres配置、连接、权威存储、事务"]
  W1C["WP01-C：state_version、锁、运行时payload校验"]
  G1{"WP01运行时及持久化证据可核验？"}
  W2A["WP02-A：operationId与canonical request hash"]
  W2B["WP02-B：持久receipt状态机与事务边界"]
  W2C["WP02-C：原operationId查询、终态对账、刷新恢复"]
  G2{"WP02终态证据可复核？"}
  AUTH["CV-00另行实施授权 / 必要A4决策"]
  S0 --> G0
  G0 -->|是| W1A
  G0 -->|否| S0
  W1A --> W1B --> W1C --> G1
  G1 -->|是| W2A
  G1 -->|否| W1A
  W2A --> W2B --> W2C --> G2
  G2 -->|是| AUTH
  G2 -->|否| W2A
```

文档/证据清单可并行准备；真实实施/验收必须遵循阶段0→WP01→WP02。

## 11. OPEN/UNKNOWN/BLOCKED/NOT_RUN增量

  ----------------------------------------------------------------------------------------------------------------------
  编号              类别              状态                            内容
  ----------------- ----------------- ------------------------------- --------------------------------------------------
  R01-S0-01         UNKNOWN           NOT_VERIFIED                    Demo部署commit/时间/镜像digest

  R01-S0-02         UNKNOWN           NOT_VERIFIED                    独立测试环境ID、所有者、测试责任人

  R01-S0-03         UNKNOWN           NOT_VERIFIED                    Demo/测试/生产数据库实例映射与隔离

  R01-S0-04         UNKNOWN           NOT_VERIFIED                    备份、恢复、回滚边界及责任人

  R01-WP01-01       OPEN              OPEN                            PGHOST配置检测与连接串解析不一致

  R01-WP01-02       OPEN              OPEN                            cookie身份、授权、CSRF、多实例边界未验收

  R01-WP01-03       OPEN              OPEN                            command-specific运行时payload校验不足

  R01-WP01-04       BLOCKED           RUNTIME_UNKNOWN                 Postgres部署连接、DB权限及运行读写证据缺失

  R01-WP01-05       OPEN              OPEN                            COMMIT期间连接异常时终态不确定

  R01-WP02-01       BLOCKED           PARTIAL_FOUNDATION              receipt状态仅COMMITTED/REJECTED

  R01-WP02-02       BLOCKED           CLIENT_STATE_VOLATILE           UNKNOWN仅React内存，刷新/重启不持久

  R01-WP02-03       BLOCKED           FALSE_CLEAR_PATH                found=false即解除阻断，不能证明DEFINITE_ROLLBACK

  R01-WP02-04       BLOCKED           HTTP_ERROR_CLASSIFICATION_GAP   HTTP 500可能进入普通错误处理路径

  R01-WP02-05       OPEN              OPEN                            payload_hash未覆盖完整请求语义

  R01-WP02-06       OPEN              OPEN                            receipt缺少终态证据、对账版本及审计指纹

  R01-WP02-07       UNKNOWN           NOT_VERIFIED                    迟到请求窗口、人工对账责任、回执保留策略

  R01-TEST-01       TEST              NOT_RUN                         未执行Build/Lint/Smoke/API/DB/并发/E2E

  R01-AUTH-01       AUTH              NOT_AUTHORIZED                  代码/API/schema/DB/部署修改未授权

  R01-AUTH-02       AUTH              NOT_AUTHORIZED                  真实程序测试、Fixture及经营写入未授权
  ----------------------------------------------------------------------------------------------------------------------

## 12. 限制与CV-00请求

-   CV-03模型/不变量原始工作簿未全部恢复并逐项核读；业务不变量依赖CV-03来源，不补造。
-   没有取得Demo部署平台、真实运行环境及生产数据库证据。
-   未运行程序测试；源码结论均为静态观察。
-   未读取秘密值；未修改代码/API/schema/DB/部署/环境变量/正式参数。
-   未改变A4审批、LOCK、缺陷或正式数据库状态。

请CV-00： 1.
指定部署/环境证据提供责任方，补齐部署commit、环境ID、DB映射、隔离及回滚责任。
2. 确认阶段0证据包验收人；阶段0关闭前不进入WP01真实运行验证。 3.
协调CV-02/CV-03核对UNKNOWN_OUTCOME及DEFINITE_ROLLBACK业务/财务不变量。
4. 决定是否将PGHOST配置不一致、HTTP
500分类和found=false解除阻断列为下一轮优先技术缺陷。 5.
若后续方案改变A4-01语义，再另行提交正式变更/A4议案。

**最终状态：`DESIGN_DELIVERED_WITH_LIMITATIONS / CV00_REVIEW_PENDING / STANDBY`**