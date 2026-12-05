# CV-04｜A4-02独立测试Fixture规格 V0.1

-   工作包：`TECH-ISSUE-001-A4-02-TECH-PREP-001-CV04`
-   唯一任务书：`TECH-ISSUE-001_CV00_A4-02独立测试Fixture技术准备任务书_CV04_V0.2.md`
-   补充通知：`CV00_TECH-ISSUE-001_CV04_A4-02Fixture_V0.2定点补充通知_V0.1.md`
-   日期：2026-12-05（UTC+8）；权限A2
-   状态：`COMPLETED_WITH_LIMITATIONS / CV00_REVIEW_PENDING`
-   设计：`PROPOSAL / NOT_LOCKED / NOT_IMPLEMENTED`
-   真实程序测试：`NOT_RUN`
-   代码/参数/API/schema/数据库/GitHub：`NOT_MODIFIED`

## 1. 执行结论

本轮只完成A4-02"指定独立测试订单"的Fixture规格、最低测试用例矩阵及真实实施依赖增量。未重做CV04技术设计V1.2、实施拆分V1.1、ADD-01或P0技术核验V1.0；未重新设计A4-05。

1.  V0.5和V0.6.1候选库的`09_TEST_V1`均记录`order_cap=UNLIMITED`、`ship_cap=30`。
2.  当前GitHub
    `main`源码的`TEST_PARAMS.orderCap=30`、`shipPerDay=30`；`createInitial()`用`P.orderCap`初始化`state.orderCap`；OP07范围0--30；`runCP03()`按`state.orderCap`限制新承单，并按`P.shipPerDay`限制FIFO发货。
3.  `order_cap=UNLIMITED`与当前源码默认/OP07约束30构成`SOURCE_MAPPING_CONFLICT`。本轮不选择其中一方、不修改TEST-V1或代码；由CV-00统一协调。
4.  已提交源码中未发现独立环境变量/外部配置覆盖`P.orderCap`的代码路径。`SimProvider`会恢复未结算V3
    `sessionStorage`状态，但未对恢复的`orderCap`做范围复核；这是客户端状态恢复，不是正式配置覆盖。部署环境变量/云端运行时数据未核验，记为`UNKNOWN`。
5.  不修改参数也可设计D21合成fixture：在隔离测试上下文中构造D21
    CP03前状态，预置一笔D18待发货订单；令当日`demand`为空，保留`state.orderCap=30`及`P.shipPerDay=30`。这是测试状态注入，不代表标准经营路径自然产生跨日积压。
6.  当前产品没有fixture
    builder/loader、`run_id`/`fixture_id`、取消入口/CP03取消闸门、订单级SKU及履约资金资源引用、权威持久operation
    receipt或原子取消/FIFO事务。故规格可完成，真实Fixture创建与取消竞态测试仍`BLOCKED`。
7.  订单级资源引用必须先在未来测试夹具/权威账本层建立；不能仅凭`reserved[sku]`与`fulfillReserveCny`聚合值证明单笔订单的预留、释放或消费。
8.  CV04-OPEN-22保持OPEN；CV04-OPEN-23/24及XFI-01至12均按任务书边界保留。本轮不关闭、不重编号任何事项。

## 2. 任务及基线继承

V0.2是本轮唯一有效任务书；V0.1仅保留历史，不执行。用户于2026-12-05明确恢复并派发本工作包。V0.2原件中的`READY_FOR_CV00_DISPATCH / NOT_DISPATCHED`是派发前历史状态；本轮执行状态按用户本次指令记录为`IN_PROGRESS`，原件不覆盖。补充通知为`APPEND_ONLY_CLARIFICATION / A2_DESIGN_ONLY`，不创建新任务。

  项目             继承基线                                    本轮处理
  ---------------- ------------------------------------------- ----------------------
  研发规范         `DELIVERY-V1.0 + DELIVERY-FINAL`            只读
  商业证据         `ARCHIVE-V1.0`                              只读
  测试数据         `TEST-V1`                                   只读，不改参数
  活动候选数据库   `MASTER-CANDIDATE V0.5 / f75 SHA / DRAFT`   只读
  V0.6.1           `DRAFT / CV00_ACCEPTED_FOR_REVIEW`          只读，不替代活动基线
  正式主数据库     `UNKNOWN / NOT_AUTHORIZED`                  不写入
  A4-02 / A4-03    `APPROVED / NOT_LOCKED`                     保留
  A4-05            `PARTIALLY_APPROVED / NOT_LOCKED`           本任务不处理

