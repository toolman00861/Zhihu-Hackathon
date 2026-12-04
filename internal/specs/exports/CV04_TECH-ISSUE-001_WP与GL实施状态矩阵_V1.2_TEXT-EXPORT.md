# CV04_TECH-ISSUE-001_WP与GL实施状态矩阵_V1.2.xlsx

> **TEXT EXPORT — not the original binary workbook.** Extracted sheet text for repository search and review. Original XLSX remains preserved in its Library/source record. This export does not preserve workbook formatting, formulas, cell types, charts, or embedded objects.

> Source reference: turn388file6  
> Original file size: 43,611 bytes  
> Original SHA-256: `b1b4a906aa43ee085699a1962842f6ca0dd15765c63145c77d065c2858a4848b`

---

<PARSED TEXT FOR SHEET: 1 / 15 TABS
TAB NAME: 00_状态说明>

index,字段,状态/说明
0,任务,TECH-ISSUE-001-CV04
1,权限,A2；只读核查、技术准备；无开发/部署/采购/架构锁定权限
2,研发基线,DELIVERY-V1.0 + DELIVERY-FINAL
3,数据库基线,MASTER-CANDIDATE V0.4 (DRAFT)，只读参考；正式主库UNKNOWN
4,IMPLEMENTED,必须同时具备实际代码位置及可复核运行/测试证据
5,PARTIAL,已实现部分与未实现部分均需列出代码和证据
6,NOT_IMPLEMENTED,仅在已检查当前可核验仓库范围并确认未发现对应实现时使用；若证据不足或仓库不可读，使用UNKNOWN/BLOCKED。
7,UNKNOWN,现有证据不足以判断是否实现
8,BLOCKED,因仓库/环境/依赖未收到，无法开展实际核查
9,NOT_RUN,本轮没有执行真实产品程序测试
10,本轮总体结论,WP01–WP12：10项PARTIAL、2项NOT_IMPLEMENTED；全部STATIC_REVIEW_COMPLETE，程序验收NOT_RUN。DEV43：43项逐DEV实现状态均UNKNOWN，仅完成父WP静态核查，程序验收NOT_RUN。GL-CR01–GL-CR08：正式审批状态全部APPROVED；实现状态6项NOT_IMPLEMENTED、2项PARTIAL；静态核查STATIC_REVIEW_COMPLETE，程序验收NOT_RUN。仓库基线main@77676e21f957；本矩阵不表示Build/运行/程序测试PASS。
11,保护边界,不修改已批准规则、参数、原始资料、历史审批、V0.3/V0.4；不生成V0.5
12,V1.2勘误范围,仅修正本表总体状态说明及07_页面权限列映射；其余工作表、原WP/DEV/GL/CP/OP/任务编号和审批状态保留。
13,关联独立任务,TECH-ISSUE-001-CV04-B的G01–G04技术评估另行交付，不并入本工作簿原CV04-WP/GL实现状态。

<PARSED TEXT FOR SHEET: 2 / 15 TABS
TAB NAME: 01_WP01-12>

