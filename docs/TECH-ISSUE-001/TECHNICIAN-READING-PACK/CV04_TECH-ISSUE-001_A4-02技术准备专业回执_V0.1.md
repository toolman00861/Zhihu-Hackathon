# CV-04｜A4-02独立测试Fixture技术准备专业回执 V0.1

-   工作包：`TECH-ISSUE-001-A4-02-TECH-PREP-001-CV04`
-   唯一有效任务书：V0.2；补充通知：V0.1
-   日期：2026-12-05（UTC+8）；权限A2
-   汇报：CV-00 ONLY；同一副本交CV-07追加归档
-   状态：`COMPLETED_WITH_LIMITATIONS / CV00_REVIEW_PENDING`
-   后续：`STANDBY`

## 1. 接收与基线

已实际读取唯一任务书V0.2及补充通知V0.1。V0.1任务书不执行。

已继承核对CV04技术设计V1.2、实施拆分V1.1、ADD-01、P0技术核验V1.0及风险登记；CV02
V1.2规则矩阵、V1.1 OPEN/回执；CV03 V1.1模型/公式/字段缺口/回执；CV05
V1.3
UX/交互矩阵/回执；CV00跨专业整合与补充接收报告；CV07正式接收及ADD-01回执；A4正式审批和A4-02补充审批。原件未覆盖。

当前GitHub main：HEAD `c3f42572cfb9fb274553e7cce4cb94bfc97e4dc3`；Tree
`ac8158c1ae32bac185081b9cb1f9fd4db348fb80`。

## 2. 本轮完成

1.  完成TEST-V1 V0.5/V0.6.1 `09_TEST_V1`与当前源码`orderCap`来源对照。
2.  核对`createInitial()`、OP07、`runCP03()`和`SimProvider`；未发现已提交源码中独立环境变量/外部配置覆盖`P.orderCap`的代码路径。sessionStorage恢复未重新校验orderCap；部署环境变量/云端运行状态为UNKNOWN。
3.  形成D18承接订单在D21 CP03
    PRE的合成Fixture规格，不改TEST-V1、orderCap、shipPerDay、accept_day+3或FIFO。
4.  形成订单级SKU与履约资金资源引用的Fixture逻辑关系及守恒断言；明确当前只有聚合资源字段。
5.  形成Fixture重复运行、重置、隔离、审计追溯规格。
6.  形成12项取消/FIFO测试用例设计；全部程序测试保持NOT_RUN。
7.  更新CV04-OPEN-22证据及XFI-01至12/OPEN-23/24保留状态；未关闭或重编号任何事项。
8.  明确未来真实实施依赖和A4/CV-00授权边界。
9.  明确确认凭证与稳定operationId的逻辑绑定、订单版本/CAS前置依赖，以及清理责任人须由CV-00指定。

## 3. 核心结论

-   V0.5/V0.6.1 TEST-V1：`order_cap=UNLIMITED`；`ship_cap=30`。
-   当前main：`P.orderCap=30`；`P.shipPerDay=30`；OP07范围0--30。
-   `runCP03()`使用`state.orderCap`限制新承单，使用`P.shipPerDay`限制FIFO发货。
-   结论：`SOURCE_MAPPING_CONFLICT / OPEN`。本轮不擅自选择、修改参数或代码。
-   建议通过未来独立测试harness在D21 CP03
    PRE注入一笔D18待发货合成订单；`demand`为空，保留当前参数30/30。此举不代表标准经营路径自然产生跨日积压。
-   当前无fixture
    builder/loader、run_id/fixture_id、取消闸门、订单级资源引用、持久回执及取消/FIFO原子事务。真实Fixture创建与取消竞态测试为`BLOCKED`。
-   当前只有聚合`reserved[sku]`和`fulfillReserveCny`，无订单级资源引用。未来必须支持单笔订单与聚合量对账，且释放/消费只能发生一次。
-   "取消事务确定失败且整体回滚后FIFO是否继续"仍`BLOCKED / NEEDS_DECISION`；不推定自动续行或自动重试。

## 4. 交付文件

1.  `CV04_TECH-ISSUE-001_A4-02独立测试Fixture规格_V0.1.md`
2.  `CV04_TECH-ISSUE-001_A4-02测试用例矩阵_V0.1.xlsx`
3.  `CV04_TECH-ISSUE-001_A4-02Fixture实现依赖与OPEN增量_V0.1.xlsx`
4.  `CV04_TECH-ISSUE-001_A4-02技术准备专业回执_V0.1.md`
5.  `CV04_TECH-ISSUE-001_A4-02Fixture_Library索引_V0.1.md`
6.  `CV04_TECH-ISSUE-001_A4-02Fixture_SHA256_V0.1.md`
7.  `CV04_TECH-ISSUE-001_A4-02Fixture技术准备交付包_V0.1.zip`

## 5. 未执行与未修改

未创建/注入真实Fixture；未运行Build、Lint、Smoke、单元、集成、并发、API、DB、UI或E2E；未运行`smoke-sim.ts`。未修改代码、GitHub、参数、API、schema、数据库、部署、环境变量或sessionStorage。未修改TEST-V1、CONFIG_APPROVED、GL-CR01至08、A4审批或LOCK状态。未生成/合并MASTER-CANDIDATE
V0.6.2。未关闭任何OPEN/XFI/缺陷。未重新设计或实施A4-05。

## 6. 归档与交接

CV-04将本轮成果副本上传至Library的CV-04交付目录及CV-07追加归档接收目录，并按文件SHA核对上传副本。此动作只表示Library副本上传及可检索性核验，不等于CV-07正式登记、主库合并或CV-00验收。

CV-07仍需完成接收、SHA、索引、版本及追加归档回执；CV-04不代替CV-07更新主数据库。

## 7. 最终状态

-   Fixture规格：`PROPOSAL_READY / NOT_IMPLEMENTED`
-   测试矩阵：`12_CASES_DESIGNED / ALL_PROGRAM_NOT_RUN`
-   orderCap来源冲突：`OPEN`
-   CV04-OPEN-22：`OPEN`
-   CV04-OPEN-23/24：`OPEN / OUT_OF_SCOPE`
-   XFI-01至12：按依赖台账保留
-   真实实施：`NOT_AUTHORIZED / NOT_STARTED`
-   程序测试：`NOT_RUN`
-   CV-04：`STANDBY`

**仅向CV-00汇报。**