### 当前GitHub源码基线

Repository：`toolman00861/Zhihu-Hackathon`

  --------------------------------------------------------------------------------
  对象                                当前值
  ----------------------------------- --------------------------------------------
  Branch                              `main`

  HEAD                                `c3f42572cfb9fb274553e7cce4cb94bfc97e4dc3`

  Tree                                `ac8158c1ae32bac185081b9cb1f9fd4db348fb80`

  `lib/test-params.ts` Blob           `9cbb0999c1a5fb518bb184984a4814565041e7be`

  `lib/sim.ts` Blob                   `8717396984a9fe76cb92cfc060402f14fc22935c`

  `components/sim-provider.tsx` Blob  `7a7d48a4c8bdf94a8b2afe932ee3377b91eacddd`

  `scripts/smoke-sim.ts` Blob         `20389f22b04faf65c4c3f9b2e92e8ebff29f2f45`

  `package.json` Blob                 `d04200c51251793bcde027ffae65b41dd9633663`
  --------------------------------------------------------------------------------

本轮重新读取`main`引用；未创建分支、commit、PR、Issue或部署。GitHub
HEAD不等于云端部署版本。

## 3. TEST-V1与当前源码orderCap差异

  -------------------------------------------------------------------------------------------------------------------
  来源                       字段                                          值 性质
  -------------------------- -------------------------- --------------------- ---------------------------------------
  V0.5 / `09_TEST_V1` /      `order_cap`                          `UNLIMITED` 已批准TEST-V1测试数据；不加载正式配置
  DP-058                                                                      

  V0.5 / `09_TEST_V1` /      `ship_cap`                                  `30` 已批准TEST-V1测试数据
  DP-059                                                                      

  V0.6.1 / `09_TEST_V1` /    `order_cap`                          `UNLIMITED` 候选版本复核，仍为测试数据
  DP-058                                                                      

  V0.6.1 / `09_TEST_V1` /    `ship_cap`                                  `30` 候选版本复核
  DP-059                                                                      

  当前`lib/test-params.ts`   `TEST_PARAMS.orderCap`                      `30` 当前源码默认参数

  当前`lib/test-params.ts`   `TEST_PARAMS.shipPerDay`                    `30` 当前源码默认参数
  -------------------------------------------------------------------------------------------------------------------

**登记：**
`SOURCE_MAPPING_CONFLICT / OPEN`。不能将离线模型的`UNLIMITED`描述为当前产品实际承单能力，也不能擅自将TEST-V1工作簿改为30。

### 当前源码调用链

1.  `lib/test-params.ts`定义`TEST_PARAMS.orderCap=30`、`TEST_PARAMS.shipPerDay=30`。
2.  `lib/sim.ts`以`const P = TEST_PARAMS`读取静态测试参数。
3.  `createInitial()`以`orderCap: P.orderCap`初始化状态。
4.  OP07预览校验：`cap`必须为整数且`0 <= cap <= P.orderCap`，即0--30。
5.  `runCP03()`承接循环条件为`accepted < state.orderCap`。
6.  同一`runCP03()`筛选`status === "待发货"`订单，按`n`升序FIFO，并在`shipped < P.shipPerDay`时发货。

当前产品中每日新承单数量取运行时`state.orderCap`；每日FIFO发货数量取`P.shipPerDay`。

### 额外配置覆盖

-   已检查当前提交树中`lib/test-params.ts`、`lib/sim.ts`、`SimProvider`及相关应用文件；未发现环境变量、远程配置或独立配置文件覆盖`P.orderCap`的已提交代码路径。
-   `SimProvider`使用`sessionStorage`键`crossveil-round-v3`。恢复时仅检查`version === 3`且未结算，然后直接恢复保存的`SimState`；没有对`orderCap`重新执行0--30范围校验。
-   `reset()`调用`createInitial()`，恢复默认初始状态，不会生成D18订单fixture。
-   `sessionStorage`是客户端状态恢复，不是受信任的正式配置来源，也不能证明`UNLIMITED`已在产品中生效。
-   云端部署环境变量、远程配置、浏览器现存经营状态未在本任务中检查：`UNKNOWN`。

