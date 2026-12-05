# CV-06｜A4补充决策独立审计证据索引 V1.0

## 1. 核心审批/任务来源

| 文件 | 性质 | 用途 | 状态 |
|---|---|---|---|
| `TECH-ISSUE-001_CV00_A4补充任务书_CV06_V1.0.md` | CV-00任务授权 | 审计范围、输入、限制、交付要求 | 已完整读取 |
| `TECH-ISSUE-001_CV00_CV06独立规格审计启动通知_V1.0.md` | CV-00启动令 | 闸门、重点检查、版本时序 | 已完整读取 |
| `TECH-ISSUE-001_CV00_A4补充决策四专业集中整合报告_V1.0.md` | CV-00集中整合 | 本轮四专业交付及未决事项 | 已完整读取 |
| `TECH-ISSUE-001_CV00_A4追加审批记录_V1.1.md` | 用户A4审批凭证 | 四项补充决策 | APPROVED / NOT_LOCKED |
| `TECH-ISSUE-001_CV00_A4正式审批记录_V1.0.md` | 用户A4审批凭证 | A4-01至A4-06状态 | 已核对 |
| `TECH-ISSUE-001_CV00_A4-02用户未确认分支补充审批记录_V1.0.md` | 用户A4补充审批 | 无有效确认时CP03正常FIFO | APPROVED / NOT_LOCKED |

## 2. CV-02输入

- `CV02_TECH-ISSUE-001_A4追加决策专业回执_V1.0.md`
- `CV02_TECH-ISSUE-001_A4追加决策规则澄清增量_V0.1.md`
- `CV02_TECH-ISSUE-001_A4规则追踪矩阵_V1.3.xlsx`
- `CV02_TECH-ISSUE-001_A4追加决策OPEN与UNKNOWN清单_V0.1.md`
- `CV02_TECH-ISSUE-001_A4追加决策自检报告_V0.1.md`
- `CV02_TECH-ISSUE-001_CV02_A4_SUPPLEMENT_SHA256_V1.0.txt`
- `CV02_TECH-ISSUE-001_A4追加决策Library检索索引_V1.0.md`

独立核验：V1.2原17张工作表原有单元格在V1.3中未发现差异；V1.3追加5张工作表；SHA manifest 6/6 MATCH。

## 3. CV-03输入

- `CV03_A4专业回执_V1.0.md`
- `CV03_A4补充决策财务与经营模型核验报告_V1.0.md`
- `CV03_A4补充财务模型与新增测试矩阵_V1.0.xlsx`
- `CV03_A4新增离线测试结果_V1.0.csv`
- `CV03_A4_XFI03财务库存状态桥_V1.0.csv`
- `CV03_A4_CV07数据库增量_V1.0.xlsx`
- `CV03_A4离线复核运行日志_V1.0.txt`
- `CV03_A4_SHA256清单_V1.0.txt`
- `CV03_A4_Library检索索引_V1.0.md`
- `CV03_A4_可复现离线核验包_V1.0.zip`

独立核验：9/9 manifest payload SHA匹配ZIP内部字节；ZIP CRC PASS；离线脚本21/21断言重跑通过，退出码0。实际程序NOT_RUN。

## 4. CV-04输入

- `CV04_TECH-ISSUE-001_A4决策增量专业回执_V0.1.md`
- `CV04_TECH-ISSUE-001_A4四项决策技术映射增量_V0.1.md`
- `CV04_TECH-ISSUE-001_A4决策与WP03-WP05差异矩阵_V0.1.xlsx`
- `CV04_TECH-ISSUE-001_A4决策增量_SHA256_V0.1.md`
- `CV04_TECH-ISSUE-001_A4决策增量_Library索引_V0.1.md`
- `CV04_TECH-ISSUE-001_A4四项决策技术增量交付包_V0.1.zip`
- `CV04_TECH-ISSUE-001_P0依赖闭合WP01-WP08依赖矩阵_V1.0.xlsx`

独立核验：5/5 manifest payload SHA匹配；ZIP CRC PASS。CV07补正回执报告6/6源/副本MATCH；Library目录实际列出6项。

## 5. CV-05输入

- `CV05_TECH-ISSUE-001_A4专业回执_V1.2.md`
- `CV05_TECH-ISSUE-001_A4状态文案与布局候选_V1.4.md`
- `CV05_TECH-ISSUE-001_A4交互矩阵增量_V1.4.xlsx`
- `CV05_TECH-ISSUE-001_A4字段依赖与UX缺口清单_V1.2.md`
- `SHA256SUMS_V1.4.txt`
- `LIBRARY_INDEX_V1.4.md`

独立核验：4/4 manifest payload SHA匹配；18/18原矩阵行号及顺序保留，9行候选/证据列更新，无新增交互ID。

## 6. 历史审计/测试输入

- `TECH-ISSUE-001-CV06-A4_独立规格审计报告_V1.0.md`
- `TECH-ISSUE-001-CV06-A4_测试计划与未执行项_V1.0.md`
- `TECH-ISSUE-001-CV06_A4测试状态与未执行项_V1.0.md`
- `TECH-ISSUE-001-CV06-A4_规则-模型-技术-UX追踪矩阵_V1.0.xlsx`
- `CV03_TECH-ISSUE-001_A4财务与风险模型增量_V1.0.xlsx`
- `CV03_TECH-ISSUE-001_A4公式口径与边界测试报告_V1.0.md`
- `CV04_TECH-ISSUE-001_A4技术实现设计_V1.1.md`

用于区分A4-02 DECISION-01前后的历史规则，不覆盖历史文件。

## 7. CV-07归档输入

- `TECH-ISSUE-001_CV00_A4补充任务书_CV07_V1.0.md`
- `CV00_CV07_A4补充归档差异定点补正通知_V1.0.md`
- CV04归档补正回执、索引、SHA/字节清单及实际目录
- CV05归档目录及六项文件
- CV02/CV03 Library目录清单

当前判断：CV04定点补正完成；CV07统一最终归档仍PENDING，正式主数据库UNKNOWN。