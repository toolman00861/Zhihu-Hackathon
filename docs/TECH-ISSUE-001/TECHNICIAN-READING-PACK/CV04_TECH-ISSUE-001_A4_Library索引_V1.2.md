# CV-04｜TECH-ISSUE-001 A4跨专业技术对齐 Library索引 V1.2

- 本轮编号：`TECH-ISSUE-001-A4-CROSS-FUNCTIONAL-ALIGNMENT-ROUND-01-CV04`
- 继承任务：`TECH-ISSUE-001-CV04-A4-TECH-PLAN-001`
- 汇报对象：CV-00 ONLY
- 同一成果副本：CV-07
- 日期：2026-12-04
- 设计状态：`DESIGN_DRAFT_DELIVERED / IMPLEMENTATION_NOT_AUTHORIZED / NOT_LOCKED`

## 1. V1.2交付清单

| 精确文件名 | 内容 |
|---|---|
| `CV04_TECH-ISSUE-001_A4技术实现设计_V1.2.md` | A4-02 no-confirm FIFO、确认取消原子互斥；A4-05 D23/D30快照/CP边界 |
| `CV04_TECH-ISSUE-001_A4字段与代码映射矩阵_V1.2.xlsx` | 保留V1.1矩阵结构，更新G03/G05映射并增加V1.2修订追踪 |
| `CV04_TECH-ISSUE-001_A4实施任务拆分与依赖_V1.1.md` | 更新WP03/WP05；其他工作包范围沿用 |
| `CV04_TECH-ISSUE-001_A4跨专业一致性矩阵_V1.0.xlsx` | CV00/CV02/CV03/CV04/CV05/CV06语义、证据、冲突及OPEN追踪 |
| `CV04_TECH-ISSUE-001_A4专业回执_V1.1.md` | 标准专业交付回执 |
| `CV04_TECH-ISSUE-001_A4_SHA256_V1.2.txt` | 交付文件与本轮输入源SHA指纹；不自哈希 |
| 本索引 | 文件名、版本及CV04/CV07归档路径 |

## 2. 版本保护

- CV04 V1.0、V1.1原件全部保留。
- CV04实施任务拆分V1.0保留；本轮生成V1.1。
- CV05当前根目录V1.2按Library索引及SHA选取；不混用PREVIOUS目录历史V1.2草稿。
- CV06 V1.0审计报告与测试计划保留历史原件。
- V0.5 f75为活动候选基线；V0.6.1为DRAFT追加候选；均只读。

## 3. 技术状态摘要

- A4-02未确认分支：APPROVED方案A，不取消、不挂起、不等待，CP03正常FIFO。
- 取消事实记录/订单版本/原子事务/operationId持久回执：PROPOSED/OPEN/BLOCKED。
- A4-05 OBS02：正式D23日期触发；当前main首次交付触发，静态差异未修复。
- D23/D30 snapshot：PROPOSED/NOT_IMPLEMENTED；精确CP边界OPEN。
- GitHub/数据库/API/参数/正式规则：未修改。
- 程序测试：NOT_RUN。

## 4. 目标归档位置

CV04成果目录：
`/渡海/TECH-ISSUE-001/CV04-A4-TECH-PLAN-001/`

CV07同一成果归档副本：
`/渡海/TECH-ISSUE-001/A4-ERRATA-STAGING-ROUND-01/CV07-STAGING-RESULTS/`

## 5. 可复制精确检索名称

- `CV04_TECH-ISSUE-001_A4技术实现设计_V1.2.md`
- `CV04_TECH-ISSUE-001_A4字段与代码映射矩阵_V1.2.xlsx`
- `CV04_TECH-ISSUE-001_A4实施任务拆分与依赖_V1.1.md`
- `CV04_TECH-ISSUE-001_A4跨专业一致性矩阵_V1.0.xlsx`
- `CV04_TECH-ISSUE-001_A4专业回执_V1.1.md`
- `CV04_TECH-ISSUE-001_A4_SHA256_V1.2.txt`
- `CV04_TECH-ISSUE-001_A4_Library索引_V1.2.md`

## 6. Library上传核验

<badge>本地/Library核验完成</badge>

- CV04目录：7/7文件可见、7/7精确标题可检索。
- CV07目录：7/7同名成果副本可见、7/7精确标题可检索。
- 六份内容交付的SHA-256与本地交付及清单一致；SHA清单自身不自哈希，两个Library副本与本地字节一致。
- CV07路径：`/渡海/TECH-ISSUE-001/A4-ERRATA-STAGING-ROUND-01/CV07-STAGING-RESULTS/`
- 上传不代表CV-00验收、CV-07主数据库合并或代码实施。