本轮不改`TEST-V1`、`P.orderCap`、`P.shipPerDay`、OP07、`accept_day+3`、FIFO优先级；不通过调大承单上限、调小发货上限、延迟发货或修改自然需求伪造跨日积压。

## 4. D18订单在D21的独立Fixture构造规格

### 4.1 业务时间边界

A4-03已批准：从成功承接日开始计算两个完整模拟自然日。D18成功承接后，D19与D20完整结束，最早在D21
CP03取消资格检查，且必须发生在FIFO之前。

当前`Order`类型没有独立`accept_day`字段；`runCP03()`创建订单时把当日`state.day`写入`Order.day`。本规格只将fixture元数据中的`accept_day=18`与当前`Order.day=18`作为**待确认映射候选**，不关闭CV02-A4-OPEN-04。

### 4.2 合成状态方法

建议测试起点为一个隔离的D21 CP03
PRE状态，而不是从`createInitial()`跑D18至D21。

  ---------------------------------------------------------------------------------------------------------
  逻辑对象                Fixture前置值/条件               说明
  ----------------------- -------------------------------- ------------------------------------------------
  运行日                  `state.day = 21`                 D21 CP03尚未执行

  目标订单承接日          fixture元数据`accept_day = 18`   当前代码映射候选为`Order.day=18`

  目标订单状态            `待发货`                         必须尚未发货、未交付

  发货/交付/回款日期      未发生                           `shipDay`、`deliverDay`、`payoutDay`均不得预置

  FIFO序号                有效且唯一的`n`                  保留原排序语义

  SKU                     现有有效SKU之一                  与SKU预留引用一致

  当日需求                空/零                            避免Fixture运行时新承接订单；不改变`orderCap`

  每日承单上限            保持当前基线30                   不通过调参制造订单

  每日发货上限            保持当前基线30                   不修改正常发货能力

  SKU库存                 `onHand[sku]`足以覆盖活动预留    不允许负库存

  SKU预留                 目标订单对应一笔活动预留         必须能追溯至目标订单

  履约资金预留            目标订单对应一笔活动预留         TEST-V1参考为3 CNY/单，仅测试口径

  运行上下文              独立`run_id`和fixture实例        与Demo/正式经营数据隔离
  ---------------------------------------------------------------------------------------------------------

该方法是**合成D21边界状态**，只用于验证取消资格与取消/FIFO竞争。它不声称当前标准经营流程能够自然产生D18跨日待发货订单，也不模拟或篡改真实用户经营数据。

### 4.3 当前产品不能直接创建的原因

-   `SimProvider`没有fixture导入/注入入口。
-   `createInitial()`只能生成标准初始状态；`reset()`只能重建标准初始状态。
-   `runCP03()`为内部函数；当前没有独立D21 CP03 PRE取消闸门。
-   `advance()`执行既有当日CP03后才推进日期；没有取消确认与FIFO之间的可调用测试边界。
-   当前应用使用客户端`sessionStorage`保存SimState，不是独立权威测试数据库。
-   当前代码没有取消函数、取消事实记录、稳定operationId或持久回执。

**最小依赖：** 未来由CV-00授权建立仅测试环境可用的fixture
builder/loader或独立测试harness，能在D21 CP03
PRE构造隔离状态，并在取消检查与FIFO之间提供测试挂点；不得借用生产/共享Demo的sessionStorage作为fixture注入机制。

## 5. 订单级SKU与履约资金资源引用

### 5.1 当前源码现状

当前`Order`包括订单ID、序号、日、SKU、来源、金额、状态及发货/交付/回款日期；没有订单级SKU预留引用、履约资金预留引用或取消事实引用。

当前`SimState`只有： - `reserved[sku]`：按SKU聚合的库存预留数量； -
`fulfillReserveCny`：聚合履约资金预留金额。

`runCP03()`承接新单时增加对应SKU的`reserved`，并增加`fulfillReserveCny`；FIFO发货时再扣减对应聚合值。现有模型无法仅凭聚合值证明哪一笔订单持有哪一份预留。

### 5.2 Fixture层候选关联（非正式schema）