index,原WP,范围,优先级,原责任,原依赖,原DEV映射,原完成定义,原验收关联,实际核查点,实现状态,核查状态,实际代码路径/函数,Branch/Commit,关联测试ID,实际运行证据,差异结论,程序验收
0,WP01,配置、证据与版本,P0,CV-04 + CV-01/CV-07,—,DEV-B01/B04；DEV-S02；DEV-BASE01,TEST配置合法性、正式空值隔离、证据卡、版本绑定；无真实资格宣传,BIZ-41–45/48；SAVE-06/39,配置加载、版本绑定及证据投影；检查config与发布验证,PARTIAL,STATIC_REVIEW_COMPLETE,lib/test-params.ts; lib/sim.ts,main@77676e21f957,NOT_RUN,只读源码核查；未运行产品,TEST参数硬编码；未见轮次配置版本绑定。,NOT_RUN
1,WP02,时间、任务及统一权限,P0,CV-04 + CV-02,WP01,DEV-B10；DEV-E01/E08；DEV-S04,CP01/02/03、12模板、6状态、强制队列、快速推进/手动恢复、提前结束,SAVE-17–28/35；EVT-01–10,时钟/任务状态机、CP六位置及强制队列,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts; components/prepare-screen.tsx; components/workbench/workbench.tsx,main@77676e21f957,NOT_RUN,只读源码核查；未运行产品,PRE01-03直接完成；D02、OBS节点时点不符；D03/EVT-01不触发；无完整CP快照。,NOT_RUN
2,WP03,权威状态及提交存档,P0,CV-04,"WP01,WP02",DEV-S01/S02/S03/S04；DEV-AI04,轮次身份、原子提交、状态版本、幂等回执、未知核对；CP快照,SAVE-01–16/22–24,数据库事务、回执唯一约束、版本检查、恢复,PARTIAL,STATIC_REVIEW_COMPLETE,components/sim-provider.tsx; lib/sim.ts,main@77676e21f957,NOT_RUN,只读源码核查；未运行产品,React状态+sessionStorage；未见服务端权威数据库、原子事务、稳定操作ID及幂等回执。,NOT_RUN
3,WP04,采购与SKU库存成本,P0,CV-04 + CV-03,"WP01,WP03",DEV-B02/B03；DEV-S06,OP01/02、MOQ/阶梯、预览、在途/入库、移动平均及尾差,SAVE-09/29；QA-FIN02/04；QA-BIZ02/09,采购与库存服务、成本池及最大余数,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts; lib/test-params.ts; components/workbench/task-form.tsx,main@77676e21f957,NOT_RUN,只读源码核查；未运行产品,采购库存基础逻辑存在；到仓+1成本入账及移动平均精度/尾差规则有差异。,NOT_RUN
4,WP05,营销、需求及接单,P0,CV-04 + CV-03,"WP02,WP03,WP04",DEV-B05/B06/B07/B08；DEV-E02,OP03–07、每日实际支出、六组轮询、需求守恒、资源竞争,BIZ-46/47；QA-BIZ03–08；SAVE-32,营销/需求/六组轮询、拒绝主因,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts; lib/test-params.ts; components/workbench/task-form.tsx,main@77676e21f957,NOT_RUN,只读源码核查；未运行产品,营销需求存在；D03/EV-M01缺失；OP04预算下限、OP06渠道限制、SKU余数规则有差异。,NOT_RUN
5,WP06,订单履约及财务账本,P0,CV-04 + CV-03,"WP03,WP04,WP05",DEV-B04/B09/B11；DEV-S06,FIFO、取消测试、发货、交付、净应收、到账、资产核对,SAVE-29–33；QA-FIN03/06–10,订单状态、FIFO、财务分录和到账,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts; components/workbench/module-panel.tsx,main@77676e21f957,NOT_RUN,只读源码核查；未运行产品,订单/FIFO发货/回款基础逻辑存在；取消、日末快照和完整财务账务不完整。,NOT_RUN
6,WP07,主线事件及风险,P0,CV-04 + CV-02,"WP02,WP05,WP06",DEV-B10；DEV-E01/E02/E03/E04/E05/E06/E07/E08,D03脚本、EV-D01风险周期、组合提交、普通风险去重,EVT-01–40,事件规则、风险周期、组合操作,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,lib/sim.ts,main@77676e21f957,NOT_RUN,只读源码核查；未运行产品,D03/EVT-01明确写本轮不触发；无风险周期事件引擎。,NOT_RUN
7,WP08,四页及业务交互,P0,CV-05 + CV-04,"WP01,WP02,WP03",DEV-E04/E07；DEV-S01/S05；DEV-BASE05,准备、工作台、统一表单/任务、来源、历史、结果页、异常提示,SAVE-03/04/34–39；EVT-33,四页路由、18交互、状态投影,PARTIAL,STATIC_REVIEW_COMPLETE,app/*; components/workbench/*,main@77676e21f957,NOT_RUN,只读源码核查；未运行产品,四个路由及基础模块存在；PRE、事件、权限及完整结果交互不完整。,NOT_RUN
8,WP09,基准与比较复盘,P0,CV-04 + CV-03,"WP01,WP02,WP06,WP07",DEV-BASE01/02/03/04/05/06；DEV-S07,独立同引擎回放、18指标、PRE/POST、失败隔离、趋势,BASE-01–36,同引擎独立回放、18指标、早停对齐,PARTIAL,STATIC_REVIEW_COMPLETE,components/review-screen.tsx; lib/sim.ts,main@77676e21f957,NOT_RUN,只读源码核查；未运行产品,有8项摘要；无18指标、BASE回放、基准差值及趋势。,NOT_RUN
9,WP10,真实AI经营助手,P0,CV-04 + CV-05,"WP01,WP03,WP07,WP08,WP09",DEV-AI01/02/03/04/05/06/07；DEV-S07,真实模型、可见快照、OP草案/确认、复盘、手动降级,AI-01–40,AI adapter、真实模型、可见投影、草案确认,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,components/workbench/task-form.tsx; package.json,main@77676e21f957,NOT_RUN,只读源码核查；未运行产品,DraftBox明确未接入模型；未见真实AI服务适配层。,NOT_RUN
10,WP11,安全、恢复及轮次隔离,P0,CV-04 + CV-06,"WP03,WP07,WP09,WP10",DEV-S01/S02/S03/S04/S05/S06/S07；DEV-AI07,断网、刷新、并发、隐藏信息、旧草案、损坏/版本异常,SAVE-01–44；AI-07/10/30–40,身份隔离、幂等、断网/并发/损坏、日志,PARTIAL,STATIC_REVIEW_COMPLETE,components/sim-provider.tsx; lib/sim.ts,main@77676e21f957,NOT_RUN,只读源码核查；未运行产品,仅当前tab sessionStorage恢复；无身份、跨轮次历史、服务端隔离及未知提交恢复。,NOT_RUN
11,WP12,全局回归与发布交付,P0,CV-06 + CV-00/CV-07,WP01–11,DEV-B12；DEV-BASE07；DEV-AI08；DEV-S08,五条路线及极端条件、用户体验、独立验收、正式配置及审批闸门,全部可恢复及获批补测,固定build、全量验收映射、缺陷与发布闸门,PARTIAL,STATIC_REVIEW_COMPLETE,package.json; Dockerfile; scripts/smoke-sim.ts,main@77676e21f957,NOT_RUN,只读源码核查；未运行产品,有build/lint脚本、Dockerfile及孤立smoke脚本；无test脚本/CI；本轮未运行Build。,NOT_RUN

<PARSED TEXT FOR SHEET: 3 / 15 TABS
TAB NAME: 02_DEV43>

index,原DEV,原WP,原处理原则,范围审批,实现状态,核查状态,代码位置/Commit,实际测试证据,结论,父WP静态状态,逐DEV判断限制
0,DEV-B01,WP01,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP01:PARTIAL,逐DEV状态保留UNKNOWN
1,DEV-B02,WP04,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP04:PARTIAL,逐DEV状态保留UNKNOWN
2,DEV-B03,WP04,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP04:PARTIAL,逐DEV状态保留UNKNOWN
3,DEV-B04,"WP01,WP06",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP01:PARTIAL; WP06:PARTIAL,逐DEV状态保留UNKNOWN
4,DEV-B05,WP05,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP05:PARTIAL,逐DEV状态保留UNKNOWN
5,DEV-B06,WP05,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP05:PARTIAL,逐DEV状态保留UNKNOWN
6,DEV-B07,WP05,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP05:PARTIAL,逐DEV状态保留UNKNOWN
7,DEV-B08,WP05,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP05:PARTIAL,逐DEV状态保留UNKNOWN
8,DEV-B09,WP06,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP06:PARTIAL,逐DEV状态保留UNKNOWN
9,DEV-B10,"WP02,WP07",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP02:PARTIAL; WP07:NOT_IMPLEMENTED,逐DEV状态保留UNKNOWN
10,DEV-B11,WP06,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP06:PARTIAL,逐DEV状态保留UNKNOWN
11,DEV-B12,WP12,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP12:PARTIAL,逐DEV状态保留UNKNOWN
12,DEV-E01,"WP02,WP07",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP02:PARTIAL; WP07:NOT_IMPLEMENTED,逐DEV状态保留UNKNOWN
13,DEV-E02,"WP05,WP07",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP05:PARTIAL; WP07:NOT_IMPLEMENTED,逐DEV状态保留UNKNOWN
14,DEV-E03,WP07,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP07:NOT_IMPLEMENTED,逐DEV状态保留UNKNOWN
15,DEV-E04,"WP07,WP08",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP07:NOT_IMPLEMENTED; WP08:PARTIAL,逐DEV状态保留UNKNOWN
16,DEV-E05,WP07,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP07:NOT_IMPLEMENTED,逐DEV状态保留UNKNOWN
17,DEV-E06,WP07,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP07:NOT_IMPLEMENTED,逐DEV状态保留UNKNOWN
18,DEV-E07,"WP07,WP08",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP07:NOT_IMPLEMENTED; WP08:PARTIAL,逐DEV状态保留UNKNOWN
19,DEV-E08,"WP02,WP07",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP02:PARTIAL; WP07:NOT_IMPLEMENTED,逐DEV状态保留UNKNOWN
20,DEV-BASE01,"WP01,WP09",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP01:PARTIAL; WP09:PARTIAL,逐DEV状态保留UNKNOWN
21,DEV-BASE02,WP09,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP09:PARTIAL,逐DEV状态保留UNKNOWN
22,DEV-BASE03,WP09,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP09:PARTIAL,逐DEV状态保留UNKNOWN
23,DEV-BASE04,WP09,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP09:PARTIAL,逐DEV状态保留UNKNOWN
24,DEV-BASE05,"WP08,WP09",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP08:PARTIAL; WP09:PARTIAL,逐DEV状态保留UNKNOWN
25,DEV-BASE06,WP09,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP09:PARTIAL,逐DEV状态保留UNKNOWN
26,DEV-BASE07,WP12,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP12:PARTIAL,逐DEV状态保留UNKNOWN
27,DEV-AI01,WP10,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP10:NOT_IMPLEMENTED,逐DEV状态保留UNKNOWN
28,DEV-AI02,WP10,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP10:NOT_IMPLEMENTED,逐DEV状态保留UNKNOWN
29,DEV-AI03,WP10,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP10:NOT_IMPLEMENTED,逐DEV状态保留UNKNOWN
30,DEV-AI04,"WP03,WP10",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP03:PARTIAL; WP10:NOT_IMPLEMENTED,逐DEV状态保留UNKNOWN
31,DEV-AI05,WP10,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP10:NOT_IMPLEMENTED,逐DEV状态保留UNKNOWN
32,DEV-AI06,WP10,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP10:NOT_IMPLEMENTED,逐DEV状态保留UNKNOWN
33,DEV-AI07,"WP10,WP11",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP10:NOT_IMPLEMENTED; WP11:PARTIAL,逐DEV状态保留UNKNOWN
34,DEV-AI08,WP12,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP12:PARTIAL,逐DEV状态保留UNKNOWN
35,DEV-S01,"WP03,WP08,WP11",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP03:PARTIAL; WP08:PARTIAL; WP11:PARTIAL,逐DEV状态保留UNKNOWN
36,DEV-S02,"WP01,WP03,WP11",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP01:PARTIAL; WP03:PARTIAL; WP11:PARTIAL,逐DEV状态保留UNKNOWN
37,DEV-S03,"WP03,WP11",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP03:PARTIAL; WP11:PARTIAL,逐DEV状态保留UNKNOWN
38,DEV-S04,"WP02,WP03,WP11",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP02:PARTIAL; WP03:PARTIAL; WP11:PARTIAL,逐DEV状态保留UNKNOWN
39,DEV-S05,"WP08,WP11",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP08:PARTIAL; WP11:PARTIAL,逐DEV状态保留UNKNOWN
40,DEV-S06,"WP04,WP06,WP11",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP04:PARTIAL; WP06:PARTIAL; WP11:PARTIAL,逐DEV状态保留UNKNOWN
41,DEV-S07,"WP09,WP10,WP11",保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP09:PARTIAL; WP10:NOT_IMPLEMENTED; WP11:PARTIAL,逐DEV状态保留UNKNOWN
42,DEV-S08,WP12,保留原P0；合并实施，不取消,APPROVED,UNKNOWN,STATIC_REVIEWED_PARENT_ONLY,main@77676e21f957; 父WP静态证据,NOT_RUN,缺少DEV逐项验收原文；不以父WP判断冒充逐DEV验收,WP12:PARTIAL,逐DEV状态保留UNKNOWN

<PARSED TEXT FOR SHEET: 4 / 15 TABS
TAB NAME: 03_GL-CR01-08>

index,原编号,关联WP（技术映射）,已批准主方案,复测关联,重点场景,主方案审批,实现状态,核查状态,代码位置/Commit,实际测试证据,程序验收
0,GL-CR01,WP02/07/09/11,每风险周期一次，归零后新实例，D30不触发,EVT-23–30; SAVE-28; BASE-17–19,同周期重复、归零再触发、D30,APPROVED,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,lib/sim.ts @ main 77676e21f957；D03/EVT-01不触发；未见风险周期实例及D30边界。,NOT_RUN,NOT_RUN
1,GL-CR02,WP05/06/08,资格与可售库存分开，未到仓归缺货,QA-BIZ01/04; BASE-28; SAVE-32,无资格优先、未到仓、限单、资金,APPROVED,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts @ main 77676e21f957；只按可售库存判断；未见独立销售资格及拒绝优先级。,NOT_RUN,NOT_RUN
2,GL-CR03,WP05/07/08/10,CP02同快照、CP03实际缺货；零履约费及旧营销异常边界,EVT-32; AI-35; QA-BIZ04; QA-EDGE01/02,同快照/已承接/零费/预算耗尽,APPROVED,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,lib/sim.ts; components/workbench/module-panel.tsx @ main 77676e21f957；只有静态风险提示；无CP02/CP03同快照与实际缺货风险逻辑。,NOT_RUN,NOT_RUN
3,GL-CR04,WP05/07/09/11,独立持续限单与临时暂停分开；清零恢复min三项，推广仍暂停,BASE-16–20; QA-BASE01,25/10/30→10；独立0→0；积压>0不恢复,APPROVED,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,lib/sim.ts @ main 77676e21f957；无持续策略限单与临时积压暂停的独立状态及恢复规则。,NOT_RUN,NOT_RUN
4,GL-CR05,WP03/08/09,无完整日末N/A；原快照与最终点分离,BASE-23–30; SAVE-23/24/35; QA-BASE02,D00/CP01/CP02；同日PRE/POST,APPROVED,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,lib/sim.ts; components/review-screen.tsx @ main 77676e21f957；无原始日末快照与最终状态分离。,NOT_RUN,NOT_RUN
5,GL-CR06,WP04/09,新配置首购退路按成本分、数量、权重距离、稳定SKU排序；无合法方案报配置错误,BASE-10/11; QA-BASE03,同价同量排序；无合法方案；TEST不改,APPROVED,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,components/review-screen.tsx @ main 77676e21f957；Review明确基准回放暂不做；无BASE独立回放。,NOT_RUN,NOT_RUN
6,GL-CR07,WP01/02/03/08/11,PREPARING绑定，开始校验可运行；撤回不静默升级,SAVE-01/05/06/39; QA-TM01,D00变更配置、撤回、重开及PRE重确认,APPROVED,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,lib/sim.ts; components/sim-provider.tsx @ main 77676e21f957；无PREPARING配置版本绑定；state.version=3是schema版本。,NOT_RUN,NOT_RUN
7,GL-CR08,WP05/07/08/10,初次付费下限100仅TEST，后续允许已发生+承诺至上限；主TEST承诺0,AI-20/22/24; EVT-14; QA-BIZ03,首次99.99拒绝，后续0合法条件；已付不退,APPROVED,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts @ main 77676e21f957；OP04后续预算仍强制≥100，未执行已批准最低可降至已发生支出+不可撤销承诺。,NOT_RUN,NOT_RUN

<PARSED TEXT FOR SHEET: 5 / 15 TABS
TAB NAME: 04_CP六位置>

index,CP,位置,业务顺序,恢复/禁止边界,比较/权威状态,原验收,实现状态,核查状态,代码路径/Commit,运行/测试证据
0,CP01,PRE,处理已到期入库→交付→实际到账，再检查必要任务,已提交步骤稳定ID；不重复入账,日初已完成，当前必要决策前,SAVE-17; SAVE-18; BASE-23,PARTIAL,STATIC_REVIEW_COMPLETE,runCP01 @ main 77676e21f957,到货/交付/回款基础逻辑存在；无稳定业务ID及独立快照。；程序验收NOT_RUN
1,CP01,POST,当前必要决策处理完成；用户主动继续后进入CP02,不自动推进；D01/D02实际提交,日初业务及已提交决策,QA-TM04; QA-TK07,PARTIAL,STATIC_REVIEW_COMPLETE,confirmPurchase/confirmMarketing @ main 77676e21f957,未见明确CP01 POST状态及D02批准时点。；程序验收NOT_RUN
2,CP02,PRE,推广实际支付→生成自然/营销/外部需求→检查D03,需求锁定、未接单，事件前；不重算,已支付及潜需，尚未处理,SAVE-19; SAVE-20; BASE-24,PARTIAL,STATIC_REVIEW_COMPLETE,runCP02 @ main 77676e21f957,推广支付和需求生成存在；EV-M01/D03缺失。；程序验收NOT_RUN
3,CP02,POST,当前事件应对已处理，仍未接单,D03限制持续到接单完成；不提前承接,保留实际已提交应对及待处理需求,SAVE-21; AI-24; EVT-21,PARTIAL,STATIC_REVIEW_COMPLETE,confirmMarketing @ main 77676e21f957,未见事件决策后、接单前独立状态。；程序验收NOT_RUN
4,CP03,PRE,六组接单→适用发货前取消→FIFO发货→保存原日末快照→检查重大风险,当日业务已完成，事件决策前,原始日末快照,SAVE-22; SAVE-23; EVT-24,PARTIAL,STATIC_REVIEW_COMPLETE,runCP03 @ main 77676e21f957,承接/FIFO发货存在；无取消/原日末快照/风险检查。；程序验收NOT_RUN
5,CP03,POST,当日日末任务处理后的最新有效状态,原快照不覆盖；调整影响后续；次日需用户推进,实际最新有效状态,SAVE-24; BASE-25; EVT-31,PARTIAL,STATIC_REVIEW_COMPLETE,advance/settle @ main 77676e21f957,无原日末快照与最终状态分离。；程序验收NOT_RUN

<PARSED TEXT FOR SHEET: 6 / 15 TABS
TAB NAME: 05_OP01-08>

index,OP,操作,合法时点,输入,校验,效果,D03/EVT-01约束,原验收,实现状态,核查状态,代码路径/Commit,运行/测试证据
0,OP01,首次采购,D01,三SKU非负整数；总量由引擎计算,正数、首购MOQ、可负担、有效阶段；原子提交,扣现金、在途资产；不立即可售；D01完成,D03禁止；EVT-01禁止,AI-13; AI-16; SAVE-09; QA-BIZ02,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts previewDraft/confirmDraft @ main 77676e21f957,PARTIAL；基础采购存在，成本+1及完整账务/回执有差异。 NOT_RUN
1,OP02,追加采购,D01完成后,三SKU非负整数,补货MOQ、整单阶梯、可用资金,现金减、在途增；普通补货不自动完成事件,D03允许；EVT-01不作为事件应对,EVT-11; EVT-13; AI-28; QA-FIN05,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts previewDraft/confirmDraft @ main 77676e21f957,PARTIAL；补货存在，事件约束及统一回执不完整。 NOT_RUN
2,OP03,首次营销,D02,M01/M02/M03；付费预算CNY及ALL或单SKU,M01不付费；二选一；TEST初次100–1200,建立计划；预算非扣款；D02完成,D03禁止；EVT-01禁止,AI-18; AI-19; AI-21; QA-BIZ03,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts previewDraft/confirmDraft @ main 77676e21f957,PARTIAL；营销存在，但D02开放时点错误。 NOT_RUN
3,OP04,调整预算/合法恢复,已有付费渠道合法时点,明确设置新总预算或RESUME,同渠道；已发生+不可撤销承诺≤预算≤上限；不再用初次100下限,未来预算/状态变更，已发生不退,D03仅减；EVT-01仅减；禁增/恢复,GL-CR08; AI-22; AI-24; QA-BIZ03,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts previewDraft/confirmDraft @ main 77676e21f957,PARTIAL；后续总预算仍强制≥100，未完整执行GL-CR08。 NOT_RUN
4,OP05,暂停推广,已有付费计划合法时点,确认暂停,只停止未来未执行；不退款,后续投入0；当日已生成不改,D03允许；EVT-01允许（按既有组合规则）,EVT-14; AI-23; AI-25,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts previewDraft/confirmDraft @ main 77676e21f957,PARTIAL；暂停付费推广存在，事件实例限制不完整。 NOT_RUN
5,OP06,调整推广SKU,已有付费计划合法时点,ALL或固定单SKU,只影响未来未执行推广；不得切换渠道,未来分配调整，不改既有需求,D03允许；EVT-01不作为事件应对,EVT-15; AI-22; QA-BIZ03,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts previewDraft/confirmDraft @ main 77676e21f957,PARTIAL；允许M01自然渠道进入调整，未限定M02/M03。 NOT_RUN
6,OP07,接单上限,普通合法时点,非负整数或不限,普通可调；事件只设置/降低；0合法,约束新增接单；已有订单照常；非运力,D03设/降；EVT-01设/降或0,EVT-16; EVT-17; EVT-31; QA-BIZ08,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts previewDraft/confirmDraft @ main 77676e21f957,PARTIAL；默认cap=30，仅0–30整数，未支持“不限”。 NOT_RUN
7,OP08,保持现状,当前强制事件,明确事件实例确认,独占，不得与其他OP组合,完成关联任务；不消除风险、不改参数,D03允许；EVT-01允许,EVT-18; AI-26; QA-TK08,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts previewDraft/confirmDraft @ main 77676e21f957,PARTIAL；未结算状态均可确认，未绑定当前强制事件实例。 NOT_RUN

<PARSED TEXT FOR SHEET: 7 / 15 TABS
TAB NAME: 06_任务12模板>

index,任务,门类型,页面,触发,完成条件,关联OP,原验收,实现状态,核查状态,代码路径/Commit,运行/测试证据
0,PRE01,START,P02,D00确认案例,规定确认,无,QA-TK01; QA-TM02,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,lib/sim.ts / components/prepare-screen.tsx @ main 77676e21f957,blankTasks()直接完成；无用户确认。；NOT_RUN
1,PRE02,START,P02,PRE01后确认商品/供应商,规定确认,无,QA-TK01,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,lib/sim.ts / components/prepare-screen.tsx @ main 77676e21f957,blankTasks()直接完成；无顺序确认。；NOT_RUN
2,PRE03,START,P02,PRE02后确认资金合规与模拟性质,规定确认；之后另行开始,无,QA-TK01; SAVE-02,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,lib/sim.ts / components/prepare-screen.tsx @ main 77676e21f957,blankTasks()直接完成；无资金/合规确认后开始。；NOT_RUN
3,D01,TIME,P03采购,D1初始化后、需求前,合法正数首购提交,OP01,AI-13; SAVE-09; QA-BIZ02,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts / components/prepare-screen.tsx @ main 77676e21f957,首购校验/提交存在。；NOT_RUN
4,SYS01,NONE,P03采购/物流,首购批次实际全部入库,系统自动完成，仅一次,无,QA-TK04; SAVE-17,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts / components/prepare-screen.tsx @ main 77676e21f957,到货后自动完成；首购整批语义仍需核对。；NOT_RUN
5,D02,TIME,P03营销,TEST D8 CP01；D01已完成；不依赖SYS01,合法营销选择确认,OP03,QA-TK03; AI-18; AI-19,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts / components/prepare-screen.tsx @ main 77676e21f957,首购后立即开放；未按D8 CP01触发。；NOT_RUN
6,OBS01,NONE,P03销售,TEST D13公开观察,明确确认；实际越过未确认则跳过,无,QA-TK05,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts / components/prepare-screen.tsx @ main 77676e21f957,首次accepted>0触发；不是D13节点。；NOT_RUN
7,OBS02,NONE,P03履约财务,TEST D23公开观察；独立于OBS01,明确确认；实际越过才跳过,无,QA-TK06,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts / components/prepare-screen.tsx @ main 77676e21f957,首次delivered>0触发；不是D23节点。；NOT_RUN
8,D03,TIME,P03事件,EV-M01 TEST D18 CP02；接单前,关联事件的合法原子提交或OP08,OP02/04(减)/05/06/07/08,EVT-03; EVT-19; EVT-20; AI-24; SAVE-21,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,lib/sim.ts / components/prepare-screen.tsx @ main 77676e21f957,任务定义明确写本轮不触发。；NOT_RUN
9,EVT-01,TIME,P03事件,EV-D01 D1–29 CP03积压>次日能力,合法关联应对/保持或获准条件解除；完成≠风险解除,OP04(减)/05/07(降或0)/08,EVT-24; EVT-26; EVT-30; SAVE-28,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,lib/sim.ts / components/prepare-screen.tsx @ main 77676e21f957,任务定义明确写本轮不触发。；NOT_RUN
10,SYS02,RESULT,P04,正常/提前终止,冻结实际状态；D00无账本,无,SAVE-34; SAVE-35; SAVE-36; BASE-32,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts / components/prepare-screen.tsx @ main 77676e21f957,结束时自动完成；无完整SYS02快照。；NOT_RUN
11,REV01,NONE,P04,经营结束,可确认/跳过；可未完成,无,SAVE-37,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts / components/prepare-screen.tsx @ main 77676e21f957,结算后可确认；基础功能存在。；NOT_RUN

<PARSED TEXT FOR SHEET: 8 / 15 TABS
TAB NAME: 07_页面权限>

index,页面,区域,显示,入口/操作,权限/业务约束,关联WP,实现状态,核查状态,实际路由/组件,实际API/状态字段,证据
0,P01,首页,案例、继续经营、历史,开始/继续/历史（非OP）,单访客一个未结束轮次；PREPARING绑定版本；旧轮次只读,WP08; WP02,PARTIAL,STATIC_REVIEW_COMPLETE,app/page.tsx; components/home-screen.tsx; components/sim-provider.tsx,"Client: SimProvider.state; sessionStorage key crossveil-round-v3. No visitor/session identity field, historical-round store, server API or DB schema located in main.",app/page.tsx + home-screen.tsx; sim-provider.tsx L11–55: local state and sessionStorage restore; settled state is removed on reload. Program test: NOT_RUN.
1,P02,准备,案例、商品、资金/合规、PRE01–03,顺序确认、开始、提前终止（非OP）,D00不初始化；正式开始一次；未批版本不运行,WP02; WP08,PARTIAL,STATIC_REVIEW_COMPLETE,app/prepare/page.tsx; components/prepare-screen.tsx; components/sim-provider.tsx,SimState.tasks.PRE01/PRE02/PRE03; SimState.version=3 (code schema version only). No configVersion/PREPARING binding located.,prepare-screen.tsx L1–104; sim.ts L140–181: PRE01–03 definitions and blankTasks() initialized as 已完成. Program test: NOT_RUN.
2,P03,工作台·总览,日期、CP、状态、风险、资产等,推进/任务/结束/AI（非OP）,强制门暂停时间；其他合法业务可用；未知阻断写入,WP02; WP08,PARTIAL,STATIC_REVIEW_COMPLETE,app/play/page.tsx; components/workbench/workbench.tsx; components/workbench/module-panel.tsx (Overview),SimState.day/settled/tasks/messages/orders/purchases/cashCny/fulfillReserveCny; no CP PRE/POST snapshot or structured risk/event instance.,workbench.tsx L69–72/L119–122: advanceBlocker and single-day advance action; module-panel.tsx L60–88: static risk thresholds. Program test: NOT_RUN.
3,P03,工作台·商品,固定商品、三个SKU、售价、来源,查看,不可增删、改价；来源性质明示,WP08,PARTIAL,STATIC_REVIEW_COMPLETE,components/workbench/module-panel.tsx (Product); lib/test-params.ts,TEST_PARAMS; SKU_IDS; CHANNELS; SimState.focus. No persisted source-evidence card model located.,"module-panel.tsx Product; test-params.ts; fixed SKU/product presentation exists, source evidence structure not located. Program test: NOT_RUN."
4,P03,工作台·采购,阶梯、数量、金额、ETA,OP01/02,统一预览确认，合规且足额，原子提交,WP08; WP04,PARTIAL,STATIC_REVIEW_COMPLETE,components/workbench/task-form.tsx (PurchaseBox/DraftBox); lib/sim.ts (previewPurchase/confirmPurchase),Purchase[]: id/day/qty/spendCny/unitCost/arriveDay/status; SimState.inbound/cashCny. No durable operation receipt/idempotency record located.,task-form.tsx L70–125; sim.ts L366–393: purchase preview and confirmation; no operation receipt. Program test: NOT_RUN.
5,P03,工作台·库存,仓内、预留、可售、在途、成本,查看/合法OP02入口,逐SKU守恒，不手改,WP08; WP04,PARTIAL,STATIC_REVIEW_COMPLETE,components/workbench/module-panel.tsx (Inventory); lib/sim.ts (sellable/pendingQty),SimState.onHand/reserved/inbound/avgCost by SKU; no independent inventory snapshot history located.,module-panel.tsx Inventory; sim.ts SimState L76–120: onHand/reserved/inbound/avgCost. Program test: NOT_RUN.
6,P03,工作台·营销销售,渠道、预算、实付、重点、需求,OP03/04/05/06,同已选渠道，首次下限与后续不同，禁止重算已发生,WP08; WP05,PARTIAL,STATIC_REVIEW_COMPLETE,components/workbench/task-form.tsx (MarketingBox/DraftBox); lib/sim.ts (previewMarketing/confirmMarketing/runCP02/previewDraft),SimState.channel/budgetTotal/budgetLeft/marketingSpendCny/paused/focus/demand/cp02Day; demand is cleared at CP03; no typed daily spend ledger located.,sim.ts L418–435/L438–545/L610–635: marketing and OP logic; cumulative spend and ephemeral demand only. Program test: NOT_RUN.
7,P03,工作台·订单,FIFO、来源、状态、金额、到期日,查看/合法OP07及事件入口,不能手工造订单或强制完成；有限取消独立测试,WP08; WP06,PARTIAL,STATIC_REVIEW_COMPLETE,components/workbench/module-panel.tsx (Orders); lib/sim.ts (Order/OrderStatus/runCP03),Order: id/n/day/sku/source/grossCny/status/shipDay/deliverDay/payoutDay/cogsCny/receivableCny. OrderStatus has no cancellation state/fields.,"sim.ts L17–40/L650–701: four OrderStatus values; CP03 accepts, reserves, FIFO-ships; no cancellation branch. Program test: NOT_RUN."
8,P03,工作台·物流,采购在途、待发货、运输中、交付、ETA,查看（无独立OP）,自动运输、入库、FIFO、交付；固定能力；OP07控制新订单而非运力,WP08; WP06,PARTIAL,STATIC_REVIEW_COMPLETE,components/workbench/module-panel.tsx (Logistics); lib/sim.ts (Purchase/Order/runCP01/runCP03),Purchase.arriveDay/status; Order.shipDay/deliverDay/payoutDay/status; no carrier/tracking/route entity located.,"sim.ts L17–40/L555–609/L650–701: arrival, delivery, payout and shipping dates; no carrier entity. Program test: NOT_RUN."
9,P03,工作台·财务,现金、预留、保证金、利润、待结算,查看,GMV≠收入≠到账，未知不补零,WP08; WP06,PARTIAL,STATIC_REVIEW_COMPLETE,components/workbench/module-panel.tsx (Finance); lib/sim.ts (cash/receivable/recognized/profit helpers),cashCny/fulfillReserveCny/marketingSpendCny/revenueCny/platformFeeCny/commissionCny/cogsCny/fulfillmentCny/collectedCny/receivableCny; no separate ledger entries for prep fee/deposit in SimState.,module-panel.tsx L245–263; sim.ts L76–120: financial summary fields; separate journal entries not found. Program test: NOT_RUN.
10,P03,工作台·任务消息,当前强制门、观察、风险、AI、草案、回执,进入/查看/确认/关闭/AI,查看关闭不完成；统一OP；风险不新增门,WP02; WP07; WP10,PARTIAL,STATIC_REVIEW_COMPLETE,components/workbench/task-form.tsx (TaskForm/DraftBox); lib/sim.ts (TaskId/TaskStatus/TASK_DEFS),"SimState.tasks: Record<TaskId,TaskStatus>; messages[]; decisions[]; no durable operation receipt or event-instance ID located.",task-form.tsx L20–60/L159–288; sim.ts L59–120/L140–181: task list and draft UI; DraftBox says model not connected. Program test: NOT_RUN.
11,P03,工作台·事件历史,已公开触发快照、应对、风险周期,D03/EVT-01合法OP组合,关联事件；同周期一次；组合原子；历史只读,WP07; WP08,PARTIAL,STATIC_REVIEW_COMPLETE,components/workbench/module-panel.tsx (History); lib/sim.ts (messages/decisions),"SimState.messages[] and decisions[]; no typed event instance, risk-cycle ID or CP snapshot collection located.","module-panel.tsx History; sim.ts L43–58/L232–244: generic decisions/messages, not event instance history. Program test: NOT_RUN."
12,P04,结果复盘,冻结结果、18指标、趋势、决策,基准/重试/AI/REV01/历史/新轮次（非OP）,无完整日末N/A；不造评分,WP08; WP09; WP10,PARTIAL,STATIC_REVIEW_COMPLETE,app/review/page.tsx; components/review-screen.tsx; lib/sim.ts (report),report(): cashCny/salesThb/recognizedCny/profitCny/fulfillRate/inventoryUnits/pendingSettlementCny/scheme/event; no 18-metric history or BASE snapshot located.,review-screen.tsx L45–100; sim.ts L740–773: 8 report fields; no baseline replay/history model. Program test: NOT_RUN.

<PARSED TEXT FOR SHEET: 9 / 15 TABS
TAB NAME: 08_18交互对照>

index,原场景（CV-05）,关联WP,预期状态/行为,实际路由/组件,实际API/状态字段,实现状态,核查状态,实际证据
0,P01 / SAVE-03,WP03/08/11,活动轮次恢复/历史只读；不得覆盖,NOT_RECEIVED,NOT_RECEIVED,PARTIAL,STATIC_REVIEW_COMPLETE,sessionStorage恢复当前未结束轮次；无历史只读/visitor ID。；NOT_RUN
1,P02 / PRE01–03 / GL-CR07,WP01/02/03/08,版本固定、顺序确认、一次初始化、D00无入账,NOT_RECEIVED,NOT_RECEIVED,PARTIAL,STATIC_REVIEW_COMPLETE,四页存在；PRE自动完成，配置版本绑定缺失。；NOT_RUN
2,P03 / CP01 PRE/POST,WP02/03/08,到期入库交付到账不重复；强制门只锁推进,NOT_RECEIVED,NOT_RECEIVED,PARTIAL,STATIC_REVIEW_COMPLETE,runCP01存在；无CP01 PRE/POST快照及稳定ID。；NOT_RUN
3,P03 / CP02 PRE/POST,WP02/03/05/07/08,已付与潜需锁定、未接单，D03限制持续,NOT_RECEIVED,NOT_RECEIVED,PARTIAL,STATIC_REVIEW_COMPLETE,runCP02存在；EV-M01/D03缺失，CP02 POST不独立。；NOT_RUN
4,P03 / CP03 PRE/POST,WP02/03/06/07/08,原日末快照不覆盖、D30不新触发,NOT_RECEIVED,NOT_RECEIVED,PARTIAL,STATIC_REVIEW_COMPLETE,runCP03存在；无原日末快照、风险事件与最终点分离。；NOT_RUN
5,P03 / D01 OP01,WP04/08,正数MOQ资金、成本ETA、原子回执,NOT_RECEIVED,NOT_RECEIVED,PARTIAL,STATIC_REVIEW_COMPLETE,首购MOQ及现金校验存在；成本/回执不完整。；NOT_RUN
6,P03 / OP02,WP04/07/08,补货统一表单，不默认完成事件,NOT_RECEIVED,NOT_RECEIVED,PARTIAL,STATIC_REVIEW_COMPLETE,补货入口存在；事件限制不完整。；NOT_RUN
7,P03 / D02 OP03,WP05/08,自然/达人/广告合法选择、预算非现金扣款,NOT_RECEIVED,NOT_RECEIVED,PARTIAL,STATIC_REVIEW_COMPLETE,渠道/预算存在；D02时点错误。；NOT_RUN
8,P03 / OP04/05/06,WP05/07/08,已付不退、事件限制、未来影响,NOT_RECEIVED,NOT_RECEIVED,PARTIAL,STATIC_REVIEW_COMPLETE,OP04/05/06存在；OP04预算下限、OP06渠道条件不符。；NOT_RUN
9,P03 / OP07 / 物流,WP05/06/08,限单不等于运力，无OP09,NOT_RECEIVED,NOT_RECEIVED,PARTIAL,STATIC_REVIEW_COMPLETE,接单cap和物流视图存在；默认不限/运力边界需修正。；NOT_RUN
10,P03 / D03,WP07/08/10,事件合法组合、保持独占、原子提交,NOT_RECEIVED,NOT_RECEIVED,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,D03事件及原子组合处理不存在。；NOT_RUN
11,P03 / EVT-01 / OP08,WP07/08,单一强制门、完成不解除风险,NOT_RECEIVED,NOT_RECEIVED,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,EVT-01实例及风险未解除机制不存在。；NOT_RUN
12,P03 / 风险,WP07/08/10,CP口径、预测另标、普通风险不锁时间,NOT_RECEIVED,NOT_RECEIVED,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,只有静态风险提示，无批准的CP风险状态。；NOT_RUN
13,P01–04 / AI,WP10/11,真实模型、草案、正式确认、手动降级,NOT_RECEIVED,NOT_RECEIVED,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,DraftBox为手动选择器，明确未接入模型。；NOT_RUN
14,P03 / SAVE,WP03/08/11,持久回执、未知阻断、禁止盲重试,NOT_RECEIVED,NOT_RECEIVED,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,无操作ID/服务端回执/幂等/未知状态核查。；NOT_RUN
15,P01/P03 / 恢复,WP03/08/11,权威状态、手动继续、异常不填零,NOT_RECEIVED,NOT_RECEIVED,PARTIAL,STATIC_REVIEW_COMPLETE,当前tab刷新可恢复；无访客身份/持久数据库/多轮历史。；NOT_RUN
16,P04 / SYS02 / REV01,WP08/09/10,冻结、基准重试、N/A、双确认,NOT_RECEIVED,NOT_RECEIVED,PARTIAL,STATIC_REVIEW_COMPLETE,有结算/REV01；基准/18指标/N/A快照不完整。；NOT_RUN
17,P01–04 / 来源及可访问性,WP08/10/11,可公开来源、零与N/A、键盘焦点候选,NOT_RECEIVED,NOT_RECEIVED,PARTIAL,STATIC_REVIEW_COMPLETE,TEST标签和部分SourceMark存在；完整证据卡未核实。；NOT_RUN

<PARSED TEXT FOR SHEET: 10 / 15 TABS
TAB NAME: 09_其他重点问题>

index,原编号,问题,核查范围,实现状态,核查状态,代码路径/Commit,程序验收,边界/说明
0,GL-DEF01,SKU最大余数分配历史缺陷,逐SKU共同成本/尾分配边界；需对照原脚本与实际产品成本池代码,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts allocate() @ main 77676e21f957,NOT_RUN,余数按日期轮换，不是余数降序/平手固定SKU ID。
1,GL-G02,实际程序、部署、数据库及身份体系证据,repo、固定Build、运行环境、DB schema、身份/隔离实现,PARTIAL,STATIC_REVIEW_COMPLETE,app/*; components/sim-provider.tsx @ main 77676e21f957,NOT_RUN,有前端应用；本仓库未发现API/DB schema/migrations/访客身份。
2,GL-G03,真实AI模型集成,模型适配层、调用凭证（脱敏）、超时/预算、结构化草案、人工确认、失败降级,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,components/workbench/task-form.tsx; package.json @ main 77676e21f957,NOT_RUN,UI明确未接入模型；无模型适配/API证据。
3,GL-G04,历史计算脚本与正式经营引擎差异,识别历史离线脚本与产品引擎边界；需要实际引擎才可对照,PARTIAL,STATIC_REVIEW_COMPLETE,lib/sim.ts; scripts/smoke-sim.ts @ main 77676e21f957,NOT_RUN,有客户端模拟引擎及局部smoke脚本；不等价于正式完整引擎。
4,GL-G07,核心AI能力与比较趋势完整性,核查真实AI功能、18指标趋势、失败隔离及手动降级,NOT_IMPLEMENTED,STATIC_REVIEW_COMPLETE,components/review-screen.tsx @ main 77676e21f957,NOT_RUN,基准回放明确暂不做；没有比较趋势及完整18指标。

<PARSED TEXT FOR SHEET: 11 / 15 TABS
TAB NAME: 10_仓库与分支证据>

index,项目,本轮实际结果,证据边界
0,仓库,toolman00861/Zhihu-Hackathon,GitHub只读连接器实际读取
1,认证账号,Calista-seven,连接器返回的当前认证身份
2,仓库权限,write；pull=true；push=true,本轮严格按A2只读，不使用写权限
3,访问状态,ACCESS_CONFIRMED,已读取metadata、root、branches、commits、tree及源码
4,默认分支,main,GitHub repo metadata
5,HEAD,77676e21f957fcc859154dfd754e534a42b7f7cf,2026-12-03T11:32:57Z；提交者toolman00861
6,HEAD tree,aa1dd41c46e323a46dc812155040250503fc0499,GitHub commit对象
7,仓库规模,59 entries：48 files + 11 dirs,递归tree
8,main,77676e21f957fcc859154dfd754e534a42b7f7cf,默认分支；protected=false
9,cursor/allow-dev-origin-fa8c,8ffd424626fe814ca8a50334d13bc7e5a195ca58,与main diverged；ahead 1 / behind 4；未作为主线
10,cursor/gap-review-doc-fa8c,ad1e10e79f377efff4b612febc423a345e60195e,与main diverged；ahead 2 / behind 3；未作为主线
11,远程写入,NONE,未修改文件、分支、commit、Issue、PR、workflow或设置

<PARSED TEXT FOR SHEET: 12 / 15 TABS
TAB NAME: 11_仓库源码SHA256>

index,仓库路径,SHA-256（GitHub返回内容）,Git blob SHA-1
0,package.json,99234949e4fd903d0faba7dfc2b5e8e4f16802669a6216357b8ba396d95e5682,d04200c51251793bcde027ffae65b41dd9633663
1,lib/sim.ts,ad9cf23af6e26069e7493120e851f1346f275767171ce45bf1641edea0cac38c,8717396984a9fe76cb92cfc060402f14fc22935c
2,lib/test-params.ts,dc6495bd17d62bd7c48f267e157fad12e857325ef4f4eb168b32c741d30098cf,9cbb0999c1a5fb518bb184984a4814565041e7be
3,components/sim-provider.tsx,fa44ac3eae48cc338fb3a18840eb1c048360c940ae0a211a1952b0ea76fc3e35,7a7d48a4c8bdf94a8b2afe932ee3377b91eacddd
4,components/prepare-screen.tsx,c05a70e55bfea454545c1b16327d7d65100863b218302b8aa025ce05ba0980a1,4c6c5b805179bf2031dca4c0a8be59d5625e0afa
5,components/workbench/task-form.tsx,9902a43f9dfc577740d09383d90d4201659bf429dbdb5cb3bfe0826393b65b3f,cc242db6be974adfd79bb0965cb2fd43f14d170b
6,components/workbench/workbench.tsx,76d73091dc1a2c4171377bf84f85531171aec429b02a0057ac1d39d14e512b4a,fb46e74a71e0216acd059e51f0cdb70cff4e90f0
7,components/review-screen.tsx,96737a2818d07a6ccef2fb4f28ab061f9e8291a041ef298f50099c5fae804930,31c5580ad17d17624ed1184a77fe9057f31139e5
8,scripts/smoke-sim.ts,bb0b51a74036cbef9185ffbd1b39a4c398f13cdffe5948b2ce1d85c1206f554b,20389f22b04faf65c4c3f9b2e92e8ebff29f2f45
9,Dockerfile,e7a8d3369d447ab918c4b0d9f4a8b24df26f6b9099707e2a8ed7c813d0aa58f4,c08ecf1f7eb962cb6d4050c1b00978b3d0374309
10,next.config.ts,aa7a59c7854f764c869c76043f2b49b774f1cf6b79d6862ac5b73314cdfaffb5,84b46a9af336b6419c2ef1fa60c6269158a6589
11,doc/CROSSVEIL_八项核心技术问题最终解决方案副本.md,a0a46e63ce03c30721e00663edb0d95bb38efe003ba4d1299b69a0459c2d2331,e992a14a0300bb8acc7b10fa70872b2e85d22e03
12,doc/CROSSVEIL_开工缺口与八项技术方案对照.md,08b703fd23e1c9dc48c48ad1908fe29247f165055f959ec041235f427dcc0925,2e0841fef12f11e4dcdde2ec8df1d88990207d1a

<PARSED TEXT FOR SHEET: 13 / 15 TABS
TAB NAME: 12_规范文件同步检查>

index,原编号/类别,应有原文件,存在性,实际发现
0,MIG-F0041,CROSSVEIL_MVP_经营计算说明_DELIVERY-V1.0.md,NOT_FOUND_EXACT,main未发现精确原件；仓库gap review也称原计算说明不在仓库。
1,MIG-F0042,CROSSVEIL_MVP_统一产品规范_DELIVERY-V1.0.md,NOT_FOUND_EXACT,main未发现精确原件。
2,MIG-F0063,CROSSVEIL_第一阶段开发与交互设计方案.docx,NOT_FOUND_EXACT,存在相似Markdown副本，不是原DOCX。
3,MIG-F0052,CROSSVEIL_八项核心技术问题最终解决方案.docx,NOT_FOUND_EXACT,存在同主题Markdown副本，不是原DOCX。
4,DELIVERY-FINAL,01_DELIVERY-FINAL_审批增量.md,NOT_FOUND_EXACT,main未发现；repo文档仍将GL-CR01–08标为待审批。
5,CV-02契约,CV-02_工程规则澄清与业务契约.md,NOT_FOUND_EXACT,当前对话有附件；main未发现。
6,Repo副本,doc/CROSSVEIL_八项核心技术问题最终解决方案副本.md,FOUND_COPY,副本仍写GL-CR01–08待审批，与正式审批基线冲突。
7,Repo gap review,doc/CROSSVEIL_开工缺口与八项技术方案对照.md,FOUND_COPY,副本仍写GL-CR01–08待审批/暂不实施，与正式审批基线冲突。

<PARSED TEXT FOR SHEET: 14 / 15 TABS
TAB NAME: 13_Build测试边界>

index,项目,核查对象,发现,执行状态/限制
0,Build,package.json build / Dockerfile npm run build,配置存在,NOT_RUN；无本地隔离源码副本/运行日志
1,Lint,package.json lint,eslint脚本存在,NOT_RUN
2,Test,scripts/smoke-sim.ts,脚本文件存在，但package.json无test脚本,NOT_RUN
3,CI,main递归tree,未发现.github/workflows,无CI通过证据
4,API,main递归tree,未发现app/api/后端路由,不能证明外部服务不存在
5,数据库,main tree/package.json,未发现schema/migrations/ORM依赖,不能证明外部数据库不存在
6,AI,task-form/package.json,DraftBox明确未接入模型,NOT_IMPLEMENTED
7,产品运行,本轮实际执行,无固定运行环境/Build,NOT_RUN
8,CV-06验收,本轮实际执行,未提供固定Build及验收环境,NOT_RUN

<PARSED TEXT FOR SHEET: 15 / 15 TABS
TAB NAME: 14_本轮状态与权限>

index,项目,状态,说明
0,原任务,TECH-ISSUE-001-CV04,续办原任务，不新建任务号
1,访问,ACCESS_CONFIRMED,实际读取GitHub仓库成功
2,静态核查,STATIC_REVIEW_COMPLETE,覆盖主要页面、状态管理、经营引擎、参数、操作及结果页
3,WP01–12,见01_WP01-12,父WP静态状态已更新，不等于程序验收
4,DEV43,UNKNOWN（逐DEV）,父WP状态附列；逐DEV未完成验证
5,GL-CR01–08,主方案APPROVED；实现见03_GL-CR01-08,审批状态不变；仅登记实现差异
6,Build/测试,BLOCKED / NOT_RUN,没有实际Build和程序测试日志
7,CV-06,NOT_RUN,静态代码阅读不等于独立验收
8,CV-04-B,未执行,按续办通知保持独立任务
9,正式规则参数,未修改,未改变批准/锁定状态
10,GitHub写入,NONE,未执行任何远程写操作
11,数据库,未更新,本文件仅为待提交增量；正式主库状态UNKNOWN
12,下一步,提交CV-00,由CV-00决定路由CV-02/CV-03及CV-07
