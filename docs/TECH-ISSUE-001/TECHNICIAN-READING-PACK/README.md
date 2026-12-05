# TECH-ISSUE-001｜技术员第一批并行开工资料包

> 本目录用于技术员第一批只读预研、依赖定位、实施拆分及测试准备。它是资料入口，不是新的正式规则，也不扩大实施授权。

## 1. 当前有效任务

首先阅读：

- [技术员第一批并行开工补充任务书 V1.0](TECH-ISSUE-001_CV00_技术员第一批并行开工补充任务书_V1.0.md)
- [CV-00 A4追加审批记录 V1.1](TECH-ISSUE-001_CV00_A4追加审批记录_V1.1.md)
- [用户批准增量记录 V1.0](CV00_TECH-ISSUE-001_用户批准增量记录_20261205_V1.0.md)

四项补充决策的业务方向已获用户批准，状态为 APPROVED / NOT_LOCKED；不代表字段、API、schema、事务结构或程序实现已批准。

## 2. 阅读顺序与用途

### A. 原始技术预研基线
- [开发技术人员只读预研与工时评估任务单 V1.0](CROSSVEIL_开发技术人员_只读预研与工时评估任务单_V1.0.md)：保留C-01至C-18历史差异及既有预研要求。
- [CV04 A4技术实现设计 V1.2](CV04_TECH-ISSUE-001_A4技术实现设计_V1.2.md)
- [CV04 A4实施任务拆分与依赖 V1.1](CV04_TECH-ISSUE-001_A4实施任务拆分与依赖_V1.1.md)
- [CV04 P0依赖闭合技术核验报告 V1.0](CV04_TECH-ISSUE-001_P0依赖闭合技术核验报告_V1.0.md)

### B. Fixture与取消/FIFO技术准备
- [CV-00 A4-02 Fixture技术准备任务书 V0.2](TECH-ISSUE-001_CV00_A4-02独立测试Fixture技术准备任务书_CV04_V0.2.md)
- [CV04独立测试Fixture规格 V0.1](CV04_TECH-ISSUE-001_A4-02独立测试Fixture规格_V0.1.md)
- [CV04四项决策技术映射增量 V0.1](CV04_TECH-ISSUE-001_A4四项决策技术映射增量_V0.1.md)
- [CV04 A4-02技术准备专业回执 V0.1](CV04_TECH-ISSUE-001_A4-02技术准备专业回执_V0.1.md)

### C. 独立审计与测试边界
- [CV06独立规格审计报告 V1.0](CV06_TECH-ISSUE-001_A4补充决策独立规格审计报告_V1.0.md)
- [CV06测试状态与未执行项 V1.0](CV06_TECH-ISSUE-001_A4测试状态与未执行项_V1.0.md)
- [CV06证据索引 V1.0](CV06_TECH-ISSUE-001_A4证据索引_V1.0.md)
- [CV06 Library索引 V1.0](CV06_TECH-ISSUE-001_A4Library检索索引_V1.0.md)

### D. 跨专业业务与UX输入
- [CV03财务与经营模型核验报告 V1.0](CV03_A4补充决策财务与经营模型核验报告_V1.0.md)
- [CV03新增离线测试结果 V1.0](CV03_A4新增离线测试结果_V1.0.csv)
- [CV05字段依赖与UX缺口清单 V1.2](CV05_TECH-ISSUE-001_A4字段依赖与UX缺口清单_V1.2.md)
- [CV02规则澄清增量 V0.1](CV02_TECH-ISSUE-001_A4追加决策规则澄清增量_V0.1.md)
- [CV02 OPEN与UNKNOWN清单 V0.1](CV02_TECH-ISSUE-001_A4追加决策OPEN与UNKNOWN清单_V0.1.md)
- [六专业统一工作包 V1.0](TECH-ISSUE-001_CV00_A4补充决策六专业统一工作包_V1.0.md)

## 3. 二进制工作簿与原始测试资产

本目录中的Markdown、CSV文件可直接在GitHub浏览。原始Excel工作簿及CV03可复现离线核验包未能以原始二进制形式直接写入本次GitHub提交，因此单独提供：

`TECH-ISSUE-001_TECHNICIAN_REFERENCE_WORKBOOKS_V1.0.zip`

请由项目负责人随本任务指令一并发送给技术员。ZIP内包含原始工作簿、Fixture 12项用例矩阵、Fixture实现依赖表、WP03-WP05差异矩阵、CV06审计矩阵/缺陷清单、CV05交互矩阵、CV03 21项离线断言工作簿及可复现离线核验包，并附SHA-256清单。文件按原始字节打包，未改写内容。

## 4. 版本与权限说明

- 本次文档提交前的GitHub `main` HEAD：`c3f42572cfb9fb274553e7cce4cb94bfc97e4dc3`；对应源码Tree：`ac8158c1ae32bac185081b9cb1f9fd4db348fb80`
- 本次仅新增24份项目文档后的 `main` HEAD：`351ce4930fc1dc6d14f8e92915f4e51c94d742aa`。本次提交只新增 `docs/TECH-ISSUE-001/TECHNICIAN-READING-PACK/` 下文件，没有修改产品源码、测试、API、schema或参数。
- 历史只读预研任务单中的 `77676e21...` 是较早基线，不是当前HEAD；本轮任务要求技术员重新刷新HEAD/Tree。
- 实际部署Commit/Build ID仍须独立核实；不得用GitHub HEAD代替部署版本。
- 当前授权仅为只读源码核验、实施拆分、测试准备和工时估算。
- 不得修改产品源码、测试文件、API、schema、数据库、参数、部署或环境变量；不得创建分支、提交、PR、合并或发布。
- 离线21项断言、静态核验、SHA/CRC核验均不等于产品程序测试PASS。
- P0仍未关闭；WP03/WP05仍受阻；WP06仅为实施审查准备，不等于实施授权。

## 5. 文件性质

本目录是本轮CV-00技术资料副本，保留各原件文件名和版本。原始正式来源仍以渡海项目档案为准；本次GitHub上传不替代CV-07正式归档或主数据库合并。