以下仅为Fixture逻辑关系标签，不是正式字段名/API/schema：

  --------------------------------------------------------------------------------------------------------------------------
  逻辑关联                最低内容                                            必须满足
  ----------------------- --------------------------------------------------- ----------------------------------------------
  订单身份                运行ID、fixture实例、订单ID                         每笔fixture订单唯一、可回溯

  SKU预留引用             预留引用、订单ID、SKU、数量、资源状态               一笔订单对应明确SKU预留；释放或消费只能一次

  履约资金预留引用        预留引用、订单ID、金额、币种、资源状态              能识别该订单履约资金占用；释放或消费只能一次

  操作回执关联            稳定操作ID、请求内容摘要、权威回执                  重放同请求返回原回执；异请求不得复用

  取消事实关联            订单ID、操作ID、确认凭证、事务结果                  不新增正式`OrderStatus`"已取消"

  审计关联                运行ID、fixture版本/摘要、代码提交、输入/输出摘要   能从测试结果追溯原始fixture与代码版本
  --------------------------------------------------------------------------------------------------------------------------

**确认凭证与operationId关系（候选，不定稿字段名）：** 有效确认凭证应逻辑绑定同一运行、fixture实例、目标订单及提交前核验的预期订单版本；取消请求的内容摘要应覆盖该凭证引用与目标订单/版本，并关联稳定operationId。同一operationId只允许重放相同请求内容；不同内容应拒绝冲突。确认凭证有效期/迟到规则仍按未决审批处理，不在本任务设定。

### 5.3 资源守恒候选断言

-   同一Fixture内，按SKU汇总的活动订单级SKU预留数量，应与对应`reserved[sku]`聚合量一致。
-   同一Fixture内，活动订单级履约资金预留金额之和，应与对应`fulfillReserveCny`一致。
-   取消成功：目标订单SKU预留和履约资金预留均只能释放一次；SKU实物`onHand`不应因取消本身被扣减；不得形成部分释放。
-   FIFO发货成功：该订单资源只能被履约路径消费一次；之后取消请求必须因已发货而拒绝。
-   取消与FIFO竞争：只能有一条路径成功；不能同时释放和消费同一资源引用。
-   取消事务整体回滚：取消事实、回执成功状态、SKU预留释放和履约资金释放均不得部分保留。
-   本任务不定义GMV/净GMV/履约率正式口径；这些仍受CV04-OPEN-24及CV-00审批边界约束。

TEST-V1参考履约预留为3
CNY/单，仅用于测试夹具输入核对；不能自动视为正式商业参数或生产资金规则。

## 6. Fixture重复运行、重置与审计追溯

### 6.1 生命周期候选

1.  **模板冻结：**
    每个测试场景使用独立、只读Fixture模板；记录模板版本和规范化内容摘要。
2.  **创建运行：**
    每次执行生成新的运行ID及fixture实例ID；订单ID使用独立测试命名空间，禁止与正式订单或共享Demo订单冲突。
3.  **输入校验：**
    校验D21日期、D18承接日、订单状态、FIFO序号、SKU库存、活动预留引用及聚合守恒。
4.  **执行隔离：**
    在独立测试harness/测试环境运行；不读写正式主库、共享Demo或用户浏览器现存经营状态。
5.  **记录证据：**
    保存测试用例ID、代码Commit、环境标识、Fixture版本/摘要、输入状态摘要、操作ID、权威回执、事件记录、输出状态摘要及时间。
6.  **复跑：**
    相同模板可重复实例化，但每次新运行使用新运行ID和独立订单ID；不得复用上一轮已完成的运行状态。
7.  **同轮幂等：**
    同一运行内相同操作ID+相同请求内容重放，必须返回原权威回执且不重复副作用；同一操作ID+不同请求内容应拒绝冲突。
8.  **重置：**
    丢弃该次临时运行状态，重新从只读Fixture模板创建新实例；不得把`SimProvider.reset()`当作D21
    fixture重置。
9.  **归档：**
    清理前先导出输入、回执、事件与输出证据；清理临时状态不得删除审计文件或Fixture模板。

### 6.2 清理与审计责任候选

| 责任方 | 候选职责 | 当前状态 |
|---|---|---|
| CV-00 | 指定独立测试环境所有者、运行授权人及临时数据清理责任人；确认归档完成后批准清理 | `NOT_ASSIGNED` |
| CV-04 | 获CV-00实施授权后准备Fixture builder/loader及运行记录 | `NOT_AUTHORIZED` |
| CV-06 | 按CV-00派发独立执行/审计并保存原始证据 | `NOT_STARTED` |
| CV-07 | 接收Fixture模板、运行证据、回执及SHA，执行追加归档 | `PENDING_RECEIPT` |

