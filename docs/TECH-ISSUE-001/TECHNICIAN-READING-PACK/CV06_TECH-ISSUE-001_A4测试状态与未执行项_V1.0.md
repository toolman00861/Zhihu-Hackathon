# CV-06｜A4补充决策测试状态与未执行项 V1.0

- 子任务：`TECH-ISSUE-001-CV00-A4-SUPPLEMENT-EXECUTION-001-CV06`
- 状态：`AUDIT_COMPLETED_WITH_LIMITATIONS`
- 注意：规格PASS、离线PASS、文件SHA/CRC PASS均不等于产品程序PASS。

## 1. 本轮实际执行

| 测试/核验 | 状态 | 实际结果 | 限定 |
|---|---|---|---|
| 四项A4业务语义跨专业映射 | PASS | CV02/03/04/05语义总体一致 | 仅规格审查 |
| CV02矩阵V1.2→V1.3历史内容保护 | PASS | 17个原工作表原有单元格未发现差异；追加5个工作表 | 不代表规则已LOCK |
| CV03 A4离线复核脚本独立重跑 | PASS | 21/21离线断言；进程退出码0 | 仅离线模型 |
| CV03 XFI-03财务库存算术复核 | PASS | D21/D22现金、预留、库存数量及库存总成本复核一致 | TEST-V1离线夹具 |
| CV02 SHA payload核验 | PASS | 6/6 SHA及字节匹配 | 不等于CV07主库合并 |
| CV03 SHA payload核验 | PASS | 9/9；ZIP内部payload SHA匹配；ZIP CRC PASS | 报告/CSV通过ZIP内部字节核验 |
| CV04 SHA payload核验 | PASS | 5/5；ZIP CRC PASS | CV07补正回执另报告源/副本6/6 MATCH |
| CV05 SHA payload核验 | PASS | 4/4 | CV07目录另列6项 |
| CV05原18项交互矩阵保护 | PASS | 18/18原矩阵行号/顺序保留；9行候选/证据列更新；无新增交互ID | 仅文档矩阵 |
| CV07目录状态定点核验 | PASS（范围限定） | CV02/03/04/05目录存在状态已核；CV07统一最终归档仍PENDING | 不代表主数据库已合并 |

独立脚本运行时Python启动环境stderr出现Spreadsheet runtime warmup warning，但脚本自身返回码0且stdout报告21项PASS。该环境warning不改变脚本结果，不构成产品程序测试。

## 2. 离线测试结果

- CV03 A4新增断言：21 PASS / 0 FAIL / 0 BLOCKED（离线）。
- CV03原P0基线：29项历史记录，23 PASS / 6 BLOCKED / 0 FAIL；本轮未重跑。
- CV02新增业务验收条件：21项，全部NOT_RUN。
- CV04 Fixture V0.1：12项继承用例，真实程序均NOT_RUN。
- CV05交互矩阵：18项，真实UI/E2E均NOT_RUN。

## 3. 实际程序测试

| 测试类型 | 状态 | 原因/证据要求 |
|---|---|---|
| Build / Lint / Smoke | NOT_RUN | 本轮无代码实施授权及可执行构建证据 |
| API / DB | NOT_RUN / BLOCKED | 无权威服务端状态/事务和部署身份 |
| 取消/FIFO原子事务 | BLOCKED / NOT_RUN | WP03缺fixture、CAS/事务、资源引用、权威回执 |
| 并发/竞态 | BLOCKED / NOT_RUN | 撤回与CP03闸门串行化未实现 |
| operationId持久回执/UNKNOWN_OUTCOME | BLOCKED / NOT_RUN | 无权威回执服务 |
| D23快照持久化/hash/读回/恢复 | BLOCKED / NOT_RUN | WP05无持久快照store |
| D30最终快照/SYS02/REV01绑定 | BLOCKED / NOT_RUN | WP05最终化依赖未实现 |
| D24/D31日期推进 | NOT_RUN | 无真实运行环境 |
| UI / E2E | NOT_RUN | CV05仅文字/交互候选 |
| 云端部署版本核验 | UNKNOWN | 部署Commit未取得可核验证据 |

## 4. 仍需测试的关键场景

1. XFI-01：同日撤回后再次确认政策一旦明确，验证凭证生命周期及同日窗口。
2. XFI-01：accept_day、资格日、run/fixture/order/version/preview分别变化时旧凭证失效。
3. XFI-01：撤回先于CP03闸门、闸门先于撤回、并发同时发生；验证恰有一个权威结果。
4. XFI-01：无有效凭证时CP03正常FIFO，区分取消专属副作用与正常FIFO副作用。
5. XFI-03：完整回滚前置条件、前序FIFO、目标队首停止、后续不得越过、资源保留、次日无确认正常FIFO。
6. XFI-03：UNKNOWN_OUTCOME只查同一operationId，不盲目重试、不进入完整回滚B分支。
7. D23：保存/核验/读回任一失败均不OBS02、不动态风险、不D24；恢复同一快照且不重跑FIFO。
8. D30：失败不SYS02/完整REV01、不D31；恢复同一D30快照后REV01引用同一snapshot_id。
9. 旧A402-T03/G03-T06：追加预期拆分后，分别验证cancel_specific_effects=0与normal_FIFO_effects。
10. OPEN-22/24与FIN-FINAL来源缺口闭合后，复测fixture容量、KPI及财务映射。

**当前测试结论：规格一致性PASS（限定范围）；真实产品程序验收NOT_RUN；实施准备BLOCKED。**