清理顺序候选：测试结束→原始证据导出→CV-07归档核验→CV-00确认保留要求→指定责任人清理临时运行状态。责任人未指定或证据未归档时，清理保持`BLOCKED`。不得清理Fixture模板、审批凭证或审计档案。

### 6.3 当前能力差距

当前没有`run_id`、`fixture_id`、持久回执存储、独立Fixture模板版本、输入/输出摘要、服务端审计事件或Fixture专用重置接口。`SimProvider`的sessionStorage恢复及标准`reset()`不足以满足上述隔离与审计要求。因此重复运行/重置/审计方案目前为`PROPOSAL`；真实执行`BLOCKED`。

## 7. 最低测试用例矩阵说明

完整用例见配套Excel：`CV04_TECH-ISSUE-001_A4-02测试用例矩阵_V0.1.xlsx`。

-   覆盖V0.2要求的10种情形，并增加同操作ID异请求内容冲突及确定失败整体回滚用例。
-   测试ID为本轮CV04规格内部标识，不是CV-06正式测试编号。
-   每项记录Fixture前置、操作、预期业务结果、权威证据、当前可测试性及依赖。
-   所有用例当前真实程序状态均为`NOT_RUN`。
-   "取消事务确定失败且整体回滚后FIFO是否继续"必须保持`BLOCKED / NEEDS_DECISION`；只可验证取消副作用全部回滚，不可推断自动重试、自动续行或整个CP03暂停。

CV03
V1.1已有17项G03离线模型断言PASS的回执，但其明确不代表真实服务端事务、并发、持久化回执或程序通过。本轮不重复CV03离线复算，也不把离线PASS改写为程序PASS。

## 8. 真实实施依赖及阻断

  -------------------------------------------------------------------------------------------------------------------------------
  依赖                     当前状态                           最小前置条件
  ------------------------ ---------------------------------- -------------------------------------------------------------------
  A4-02指定订单确认语义    `APPROVED / NOT_LOCKED`            保持九项批准条款；CV-00明确具体实施范围

  A4-03资格日期            `APPROVED / NOT_LOCKED`            CV02/CV00确认`Order.day`与`accept_day`映射；CV02-A4-OPEN-04仍OPEN

  orderCap来源映射         `SOURCE_MAPPING_CONFLICT / OPEN`   CV-00协调TEST-V1工作簿与当前源码映射；不改任一值

  Fixture builder/loader   `BLOCKED`                          隔离harness可创建D21 CP03 PRE状态并验证输入摘要

  独立运行隔离             `BLOCKED`                          独立测试环境/命名空间；与Demo/正式数据分离

  订单级SKU资源引用        `BLOCKED / XFI-05`                 单笔订单关联SKU预留账本；可查询、释放/消费一次

  订单级履约资金引用       `BLOCKED / XFI-05`                 单笔订单关联履约资金预留；币种/金额/状态可追溯

  取消事实权威表示         `BLOCKED / XFI-04`                 独立事实/事件记录，不新增正式OrderStatus

  取消/FIFO原子互斥        `BLOCKED`                          权威状态版本、CAS/锁或等效事务边界；单订单只能一方成功

  operationId与权威回执    `BLOCKED / XFI-06`                 持久化回执、查询责任与未知结果处理；不得只依赖内存模型

  Fixture复跑/重置/审计    `BLOCKED`                          独立运行命名空间、模板摘要、运行日志和证据保留

  CV-06独立审计/实际测试   `NOT_STARTED / NOT_RUN`            实现完成后独立执行，留原始日志和环境证据
  -------------------------------------------------------------------------------------------------------------------------------

**订单版本/CAS实现依赖：** 取消提交与FIFO发货必须基于同一权威订单版本或等效原子并发控制；提交前复核应携带预期版本，只有一个竞争分支可成功。当前Order没有订单版本/CAS机制，故该项`BLOCKED`。本段仅引用既有技术设计依赖，不形成正式字段/schema。

### 8.1 授权边界

-   A4-02已批准的"指定独立测试订单"范围内，未来建立隔离Fixture技术机制不要求重新批准同一业务方向。
-   A4批准不等于代码/环境写入授权。实际建立fixture
    builder、事务、资源引用、回执或测试环境前，仍须CV-00发出明确实施授权。
-   扩展普通用户订单取消、改变TEST-V1、orderCap、shipPerDay、accept_day+3、FIFO或增加正式状态/OP/售后机制，须另行CHANGE并由用户A4审批。
-   本轮没有基础设施选型或资源分配决策。

## 9. OPEN / XFI保留状态

  ----------------------------------------------------------------------------------------------------------------------
  编号                                本轮处理
  ----------------------------------- ----------------------------------------------------------------------------------
  `CV04-OPEN-22`                      `OPEN`；新增orderCap来源冲突及Fixture注入证据；规格完成不等于可达性/程序实现关闭

  `CV04-OPEN-23`                      `OPEN / OUT_OF_SCOPE`；不重新设计A4-05

  `CV04-OPEN-24`                      `OPEN / OUT_OF_SCOPE`；不批准取消事实投影或KPI口径

  `XFI-01`                            保留：确认入口与FIFO序列化时点

  `XFI-02`                            保留：D23/D30精确CP边界及快照失败策略；本任务不处理

  `XFI-03`                            保留：取消确定失败/回滚后的FIFO策略；对应测试BLOCKED/NEEDS_DECISION

  `XFI-04`                            保留：生产取消事实的权威表示

  `XFI-05`                            保留：订单级SKU及履约资金资源引用

  `XFI-06`                            保留：operationId命名及权威持久化回执

  `XFI-07`                            保留：权威库存字段、快照存储、币种/精度缺口

  `XFI-08`                            保留：D23正式OBS02节点与当前代码触发差异

  `XFI-09`                            保留：跨专业输入版本时差；本轮记录当前main新基线

  `XFI-10`                            保留：CV04 V1.2重复章节编号，非阻断文档缺陷

  `XFI-11`                            保留：CV05 V1.3工作簿结构变化及历史版本保护

  `XFI-12`                            保留：按CV-07最新正式回执处理归档；不重复执行已完成的29/29及ADD-01 5/5 SHA核验
  ----------------------------------------------------------------------------------------------------------------------

CV02-A4-OPEN-03（真实取消/原子互斥/幂等程序实现）及CV02-A4-OPEN-04（`accept_day`字段映射）保持OPEN。本轮只补充Fixture证据和设计，不关闭任何OPEN/XFI，也不改变编号。

## 10. 明确未执行与自检

**已执行：** - 读取V0.2唯一任务书及V0.1补充通知； -
读取任务书指定的CV04/CV02/CV03/CV05/CV00/CV07输入资料； - 重新读取GitHub
`main`引用及相关源码； - 检索V0.5与V0.6.1的`09_TEST_V1`； -
形成Fixture规格、12项测试设计、资源引用及实现依赖矩阵。

**未执行：** - 未创建或注入真实Fixture； -
未运行Smoke、Build、Lint、单元、集成、并发、API、DB、UI或E2E测试； -
未运行`smoke-sim.ts`； -
未改代码、参数、API、schema、数据库、GitHub、部署、sessionStorage或Chroma； -
未修改TEST-V1、CONFIG_APPROVED、GL-CR01至08、A4审批状态； -
未生成/合并MASTER-CANDIDATE V0.6.2； - 未关闭任何OPEN/XFI/缺陷； -
未重新设计或实施A4-05。

## 11. 结论与交付状态

  项目                  状态
  --------------------- --------------------------------------------
  V0.2任务              `COMPLETED_WITH_LIMITATIONS`
  orderCap来源核验      `COMPLETED / SOURCE_MAPPING_CONFLICT_OPEN`
  D18→D21 Fixture规格   `PROPOSAL_READY / NOT_IMPLEMENTED`
  订单级SKU资源引用     `PROPOSAL / IMPLEMENTATION_BLOCKED`
  履约资金资源引用      `PROPOSAL / IMPLEMENTATION_BLOCKED`
  重复运行/重置/审计    `PROPOSAL / IMPLEMENTATION_BLOCKED`
  测试用例矩阵          `12_CASES_DESIGNED / ALL_PROGRAM_NOT_RUN`
  取消/FIFO真实测试     `BLOCKED`
  XFI-03回滚后FIFO      `BLOCKED / NEEDS_DECISION`
  A4-05                 `OUT_OF_SCOPE / UNCHANGED`
  CV-07正式归档         待CV-07接收核验回执
  CV-04后续状态         `STANDBY`

**本轮完成的是可审查的Fixture技术准备，不是Fixture程序实现或测试通过。仅向CV-00汇报；交付副本送CV-07追加归档。完成后CV-04进入STANDBY。**