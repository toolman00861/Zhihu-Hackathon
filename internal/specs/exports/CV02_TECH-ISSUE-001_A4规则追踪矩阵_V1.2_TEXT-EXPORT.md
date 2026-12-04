# CV02_TECH-ISSUE-001_A4规则追踪矩阵_V1.2.xlsx

> **TEXT EXPORT — not the original binary file.** Extracted from the source file for repository search and review. Original file remains preserved in its Library/source record. This export preserves extracted page/sheet text but not Word/Excel layout, formulas, styles, embedded objects, or workbook features.

> Source reference: turn387file3  
> Original file size: 51548 bytes  
> Original SHA-256: `f83dbc3174a72828458e83b55b2dfba93aea217e6776e4766d97864859400f25`

---

<PARSED TEXT FOR SHEET: 1 / 17 TABS
TAB NAME: 00_README>

index,字段,内容
0,任务编号,TECH-ISSUE-001-CV02-A4-CLARIFY-001
1,执行日期,2026-12-04
2,发布/接收,CV-00 / CV-02
3,汇报/归档,CV-00 / CV-07
4,权限,A2：解释及维护已批准规范；不自行LOCK
5,研发基线,DELIVERY-V1.0 + DELIVERY-FINAL
6,商业证据基线,ARCHIVE-V1.0
7,数据库候选基线,MASTER-CANDIDATE V0.5 / f75 SHA / DRAFT
8,正式主数据库,UNKNOWN
9,本工作簿状态,CV02_IMPLEMENTATION_DRAFT / NOT_LOCKED
10,A4审批,A4-01至A4-06均选择A；01/04/05 PARTIALLY_APPROVED；02/03/06 APPROVED
11,保护边界,不重写八大专项；不新增OP/任务/事件/状态/参数；不修改GL-CR01至08；不新增CONFIG_APPROVED
12,测试状态,本任务未运行Build/Lint/产品程序测试；NOT_RUN
13,来源原件,CV02 V1.0规则追踪矩阵、V1.0澄清草案、工程业务契约、DELIVERY-V1.0、CV-00 A4审批记录及任务书
14,历史文件保护,V1.0矩阵与V1.0草案保留；本工作簿为追加式V1.1，不覆盖原件
15,V1.2任务编号,TECH-ISSUE-001-A4-CROSS-FUNCTIONAL-ALIGNMENT-ROUND-01-CV02
16,V1.2状态,CV02_RULE_ALIGNMENT_COMPLETE_WITH_OPEN_ITEMS / CV00_REVIEW_PENDING / NOT_LOCKED
17,V1.2主要增量,A4-02 DECISION-01九项批准条款；A4-05正式规则/静态代码/历史代理/UX分层；D23/D30精确CP边界OPEN
18,V1.2保护,V1.1原13张工作表及原始文件保留；本工作簿追加新条款/映射/OPEN；不改代码/数据库/参数/审批状态
19,V1.2实际矩阵文件名,CV02_TECH-ISSUE-001_A4规则追踪矩阵_V1.1.xlsx；以Library实际原件为准
20,V0.6.1 raw bytes,本轮可读取相关工作表内容；raw-byte materialization不可用；SHA引用CV-00独立审阅记录，不宣称本轮重算

<PARSED TEXT FOR SHEET: 2 / 17 TABS
TAB NAME: A4_DECISION_TRACE>

index,决策ID,关联问题,用户选择,审批状态,锁定状态,批准条款摘要,未完成事项,责任协作,来源
0,A4-01,G02,A,PARTIALLY_APPROVED,NOT_LOCKED,EXCEPTION可恢复非终态；可信业务引擎设置/恢复；UI仅展示/发起请求；AI仅解释/建议；UNKNOWN_OUTCOME先查稳定操作ID及权威持久回执，禁止盲重试,持续异常阈值/持续性判定/回执结构和存储位置,CV-02/CV-04,A4正式审批记录V1.0 §1-2
1,A4-02,G03,A,APPROVED,NOT_LOCKED,指定独立测试订单达到资格后用户明确确认；提交前复核未发货/未交付；主TEST自动取消关闭；取消与FIFO原子互斥；稳定operationId/幂等回执；不新增OP09,取消函数、原子互斥、幂等持久回执及程序测试,CV-02/CV-03/CV-04/CV-06,A4正式审批记录V1.0 §1-2
2,A4-03,G03,A,APPROVED,NOT_LOCKED,从成功承接日accept_day起算两个完整模拟自然日；D18承接→D19/D20完整→最早D21 CP03取消检查且先于FIFO；CP03_POST不追溯取消已发货订单,字段映射及代码边界测试；pending_since_day缺失不用于历史反推,CV-02/CV-03/CV-04/CV-06,A4正式审批记录V1.0 §1-2
3,A4-04,G04/RISK-04,A,PARTIALLY_APPROVED,NOT_LOCKED,同日CP03_POST；实际付费支出>0且当日付费来源实际承接订单=0时普通非阻断提示；不作因果/ROI判断；M01/EV-M01不计付费来源,营销未执行分支缺计划预算/尝试/失败/原因字段；来源字段待核,CV-02/CV-03/CV-04,A4正式审批记录V1.0 §1-2
4,A4-05,G04/RISK-05,A,PARTIALLY_APPROVED,NOT_LOCKED,D23 OBS02及D30 SYS02/最终复核突出展示；期间P03显示可核实分项；库存/未完成履约/待结算权益分组；币种精度不明不汇总；未知不为0；不可变snapshot与latestState分离,currency_code/precision、快照实现、OBS02规范D23与代码触发差异,CV-02/CV-03/CV-04/CV-05/CV-06,A4正式审批记录V1.0 §1-2
5,A4-06,G01,A,APPROVED,NOT_LOCKED,公开节点全通过/跳过且无目标→D30；中间日期逐日完整运行；隐藏强制事项可中断；处理后用户主动继续；D30冻结不运行D31,快进调度器及真实程序测试,CV-02/CV-04/CV-06,A4正式审批记录V1.0 §1-2
6,TECH-ISSUE-001-A4-02-DECISION-01,G03 / A4-02补充分支,方案A,APPROVED,NOT_LOCKED,未确认/未响应/无有效确认时不取消、不挂起，CP03继续正常FIFO；九项批准条款映射至G03-DEC01-01..09,真实取消函数/原子互斥/幂等回执/UX及程序测试仍未完成,CV-02规则整合；CV-03/04/05/06依赖由CV-00协调,CV00补充审批记录V1.0；V0.6.1 114/115
7,A4-05-CP-BOUNDARY,G04 / RISK-05 D23/D30,A4-05原批准范围,PARTIALLY_APPROVED,NOT_LOCKED,D23 OBS02/D30 SYS02不可变快照；精确CP日内顺序继续OPEN,D23 OBS02与首次交付触发差异；D23/D30 snapshot store未实现,CV-02/CV-03/CV-04/CV-05/CV-06；由CV-00协调,A4正式审批V1.0；CV04 V1.1；CV06审计V1.0

<PARSED TEXT FOR SHEET: 3 / 17 TABS
TAB NAME: G01_FAST_FORWARD>

index,条款ID,触发条件,澄清条款,审批状态,锁定状态,目标/检查点,限制,来源,实现/验收说明
0,G01-C01,所有公开节点均已通过/跳过，且用户未指定目标,回落D30最终结算,APPROVED,NOT_LOCKED,D30,不改变公开节点清单,A4-06,中间日期逐日运行
1,G01-C02,从当前日到D30的推进方式,逐日执行完整经营引擎及CP01→CP02→CP03,APPROVED,NOT_LOCKED,逐日,禁止跳日/跳过日内业务,A4-06,不能将快进实现为日期直接加值
2,G01-C03,隐藏强制事项在快进过程中触发,在规定检查点中断快进,APPROVED,NOT_LOCKED,当前强制任务/事件,不改变既有事件触发条件,TM/TK既有规则,中断时不得运行未来日期
3,G01-C04,隐藏强制事项处理完成,必须由用户主动选择继续,APPROVED,NOT_LOCKED,暂停后等待用户操作,不自动恢复原快进目标,A4-06,恢复前重新核验当前状态
4,G01-C05,D30当日业务结束,冻结实际状态，不运行D31,APPROVED,NOT_LOCKED,D30 SYS02,不得生成D31经营交易,TM/SAVE既有规则,程序测试待CV-04/CV-06

<PARSED TEXT FOR SHEET: 4 / 17 TABS
TAB NAME: G02_EXCEPTION>

index,条款ID,场景/子问题,规则/状态,审批状态,锁定状态,状态/对象,限制,来源,后续
0,G02-C01,任务状态集合,NOT_STARTED/PENDING/PROCESSING/COMPLETED/EXCEPTION/SKIPPED保持不变,PARTIALLY_APPROVED,NOT_LOCKED,六状态,不得新增第七状态,A4-01,DELIVERY及原TK规范
1,G02-C02,EXCEPTION语义,可恢复非终态,PARTIALLY_APPROVED,NOT_LOCKED,EXCEPTION,不代表永久失败/本轮终止,A4-01,用户选择A
2,G02-C03,状态设置/恢复责任,仅可信业务引擎依据可追溯持续性业务异常设置/恢复,PARTIALLY_APPROVED,NOT_LOCKED,可信业务引擎,UI不得直接写；AI不得决定或写入任务状态,A4-01,持续性阈值仍OPEN
3,G02-C04,异常根因解除并完成对账,恢复至PENDING；若权威持久回执证明已完成则恢复至COMPLETED,PARTIALLY_APPROVED,NOT_LOCKED,PENDING或COMPLETED,不得凭UI/AI猜测完成,A4-01,对账证据和责任未细化
4,G02-C05,UNKNOWN_OUTCOME,不是第七任务状态，也不等于EXCEPTION,PARTIALLY_APPROVED,NOT_LOCKED,操作结果分类,先查稳定operationId及权威持久回执,A4-01,禁止盲目重试
5,G02-C06,未知结果未核验,阻断新的写入、时间推进及经营结束,PARTIALLY_APPROVED,NOT_LOCKED,阻断范围,查询原操作回执，不创建新交易,A4-01,权威回执结构/位置OPEN
6,G02-O01,持续异常阈值/持续性判定,未定义，不得自行补数值或次数,OPEN,NOT_LOCKED,UNKNOWN,CV-04提供技术证据；CV-00协调,A4-01,OPEN清单CV02-A4-OPEN-01
7,G02-O02,权威回执字段/结构/存储位置,未定义，不得推测,OPEN,NOT_LOCKED,UNKNOWN,CV-04提供方案；CV-03核对账务,A4-01,OPEN清单CV02-A4-OPEN-02
8,G02-C02A,单次非法输入/参数校验失败/用户取消草案,不得自动触发EXCEPTION；任务保持原状态并返回校验原因,既有规则保留,NOT_LOCKED,单次操作失败,不是持续性任务异常；不改变账本/时间,原G02规则及A4审批记录,不属于新增规则

<PARSED TEXT FOR SHEET: 5 / 17 TABS
TAB NAME: G03_CANCEL>

index,条款ID,场景/子问题,规则/状态,审批状态,锁定状态,对象/边界,限制,来源,后续
0,G03-C01,适用对象,仅明确指定的独立测试订单,APPROVED,NOT_LOCKED,独立测试订单,主TEST自动取消保持关闭,A4-02,不得扩展通用取消
1,G03-C02,取消资格已满足,用户必须明确确认取消,APPROVED,NOT_LOCKED,用户确认,未确认不提交,A4-02,先展示订单及影响
2,G03-C03,取消提交前,再次核查订单未发货且未交付,APPROVED,NOT_LOCKED,状态复核,已发货/已交付拒绝发货前取消,A4-02,并发状态变化须拒绝
3,G03-C04,取消与FIFO竞争,原子互斥；同一订单只能一个动作成功,APPROVED,NOT_LOCKED,原子事务,不可出现双成功/部分更新,A4-02,真实程序测试未执行
4,G03-C05,重复提交,稳定operationId与幂等回执；同ID同内容返回原回执，同ID异内容拒绝,APPROVED,NOT_LOCKED,幂等,不得重复释放资源,A4-02,持久化细节由CV-04设计
5,G03-C06,取消后状态一致性,订单、SKU预留、履约资金预留、净GMV、取消凭证一致,APPROVED,NOT_LOCKED,状态/账本守恒,不产生虚构退款/收入,A4-02,CV-03核算、CV-04实现
6,G03-C07,新增操作边界,不新增OP09；不扩展售后机制,APPROVED,NOT_LOCKED,OP01-08不变,发货前取消与发货后售后分离,A4-02,主TEST自动取消仍关闭
7,G03-C08,起算锚点,成功承接日accept_day,APPROVED,NOT_LOCKED,accept_day,不按连续48小时,A4-03,字段映射由CV-04核验
8,G03-C09,完整自然日,承接日之后完整经过两个模拟自然日,APPROVED,NOT_LOCKED,两个完整日,D18承接后D19/D20完整,A4-03,不是D20当日提前取消
9,G03-C10,最早资格检查,D18承接示例最早D21 CP03，且FIFO前,APPROVED,NOT_LOCKED,D21 CP03,取消检查/确认/提交在FIFO之前,A4-03,D21仍须状态复核
10,G03-C11,CP03_POST及发货后,不得追溯取消已发货订单；已发货/交付拒绝,APPROVED,NOT_LOCKED,CP03_POST,只允许发货前取消路径,A4-03,不得转为售后退款
11,G03-O01,历史字段pending_since_day,缺失，不用于推断历史资格,OPEN,NOT_LOCKED,历史数据,保留原始缺失,A4-03,以accept_day规则实施
12,G03-O02,取消函数及原子幂等实现,尚无真实程序验收凭证,OPEN,NOT_LOCKED,NOT_RUN,CV-04技术映射；CV-06独立测试,A4-02,OPEN清单CV02-A4-OPEN-03/04
13,G03-DEC01-01,指定订单资格与确认展示,仅指定独立测试订单达到取消资格后进入确认流程；展示订单及取消影响并请求用户明确确认,APPROVED,NOT_LOCKED,指定独立测试订单,主TEST自动取消关闭；不扩展通用取消,DECISION-01 CLAUSE 01,CV-03 fixture离线；CV-04 fixtureId/confirmationRef PROPOSED；CV-05后续UX对齐
14,G03-DEC01-02,明确确认是提交前置,只有用户明确确认取消，才可进入取消提交流程,APPROVED,NOT_LOCKED,用户确认,沉默/关闭/AI建议不构成确认,DECISION-01 CLAUSE 02,A402-T02 NOT_RUN
15,G03-DEC01-03,未确认分支,未明确确认、未响应或无有效确认时不执行取消；沉默/超时不视为同意,APPROVED,NOT_LOCKED,无有效确认,不产生取消专属状态/财务副作用；不新增响应秒数/阈值,DECISION-01 CLAUSE 03,A402-T03旧测试文案需后续解释
16,G03-DEC01-04,未确认后正常FIFO,未确认不建立取消挂起/等待状态；CP03继续按既有正常FIFO处理该订单,APPROVED,NOT_LOCKED,指定独立测试订单,不得新增PENDING_CANCEL/ON_HOLD等订单状态,DECISION-01 CLAUSE 04,CV04 runCP03当前直接FIFO，但取消确认流程未实现
17,G03-DEC01-05,其他订单及CP03,未确认分支不暂停整个CP03，也不暂停其他订单；其他订单继续既有FIFO,APPROVED,NOT_LOCKED,整个CP03及其他订单,不得创建全局暂停门/强制任务,DECISION-01 CLAUSE 05,实现与测试NOT_RUN
18,G03-DEC01-06,FIFO先成功发货,FIFO成功发货后，该订单不得再进入发货前取消路径,APPROVED,NOT_LOCKED,已发货订单,不得追溯取消或转成发货前取消,DECISION-01 CLAUSE 06,A402-T04/BLOCKED
19,G03-DEC01-07,确认取消后复核及互斥,已确认后提交前再次核查未发货/未交付，并与FIFO原子互斥；同一订单只能一个动作成功,APPROVED,NOT_LOCKED,同一订单,不得双成功或部分提交,DECISION-01 CLAUSE 07,CV04 Order.version/事务PROPOSED；A402-T06 BLOCKED
20,G03-DEC01-08,操作回执与守恒,稳定operationId、幂等回执、资源释放一致性及取消凭证要求保留,APPROVED,NOT_LOCKED,同一操作ID及订单,同ID同payload原回执；同ID异payload拒绝,DECISION-01 CLAUSE 08,权威持久回执未实现；A402-T07/T08 BLOCKED
21,G03-DEC01-09,范围保护,不新增OP09、任务模板、订单挂起状态或发货后退款/退货机制,APPROVED,NOT_LOCKED,OP01-OP08及既有任务模板,发货前取消与发货后售后分离,DECISION-01 CLAUSE 09,A402-T12仅静态规格核查PASS

<PARSED TEXT FOR SHEET: 6 / 17 TABS
TAB NAME: G04_RISK04>

index,条款ID,场景/子问题,规则/状态,审批状态,锁定状态,时点/对象,限制,来源,后续
0,R04-C01,评估窗口,同日,PARTIALLY_APPROVED,NOT_LOCKED,同一模拟日,不采用滚动N日/全轮累计,A4-04,选择A
1,R04-C02,评估时点,当日CP03_POST,PARTIALLY_APPROVED,NOT_LOCKED,CP03_POST,不是CP02 PRE或每个CP03 PRE,A4-04,实际代码时点待核
2,R04-C03,普通提示条件,当日实际付费营销支出>0且当日付费来源实际承接订单=0,PARTIALLY_APPROVED,NOT_LOCKED,二元条件,普通、非阻断；不设CPA/ROAS/百分比阈值,A4-04,不推断因果
3,R04-C04,来源归因边界,M01及EV-M01不得计入付费来源实际承接,PARTIALLY_APPROVED,NOT_LOCKED,付费来源集合,来源标签不证明因果增量,A4-04,CV-03/04核对字段
4,R04-C05,提示文案边界,仅表达同日实际付费支出与付费来源承接的核对结果,PARTIALLY_APPROVED,NOT_LOCKED,事实描述,不得说广告无效、因果增量为零或ROI失败,A4-04,避免超证据结论
5,R04-O01,资金不足导致计划未执行分支,需可信CP02_PRE未执行记录；当前不自动计算,OPEN,NOT_LOCKED,CP02_PRE,缺计划预算/尝试状态/执行失败状态/原因字段,A4-04,CV-03/04补字段设计
6,R04-O02,实际付费支出/来源订单字段映射,待技术核验,OPEN,NOT_LOCKED,每日数据,不以潜在需求替代实际承接,A4-04,CV-03/04核验

<PARSED TEXT FOR SHEET: 7 / 17 TABS
TAB NAME: G04_RISK05>

index,条款ID,场景/子问题,规则/状态,审批状态,锁定状态,时点/对象,限制,来源,后续
0,R05-C01,突出展示时点,D23 OBS02及D30 SYS02/最终复核,PARTIALLY_APPROVED,NOT_LOCKED,D23/D30,期间不在每个CP03重复突出,A4-05,关键节点展示
1,R05-C02,期间展示,P03现有风险区域仅显示当前可核实分项,PARTIALLY_APPROVED,NOT_LOCKED,P03,不新增页面/综合风险分数,A4-05,只读可核实信息
2,R05-C03,分组一,库存资产逐SKU,PARTIALLY_APPROVED,NOT_LOCKED,SKU,预留与可售不得重复相加,A4-05,CV-03核对字段
3,R05-C04,分组二,未完成业务/履约,PARTIALLY_APPROVED,NOT_LOCKED,订单/履约状态,金额口径不明时不显示不可靠金额,A4-05,按已知状态展示
4,R05-C05,分组三,待结算权益,PARTIALLY_APPROVED,NOT_LOCKED,已交付未到账权益,币种/精度不明不得汇总或跨币种相加,A4-05,待结算≠现金
5,R05-C06,未知字段,未知不得显示为0,PARTIALLY_APPROVED,NOT_LOCKED,所有缺失字段,不构造资源占用总额/综合风险分数/统一阈值/惩罚扣款,A4-05,保持UNKNOWN/N/A
6,R05-C07,快照,D23/D30原日末snapshot不可变，latestState分离,PARTIALLY_APPROVED,NOT_LOCKED,snapshot/latestState,后续风险应对不得覆盖历史snapshot,A4-05,CV-04核验持久化能力
7,R05-O01,币种/精度字段,部分金额缺少currency_code及精度,OPEN,NOT_LOCKED,财务/资产/权益金额,未核实不得汇总,A4-05,CV-03/04
8,R05-O02,快照持久化,当前持久化是否支持不可变快照未证实,OPEN,NOT_LOCKED,D23/D30,不声称已实现,A4-05,CV-04设计，CV-06测试
9,R05-O03,OBS02触发时点冲突,正式定义D23公开观察；既有代码核查记录指出触发时点差异,OPEN / CONFLICT,NOT_LOCKED,OBS02,不改写D23正式定义,A4-05,CV-04提供当前代码证据，CV-00协调

<PARSED TEXT FOR SHEET: 8 / 17 TABS
TAB NAME: NON_A4_GLOSSARY>

index,事项编号,术语/对象,统一含义/范围,处理状态,边界,历史保护
0,NON-A4-01,EV-M01,D18固定外部市场需求事件,按CV-00中央台账引用,不是付费营销来源；不是EV-D01,历史A4-07记载保留不改写
1,NON-A4-01,D03,由EV-M01触发的隐藏主线任务,按CV-00中央台账引用,任务≠事件,历史A4-07记载保留不改写
2,NON-A4-01,EV-D01,动态积压事件,按CV-00中央台账引用,不是D18固定外部市场事件,历史A4-07记载保留不改写
3,NON-A4-01,EVT-01,与EV-D01关联的任务,按CV-00中央台账引用,任务与事件定义分开,历史A4-07记载保留不改写
4,G05,售后只读占位,只读状态展示候选,范围保护,不新增售后页/按钮/OP/任务/事件/退款账本/退货入库,发货前取消与发货后售后严格分离
5,GLOBAL,GL-CR01–08,既有批准规则,APPROVED保留,本轮不重开、不重写,需CV-00协调跨专业
6,GLOBAL,12任务/OP01–08/18交互矩阵,既有产品结构,保留,不新增OP09/任务/交互ID,不改变既有结构
7,GLOBAL,CONFIG_APPROVED,正式参数配置,不新增记录,不新增商业参数/金额/汇率/CPA/ROAS阈值,保持原审批状态

<PARSED TEXT FOR SHEET: 9 / 17 TABS
TAB NAME: OPEN_REGISTER>

index,OPEN编号,关联A4,问题,当前状态,已批准边界/影响,责任协作,关闭条件
0,CV02-A4-OPEN-01,A4-01,持续异常阈值/持续性判定,UNKNOWN,不影响已批准的EXCEPTION可恢复非终态方向；阻塞具体自动触发实现,CV-04提出可验证设计；CV-02复核,定义阈值/事件证据及边界测试
1,CV02-A4-OPEN-02,A4-01,权威回执字段、结构、存储位置/查询责任,UNKNOWN,UNKNOWN_OUTCOME期间阻断写入推进结束；禁止盲重试,CV-04提出技术设计；CV-03核对账务；CV-06审计,稳定operationId、持久回执、查询及恢复证据可核验
2,CV02-A4-OPEN-03,A4-02,取消函数/原子互斥/幂等程序实现,IMPLEMENTATION_NOT_VERIFIED,业务要求已批准，程序未验收,CV-04实现设计；CV-03核算；CV-06测试,实际版本通过并发、重复提交、守恒测试
3,CV02-A4-OPEN-04,A4-03,accept_day字段映射及D20/D21边界,IMPLEMENTATION_NOT_VERIFIED,不得用pending_since_day补造历史,CV-04核验字段；CV-06测试,D20拒绝、D21 FIFO前符合条件可进入确认
4,CV02-A4-OPEN-05,A4-04,营销未执行分支字段缺失,DATA_FIELDS_MISSING,计划预算/尝试状态/执行失败状态/原因缺失，不自动计算,CV-03/04核对,可信CP02_PRE记录能准确识别未执行原因
5,CV02-A4-OPEN-06,A4-04,实际付费支出与付费来源订单字段映射,IMPLEMENTATION_NOT_VERIFIED,M01/EV-M01不得归入付费来源；不作因果推断,CV-03/04核对,同日支出及实际承接集合可复现
6,CV02-A4-OPEN-07,A4-05,currency_code/precision字段不完整,DATA_FIELDS_MISSING,币种/精度未知不汇总，未知不为0,CV-03/04核对,金额字段币种精度完整且有转换口径
7,CV02-A4-OPEN-08,A4-05,D23/D30不可变snapshot与latestState分离,IMPLEMENTATION_NOT_VERIFIED,不得覆盖原日末snapshot,CV-04设计；CV-03核对；CV-06测试,后续应对更新latestState但不改变历史快照
8,CV02-A4-OPEN-09,A4-05,OBS02正式D23与代码触发时点差异,CONFLICT,正式定义不擅改,CV-04只读核验；CV-00协调,取得当前代码证据及正式对齐决定
9,CV02-A4-OPEN-10,A4-06,公开节点耗尽回落D30的调度器/程序测试,IMPLEMENTATION_NOT_VERIFIED,中间日期逐日执行，隐藏强制中断，用户主动恢复,CV-04设计；CV-06测试,真实可执行版本通过节点耗尽/中断/恢复/D30冻结测试
10,CV02-A4-OPEN-11,A4-05/D23,D23 OBS02原日末snapshot相对CP01/CP02/CP03 PRE/POST及OBS02确认/展示的精确时点,OPEN / NEEDS_CV00_COORDINATION,正式D23节点及不可变snapshot已确认；精确CP先后未被批准原文充分定义,CV-00协调；CV-02映射,取得批准原文或明确批准CP边界；不得将CV04 PROPOSED直接升级
11,CV02-A4-OPEN-12,A4-05/D30,D30最终snapshot相对CP03_PRE/POST、SYS02冻结及REV01创建的精确顺序,OPEN / NEEDS_CV00_COORDINATION,D30当日业务完成后冻结、不运行D31；snapshot精确顺序未定,CV-00协调；CV-02映射,取得批准原文或明确批准CP边界；不得将CV04 PROPOSED直接升级
12,CV02-A4-OPEN-13,A4-02/CV06 A402-T03,旧测试预期可能误读为整个CP03不变化，需区分无取消专属副作用与正常FIFO效果,OPEN / TEST_ALIGNMENT_PENDING,未确认不取消、不挂起，CP03继续正常FIFO；正常FIFO可能产生既有变化,CV-00后续协调CV-06独立复审；CV-02不修改CV06原件,CV06后续复审A402-T03预期并保留原测试状态
13,CV02-A4-OPEN-14,A4-02/确认与FIFO时序,明确确认展示/有效性校验与FIFO执行的技术序列化边界未定义,OPEN / IMPLEMENTATION_DESIGN_REQUIRED,无有效确认则不取消、继续FIFO；不得新增订单等待状态或暂停CP03,CV-00协调CV-04/CV-05后续设计,提出不新增等待状态/响应阈值的实现方案并接受独立审计

<PARSED TEXT FOR SHEET: 10 / 17 TABS
TAB NAME: SOURCE_REGISTER>

index,来源文件,来源性质,本轮用途,可访问/读取状态,定位/证据,限制
0,TECH-ISSUE-001_CV02_A4获批条款澄清任务书_V1.0.md,CV-00任务书,A4-01至06批准内容、执行范围、交付、验收,实际读取,Library ref turn34file0,直接任务授权
1,TECH-ISSUE-001_CV00_A4正式审批记录_V1.0.md,用户A4审批凭证登记,六项选择及审批/锁定状态,实际读取,Library ref turn36file0,权威审批状态
2,TECH-ISSUE-001_BASELINE-01_V0.5基线裁决记录_V1.0.md,BASELINE-01,f75唯一候选基线、SHA、正式主库UNKNOWN,实际读取,Library ref turn36file1,V0.5仍DRAFT
3,CV02_TECH-ISSUE-001_最小澄清条款草案_V1.0.md,CV02历史草案,G01-G05原始缺口与先前提案,实际读取,Library ref turn38file8,保留原件，不覆盖
4,CV02_TECH-ISSUE-001_规则追踪矩阵_V1.0.xlsx,CV02历史矩阵,9张工作表、G01-G05历史追踪,实际读取并检查表结构,本轮materialized原件；9 sheets,保留原件，不覆盖
5,CV-02_工程规则澄清与业务契约.md,CV02迁移接收契约,CP顺序、任务/OP/页面/物流边界,实际读取,Library ref turn38file4,实施解释，不是新审批
6,CROSSVEIL_MVP_统一产品规范_DELIVERY-V1.0.md,研发基线,页面、时间、任务、OP、事件、AI、SAVE,实际读取,Library ref turn42file1,不覆盖专项原文
7,CROSSVEIL_MVP_经营计算说明_DELIVERY-V1.0.md,计算基线,取消、营销、订单及财务口径,实际读取,Library ref turn42file0,不修改正式公式/参数
8,CROSSVEIL_第一阶段开发与交互设计方案.docx,UX线索,首版页面及售后展示线索,实际读取页面1–3文本,Library ref turn42file2,静态设计不代表UI已实现
9,TECH-ISSUE-001_CV00_A4审批后六专业任务派发总表_V1.1.md,任务状态登记,专业任务发布/接收状态及依赖,实际读取,Library ref turn34file1,任务发布不代表跨对话已接收
10,TECH-ISSUE-001_CV00_CV02_A4-02规则整合与A4-05规则映射任务书_V1.0.md,CV00任务书,任务目标、13项原始输入、批准范围、交付和回执要求,全文读取,6748 bytes / SHA 6d0d1a3ae7e7e84840c72e2d9edb14f47e4ff881c9e682c1aaad4adb80b2648f,任务书完整读取
11,TECH-ISSUE-001_CV00_A4-02用户未确认分支补充审批记录_V1.0.md,用户A4审批凭证,DECISION-01九项批准条款及实施/测试边界,全文读取,3672 bytes / SHA 97a01a1d7e45408473c02946ff4d844dd96b16e71a383c5aea681841caa8188f,权威审批；APPROVED/NOT_LOCKED
12,TECH-ISSUE-001_CV00_V0.6.1候选库追加合并审阅记录_V1.0.md,CV00候选库审阅,V0.5/V0.6/V0.6.1版本、SHA、候选状态,全文读取,7060 bytes / SHA 6e22e4ec362e644ef854025c54a37cc435c68e3afd2e95d4003dacd598bc7ad6,V0.6.1为DRAFT候选；V0.5活动基线
13,CROSSVEIL_MASTER_CANDIDATE_V0.5.xlsx,唯一活动候选基线,CV02 G03/G04/A4待决、来源及状态,只读物化；104 sheets；相关表检查,479744 bytes / SHA f75ea074662fc9809740b8c5400290343034e43a4f8551d8ad98d4e589994e88,READ_ONLY；DRAFT
14,CROSSVEIL_MASTER_CANDIDATE_V0.6.1.xlsx,最新候选审阅快照,版本差异、114/115/116审批/历史/状态表、CV06保护,Library内容读取；127 sheets相关表检查,573128 bytes / SHA 73861dac6b0469894192e95b0c90f47a8761048f65c9f2f198e59b3dcaf6b069（CV00报告值；本轮未raw-byte重算）,DRAFT；不替代V0.5活动基线
15,CV02_TECH-ISSUE-001_A4获批澄清条款增量_V1.1.md,CV02历史条款,既有A4规则与保护边界,全文读取,15166 bytes / SHA e5fedeca6dbb2b39f584ee07a0f1bd23611b75e6d220635da577a95ef2f4911d,V1.1保留
16,CV02_TECH-ISSUE-001_A4_OPEN事项与冲突清单_V1.0.md,CV02历史OPEN,原10项OPEN状态,全文读取,5288 bytes / SHA e7895f087042ed13a58e9c9a0f1f7c17cf631f2484f69ef90a035288f8acd419,原10项保留
17,CV02_TECH-ISSUE-001_A4规则追踪矩阵_V1.1.xlsx,CV02历史矩阵,13张工作表；A4/G03/RISK05/OPEN/SOURCE,实际Library文件名；13 sheets读取,32889 bytes / SHA 3deb285441f16329bef86c3711c0d57e74eb69973866c3c683f551480a05e0ce,任务书名称与实际Library名称不同；以此实际名称为准
18,CV-02_工程规则澄清与业务契约.md,CV02工程业务契约,CP01/02/03、PRE/POST、CP03原日末快照线索,全文读取（124 lines）,14314 bytes / SHA 2116d6f03162e581158adbd83ca2ed804bb3e2874c0543ab8d7a81e2d18dc8cd,实施解释契约，不是新A4审批
19,TECH-ISSUE-001-CV06-A4_独立规格审计报告_V1.0.md,CV06独立审计,A4-02未确认分支历史OPEN；A4-05代理限制/UX/静态差异,全文读取（310 lines）,27770 bytes / SHA 10a900f1bf79ce7359c886d217e327742d789c4fb5b33b07b927ec6fce0201e8,审计时点记录保留；不回写
20,TECH-ISSUE-001-CV06-A4_规则-模型-技术-UX追踪矩阵_V1.0.xlsx,CV06追踪矩阵,9 sheets；A4审批/代理/UX/OPEN/测试,9 sheets读取,24671 bytes / SHA 2813c17e92c2409ee65125d12297ccb5a5ca4d987c857df4ebd925188d871305,独立审计证据
21,TECH-ISSUE-001-CV06-A4_测试计划与未执行项_V1.0.md,CV06测试计划,A402-T03及A405-T01..T13预期/状态,全文读取（133 lines）,12293 bytes / SHA edfcd63192b1135ca23bee96c8ec11cc92f11bd15c8867f5045856a13e8561f1,原件不修改；程序测试状态不变
22,CV04_TECH-ISSUE-001_A4技术实现设计_V1.1.md,CV04技术设计,runCP01/settle/snapshot/OBS02静态差异及PROPOSED设计,读取与D23/D30快照、OBS02差异相关的§6.1–6.5及§7.1–7.2；文件共651行，非逐行全文读取,45067 bytes / SHA 14a3d94d8f9f629b8443cde48d128bfe8cd271bd366ae173260c00eeae340baf,PROPOSED不是正式规则/实现
23,CV04_TECH-ISSUE-001_A4字段与代码映射矩阵_V1.1.xlsx,CV04技术矩阵,10 sheets；A4-02取消、A4-05字段与CP映射,10张工作表已加载；重点检查00/01/02/06/08/09相关表,32762 bytes / SHA 0939bb19ed23fb69bcaf4fa142bb7feea1ab604696deffd8a177323a9df433ca,PROPOSED/NOT_IMPLEMENTED边界保留

<PARSED TEXT FOR SHEET: 11 / 17 TABS
TAB NAME: APPROVAL_LOG>

index,日期,决策编号,用户选择,审批状态,锁定状态,审批凭证,未完成/限制
0,2026-12-04,A4-01,A,PARTIALLY_APPROVED,NOT_LOCKED,用户A4；正式审批记录V1.0,持续异常阈值/回执结构及位置仍OPEN
1,2026-12-04,A4-02,A,APPROVED,NOT_LOCKED,用户A4；正式审批记录V1.0,实际取消函数及测试未完成
2,2026-12-04,A4-03,A,APPROVED,NOT_LOCKED,用户A4；正式审批记录V1.0,代码字段映射及边界测试待核
3,2026-12-04,A4-04,A,PARTIALLY_APPROVED,NOT_LOCKED,用户A4；正式审批记录V1.0,营销未执行分支字段缺失
4,2026-12-04,A4-05,A,PARTIALLY_APPROVED,NOT_LOCKED,用户A4；正式审批记录V1.0,币种精度/快照/OBS02代码差异OPEN
5,2026-12-04,A4-06,A,APPROVED,NOT_LOCKED,用户A4；正式审批记录V1.0,快进调度器及程序测试待核
6,2026-12-04,BASELINE-01,A,APPROVED,,用户A4；基线裁决记录V1.0,f75仅候选DRAFT；正式主库UNKNOWN
7,2026-12-04,TECH-ISSUE-001-A4-02-DECISION-01,方案A,APPROVED,NOT_LOCKED,CV00补充审批记录V1.0；V0.6.1 114_A4_02_DECISION_ADDENDUM,九项批准条款已整合；真实实施/测试仍NOT_IMPLEMENTED/NOT_RUN

<PARSED TEXT FOR SHEET: 12 / 17 TABS
TAB NAME: CHANGE_LOG>

index,版本,日期,责任对话,变更内容,依据,保护声明
0,V1.1,2026-12-04,CV-02,新增A4-01至A4-06获批澄清追踪、OPEN清单、来源/审批记录,本任务书V1.0及用户A4审批记录V1.0,不覆盖V1.0；不新增正式规则/参数；NOT_LOCKED
1,V1.2,2026-12-04,CV-02,追加DECISION-01九项条款；A4-05规则/代码/代理/UX分层映射；新增4项OPEN,CV00任务书V1.0、DECISION-01、CV02 V1.1、CV06 V1.0、CV04 V1.1,不覆盖V1.1；不修改审批/LOCK/代码/数据库/参数；NOT_LOCKED

<PARSED TEXT FOR SHEET: 13 / 17 TABS
TAB NAME: DB_DELTA>

index,记录ID,记录类型,关联A4/对象,当前状态,锁定状态,摘要,限制/影响,来源文件,合并方式
0,A4-01,A4_DECISION,A,PARTIALLY_APPROVED,NOT_LOCKED,EXCEPTION可恢复非终态；可信业务引擎设置/恢复；UI仅展示/发起请求；AI仅解释/建议；UNKNOWN_OUTCOME先查稳定操作ID及权威持久回执，禁止盲重试,持续异常阈值/持续性判定/回执结构和存储位置,CV02_TECH-ISSUE-001_A4获批澄清条款增量_V1.1.md,APPEND_ONLY / NOT_LOCKED
1,A4-02,A4_DECISION,A,APPROVED,NOT_LOCKED,指定独立测试订单达到资格后用户明确确认；提交前复核未发货/未交付；主TEST自动取消关闭；取消与FIFO原子互斥；稳定operationId/幂等回执；不新增OP09,取消函数、原子互斥、幂等持久回执及程序测试,CV02_TECH-ISSUE-001_A4获批澄清条款增量_V1.1.md,APPEND_ONLY / NOT_LOCKED
2,A4-03,A4_DECISION,A,APPROVED,NOT_LOCKED,从成功承接日accept_day起算两个完整模拟自然日；D18承接→D19/D20完整→最早D21 CP03取消检查且先于FIFO；CP03_POST不追溯取消已发货订单,字段映射及代码边界测试；pending_since_day缺失不用于历史反推,CV02_TECH-ISSUE-001_A4获批澄清条款增量_V1.1.md,APPEND_ONLY / NOT_LOCKED
3,A4-04,A4_DECISION,A,PARTIALLY_APPROVED,NOT_LOCKED,同日CP03_POST；实际付费支出>0且当日付费来源实际承接订单=0时普通非阻断提示；不作因果/ROI判断；M01/EV-M01不计付费来源,营销未执行分支缺计划预算/尝试/失败/原因字段；来源字段待核,CV02_TECH-ISSUE-001_A4获批澄清条款增量_V1.1.md,APPEND_ONLY / NOT_LOCKED
4,A4-05,A4_DECISION,A,PARTIALLY_APPROVED,NOT_LOCKED,D23 OBS02及D30 SYS02/最终复核突出展示；期间P03显示可核实分项；库存/未完成履约/待结算权益分组；币种精度不明不汇总；未知不为0；不可变snapshot与latestState分离,currency_code/precision、快照实现、OBS02规范D23与代码触发差异,CV02_TECH-ISSUE-001_A4获批澄清条款增量_V1.1.md,APPEND_ONLY / NOT_LOCKED
5,A4-06,A4_DECISION,A,APPROVED,NOT_LOCKED,公开节点全通过/跳过且无目标→D30；中间日期逐日完整运行；隐藏强制事项可中断；处理后用户主动继续；D30冻结不运行D31,快进调度器及真实程序测试,CV02_TECH-ISSUE-001_A4获批澄清条款增量_V1.1.md,APPEND_ONLY / NOT_LOCKED
6,CV02-A4-OPEN-01,OPEN_ITEM,A4-01,UNKNOWN,NOT_LOCKED,持续异常阈值/持续性判定,不影响已批准的EXCEPTION可恢复非终态方向；阻塞具体自动触发实现,CV02_TECH-ISSUE-001_A4_OPEN事项与冲突清单_V1.0.md,APPEND_ONLY / NOT_LOCKED
7,CV02-A4-OPEN-02,OPEN_ITEM,A4-01,UNKNOWN,NOT_LOCKED,权威回执字段、结构、存储位置/查询责任,UNKNOWN_OUTCOME期间阻断写入推进结束；禁止盲重试,CV02_TECH-ISSUE-001_A4_OPEN事项与冲突清单_V1.0.md,APPEND_ONLY / NOT_LOCKED
8,CV02-A4-OPEN-03,OPEN_ITEM,A4-02,IMPLEMENTATION_NOT_VERIFIED,NOT_LOCKED,取消函数/原子互斥/幂等程序实现,业务要求已批准，程序未验收,CV02_TECH-ISSUE-001_A4_OPEN事项与冲突清单_V1.0.md,APPEND_ONLY / NOT_LOCKED
9,CV02-A4-OPEN-04,OPEN_ITEM,A4-03,IMPLEMENTATION_NOT_VERIFIED,NOT_LOCKED,accept_day字段映射及D20/D21边界,不得用pending_since_day补造历史,CV02_TECH-ISSUE-001_A4_OPEN事项与冲突清单_V1.0.md,APPEND_ONLY / NOT_LOCKED
10,CV02-A4-OPEN-05,OPEN_ITEM,A4-04,DATA_FIELDS_MISSING,NOT_LOCKED,营销未执行分支字段缺失,计划预算/尝试状态/执行失败状态/原因缺失，不自动计算,CV02_TECH-ISSUE-001_A4_OPEN事项与冲突清单_V1.0.md,APPEND_ONLY / NOT_LOCKED
11,CV02-A4-OPEN-06,OPEN_ITEM,A4-04,IMPLEMENTATION_NOT_VERIFIED,NOT_LOCKED,实际付费支出与付费来源订单字段映射,M01/EV-M01不得归入付费来源；不作因果推断,CV02_TECH-ISSUE-001_A4_OPEN事项与冲突清单_V1.0.md,APPEND_ONLY / NOT_LOCKED
12,CV02-A4-OPEN-07,OPEN_ITEM,A4-05,DATA_FIELDS_MISSING,NOT_LOCKED,currency_code/precision字段不完整,币种/精度未知不汇总，未知不为0,CV02_TECH-ISSUE-001_A4_OPEN事项与冲突清单_V1.0.md,APPEND_ONLY / NOT_LOCKED
13,CV02-A4-OPEN-08,OPEN_ITEM,A4-05,IMPLEMENTATION_NOT_VERIFIED,NOT_LOCKED,D23/D30不可变snapshot与latestState分离,不得覆盖原日末snapshot,CV02_TECH-ISSUE-001_A4_OPEN事项与冲突清单_V1.0.md,APPEND_ONLY / NOT_LOCKED
14,CV02-A4-OPEN-09,OPEN_ITEM,A4-05,CONFLICT,NOT_LOCKED,OBS02正式D23与代码触发时点差异,正式定义不擅改,CV02_TECH-ISSUE-001_A4_OPEN事项与冲突清单_V1.0.md,APPEND_ONLY / NOT_LOCKED
15,CV02-A4-OPEN-10,OPEN_ITEM,A4-06,IMPLEMENTATION_NOT_VERIFIED,NOT_LOCKED,公开节点耗尽回落D30的调度器/程序测试,中间日期逐日执行，隐藏强制中断，用户主动恢复,CV02_TECH-ISSUE-001_A4_OPEN事项与冲突清单_V1.0.md,APPEND_ONLY / NOT_LOCKED
16,G03-DEC01-01,APPROVED_RULE_CLAUSE,A4-02 DECISION-01,APPROVED,NOT_LOCKED,仅指定独立测试订单达到取消资格后进入确认流程；展示订单及取消影响并请求用户明确确认,主TEST自动取消关闭；不扩展通用取消,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
17,G03-DEC01-02,APPROVED_RULE_CLAUSE,A4-02 DECISION-01,APPROVED,NOT_LOCKED,只有用户明确确认取消，才可进入取消提交流程,沉默/关闭/AI建议不构成确认,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
18,G03-DEC01-03,APPROVED_RULE_CLAUSE,A4-02 DECISION-01,APPROVED,NOT_LOCKED,未明确确认、未响应或无有效确认时不执行取消；沉默/超时不视为同意,不产生取消专属状态/财务副作用；不新增响应秒数/阈值,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
19,G03-DEC01-04,APPROVED_RULE_CLAUSE,A4-02 DECISION-01,APPROVED,NOT_LOCKED,未确认不建立取消挂起/等待状态；CP03继续按既有正常FIFO处理该订单,不得新增PENDING_CANCEL/ON_HOLD等订单状态,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
20,G03-DEC01-05,APPROVED_RULE_CLAUSE,A4-02 DECISION-01,APPROVED,NOT_LOCKED,未确认分支不暂停整个CP03，也不暂停其他订单；其他订单继续既有FIFO,不得创建全局暂停门/强制任务,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
21,G03-DEC01-06,APPROVED_RULE_CLAUSE,A4-02 DECISION-01,APPROVED,NOT_LOCKED,FIFO成功发货后，该订单不得再进入发货前取消路径,不得追溯取消或转成发货前取消,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
22,G03-DEC01-07,APPROVED_RULE_CLAUSE,A4-02 DECISION-01,APPROVED,NOT_LOCKED,已确认后提交前再次核查未发货/未交付，并与FIFO原子互斥；同一订单只能一个动作成功,不得双成功或部分提交,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
23,G03-DEC01-08,APPROVED_RULE_CLAUSE,A4-02 DECISION-01,APPROVED,NOT_LOCKED,稳定operationId、幂等回执、资源释放一致性及取消凭证要求保留,同ID同payload原回执；同ID异payload拒绝,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
24,G03-DEC01-09,APPROVED_RULE_CLAUSE,A4-02 DECISION-01,APPROVED,NOT_LOCKED,不新增OP09、任务模板、订单挂起状态或发货后退款/退货机制,发货前取消与发货后售后分离,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
25,R05-FORMAL-01,A4-05_RULE_MAPPING,A4-05,PARTIALLY_APPROVED,NOT_LOCKED,D23 OBS02及D30 SYS02/最终复核；三组资源；未知不为0；不可变snapshot/latestState分离,不得将D23改成首次交付触发,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
26,R05-FORMAL-02,A4-05_RULE_MAPPING,A4-05,PARTIALLY_APPROVED,NOT_LOCKED,期间P03只显示可核实分项；库存/履约/待结算分组；币种/精度不明不汇总,不新增综合风险分数/阈值/惩罚扣款,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
27,R05-CP-CONTRACT,A4-05_RULE_MAPPING,A4-05,PARTIALLY_APPROVED,NOT_LOCKED,CP03_PRE接单→适用取消→FIFO→保存原日末快照→检查重大风险；CP03_POST为日末任务/事件处理后latestState,不足以确定D23/D30与OBS02/SYS02/REV01精确顺序,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
28,R05-CV04-01,A4-05_RULE_MAPPING,A4-05,PARTIALLY_APPROVED,NOT_LOCKED,runCP01首次交付触发OBS02；settle冻结状态/完成SYS02/创建REV01但不保存snapshot；SimProvider无append-only快照存储,静态审查不是程序测试；不授权修改代码,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
29,R05-CV04-02,A4-05_RULE_MAPPING,A4-05,PARTIALLY_APPROVED,NOT_LOCKED,inventoryAssetCny混合在途/仓内/已发货成本；pendingSettlementCny为累计应收,不得将其当D23/D30 snapshot,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
30,R05-CV04-03,A4-05_RULE_MAPPING,A4-05,PARTIALLY_APPROVED,NOT_LOCKED,D23日末快照、D30业务完成后快照再SYS02、snapshot与latestState分离,不得提升为已批准精确CP顺序,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
31,R05-CV03-01,A4-05_RULE_MAPPING,A4-05,PARTIALLY_APPROVED,NOT_LOCKED,CV03历史D23/D30记录是CP03_POST代理，不是OBS02/SYS02独立快照,不得用作历史snapshot或UX fallback,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
32,R05-CV03-02,A4-05_RULE_MAPPING,A4-05,PARTIALLY_APPROVED,NOT_LOCKED,历史状态点缺少独立OBS02/SYS02；10组代理状态点及30条SKU代理数据仅支持离线字段核验,不证明真实节点触发/持久化/不可变,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
33,R05-CV05-01,A4-05_RULE_MAPPING,A4-05,PARTIALLY_APPROVED,NOT_LOCKED,无snapshot时显示历史快照暂不可读取；不以latestState/CP03_POST代理替代,本轮未修改CV05文件/未执行UI测试,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
34,R05-CV05-02,A4-05_RULE_MAPPING,A4-05,PARTIALLY_APPROVED,NOT_LOCKED,前端只读显示权威sellable字段/回执；不自行计算；non_sellable未知不补0,XCF-02仍PROPOSAL/NOT_LOCKED/PRODUCTION_BLOCKED,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
35,R05-CV05-03,A4-05_RULE_MAPPING,A4-05,PARTIALLY_APPROVED,NOT_LOCKED,库存/履约/待结算分组；金额不明确只显示状态/数量；币种精度一致才汇总,不得显示不可靠金额总计或跨币种总额,CV02_TECH-ISSUE-001_A4跨专业一致性增量_V1.2.md,APPEND_ONLY / NOT_LOCKED
36,CV02-A4-OPEN-11,OPEN_ITEM,A4-05/D23,OPEN / NEEDS_CV00_COORDINATION,NOT_LOCKED,D23 OBS02原日末snapshot相对CP01/CP02/CP03 PRE/POST及OBS02确认/展示的精确时点,正式D23节点及不可变snapshot已确认；精确CP先后未被批准原文充分定义,CV02_TECH-ISSUE-001_A4_OPEN事项与冲突清单_V1.1.md,APPEND_ONLY / NOT_LOCKED
37,CV02-A4-OPEN-12,OPEN_ITEM,A4-05/D30,OPEN / NEEDS_CV00_COORDINATION,NOT_LOCKED,D30最终snapshot相对CP03_PRE/POST、SYS02冻结及REV01创建的精确顺序,D30当日业务完成后冻结、不运行D31；snapshot精确顺序未定,CV02_TECH-ISSUE-001_A4_OPEN事项与冲突清单_V1.1.md,APPEND_ONLY / NOT_LOCKED
38,CV02-A4-OPEN-13,OPEN_ITEM,A4-02/CV06 A402-T03,OPEN / TEST_ALIGNMENT_PENDING,NOT_LOCKED,旧测试预期可能误读为整个CP03不变化，需区分无取消专属副作用与正常FIFO效果,未确认不取消、不挂起，CP03继续正常FIFO；正常FIFO可能产生既有变化,CV02_TECH-ISSUE-001_A4_OPEN事项与冲突清单_V1.1.md,APPEND_ONLY / NOT_LOCKED
39,CV02-A4-OPEN-14,OPEN_ITEM,A4-02/确认与FIFO时序,OPEN / IMPLEMENTATION_DESIGN_REQUIRED,NOT_LOCKED,明确确认展示/有效性校验与FIFO执行的技术序列化边界未定义,无有效确认则不取消、继续FIFO；不得新增订单等待状态或暂停CP03,CV02_TECH-ISSUE-001_A4_OPEN事项与冲突清单_V1.1.md,APPEND_ONLY / NOT_LOCKED

<PARSED TEXT FOR SHEET: 14 / 17 TABS
TAB NAME: A4-02_CROSS_FUNCTIONAL>

index,批准条款ID,批准内容摘要,CV-02规则映射,CV-03模型/财务映射,CV-04技术现状/候选,CV-05 UX边界/依赖,CV-06审计/测试映射,当前状态
0,G03-DEC01-01,指定独立测试订单达到资格后展示订单及影响并请求明确确认,G03 §1.2；限定订单及资格规则,离线fixture范围；未验证真实引擎,fixtureId/confirmationRef PROPOSED；当前无fixture标识,在既有订单区域表达；不新增页面/OP,A402-T01/T02；NOT_RUN/BLOCKED,APPROVED / NOT_LOCKED；实施未验证
1,G03-DEC01-02,只有明确确认才可提交取消,G03 §1.3,取消模型不代替用户授权,confirmationRef PROPOSED；取消函数未实现,只允许明确用户动作；浏览/关闭不等于确认,A402-T02 NOT_RUN,APPROVED / NOT_LOCKED；实施未验证
2,G03-DEC01-03,未确认/未响应/无效确认不取消；沉默/超时不视为同意,G03 §1.4,无取消专属账务/库存/净GMV变更；不代表FIFO无变化,需明确NO-CANCEL分支；不新增订单挂起状态,不得将沉默解释为同意；不展示取消成功,A402-T03原文需重新解释,APPROVED / NOT_LOCKED；测试对齐OPEN
3,G03-DEC01-04,未确认不挂起；CP03继续正常FIFO,G03 §1.5,正常FIFO后续可产生原有发货/费用效果,当前runCP03接单后直接FIFO；完整取消确认服务不存在,不得出现PENDING_CANCEL/等待/挂起UI,CV06 AUD-A4-02历史BLOCKED；A402-T03,APPROVED / NOT_LOCKED；实现未验证
4,G03-DEC01-05,不暂停整个CP03或其他订单,G03 §1.6,其他订单按既有FIFO模型继续,不得因未确认分支设置全局阻断,其他订单正常显示/处理,A402-T03需分支化覆盖,APPROVED / NOT_LOCKED；实现未验证
5,G03-DEC01-06,FIFO成功发货后不得发货前取消,G03 §1.7,已发货状态不进入取消模型,Order.status当前无cancelled；真实状态转换未实现,已发货状态不可再展示发货前取消路径,A402-T04 BLOCKED,APPROVED / NOT_LOCKED；实现未验证
6,G03-DEC01-07,已确认后提交前复核未发货/未交付，与FIFO原子互斥,G03 §1.8,订单/库存/履约资金/净GMV守恒需整体一致,Order.version/CAS/事务均PROPOSED,仅在确认与复核成功后提交；不得双成功,A402-T06 BLOCKED,APPROVED / NOT_LOCKED；NOT_IMPLEMENTED
7,G03-DEC01-08,稳定operationId、幂等回执、资源释放一致性及取消凭证,G03 §1.9,同一取消不可重复释放预留或重复调整净GMV,operation receipt/持久化均未实现,只显示权威回执，不将客户端提示当提交成功,A402-T07/T08 BLOCKED,APPROVED / NOT_LOCKED；NOT_IMPLEMENTED
8,G03-DEC01-09,不新增OP09/任务模板/挂起状态/发货后退款退货,G03 §1.10及保护边界,取消与售后账务分离,不新增TaskStatus；订单取消技术状态仍待实现设计,不新增售后页/按钮/退款退货操作,A402-T12静态规格PASS；UI NOT_RUN,APPROVED / NOT_LOCKED；范围受保护

<PARSED TEXT FOR SHEET: 15 / 17 TABS
TAB NAME: A4-05_RULE_SOURCE_MAP>

index,映射ID,层级/来源,规则或证据,性质,当前结论/状态,限制/禁止推定
0,R05-FORMAL-01,A4正式审批记录V1.0 §A4-05,D23 OBS02及D30 SYS02/最终复核；三组资源；未知不为0；不可变snapshot/latestState分离,USER_APPROVED_RULE,PARTIALLY_APPROVED / NOT_LOCKED,不得将D23改成首次交付触发
1,R05-FORMAL-02,CV02 V1.1 §2.5,期间P03只显示可核实分项；库存/履约/待结算分组；币种/精度不明不汇总,APPROVED_RULE_CLARIFICATION,沿用V1.1,不新增综合风险分数/阈值/惩罚扣款
2,R05-CP-CONTRACT,CV-02工程业务契约V0.1 §1,CP03_PRE接单→适用取消→FIFO→保存原日末快照→检查重大风险；CP03_POST为日末任务/事件处理后latestState,IMPLEMENTATION_CONTRACT,来源线索；不是A4新审批,不足以确定D23/D30与OBS02/SYS02/REV01精确顺序
3,R05-CV04-01,CV04 V1.1 §6.1,runCP01首次交付触发OBS02；settle冻结状态/完成SYS02/创建REV01但不保存snapshot；SimProvider无append-only快照存储,STATIC_CODE_FINDING,FAIL_STATIC / OPEN_FOR_IMPLEMENTATION_ALIGNMENT,静态审查不是程序测试；不授权修改代码
4,R05-CV04-02,CV04 V1.1 §6.1,inventoryAssetCny混合在途/仓内/已发货成本；pendingSettlementCny为累计应收,STATIC_CODE_FINDING,不满足独立分组快照,不得将其当D23/D30 snapshot
5,R05-CV04-03,CV04 V1.1 §6.2/6.4,D23日末快照、D30业务完成后快照再SYS02、snapshot与latestState分离,TECHNICAL_PROPOSAL,PROPOSED / NOT_IMPLEMENTED,不得提升为已批准精确CP顺序
6,R05-CV03-01,CV06审计报告§3.6/追踪矩阵07,CV03历史D23/D30记录是CP03_POST代理，不是OBS02/SYS02独立快照,AUDIT_SOURCE_LIMIT,代理不可替代真实快照,不得用作历史snapshot或UX fallback
7,R05-CV03-02,CV06审计报告§3.6/追踪矩阵07,历史状态点缺少独立OBS02/SYS02；10组代理状态点及30条SKU代理数据仅支持离线字段核验,AUDIT_SOURCE_LIMIT,离线核验范围,不证明真实节点触发/持久化/不可变
8,R05-CV05-01,CV06审计报告§3.6/§5.2,无snapshot时显示历史快照暂不可读取；不以latestState/CP03_POST代理替代,UX_DISPLAY_LIMIT,沿用CV05 V1.2审计记录,本轮未修改CV05文件/未执行UI测试
9,R05-CV05-02,CV06审计报告§3.6/追踪矩阵02,前端只读显示权威sellable字段/回执；不自行计算；non_sellable未知不补0,UX_DISPLAY_LIMIT,与CV04条件守卫语义兼容,XCF-02仍PROPOSAL/NOT_LOCKED/PRODUCTION_BLOCKED
10,R05-CV05-03,CV06审计报告§3.6,库存/履约/待结算分组；金额不明确只显示状态/数量；币种精度一致才汇总,UX_DISPLAY_LIMIT,只展示可核实分项,不得显示不可靠金额总计或跨币种总额

<PARSED TEXT FOR SHEET: 16 / 17 TABS
TAB NAME: A4-05_CP_BOUNDARY>

index,节点,正式规则,现有CP契约线索,CV04技术提案,未被批准原文充分定义的部分,状态
0,D23 / OBS02,D23公开观察节点；D23原日末snapshot不可变；RISK-05突出展示,CP03_PRE含保存原日末snapshot；CP03_POST为日末任务/事件后的latestState；契约未明确D23 OBS02确认/展示与snapshot的精确先后,D23日末保存snapshot并突出展示OBS02,D23 snapshot相对CP01/CP02/CP03 PRE/POST；OBS02任务触发、确认、展示与snapshot保存的精确顺序,OPEN / NEEDS_CV00_COORDINATION
1,D30 / SYS02,D30最终复核；当日业务完成后冻结，不运行D31；最终snapshot不可变,CP03_PRE/POST日末边界存在，但未明确D30 snapshot与SYS02冻结、REV01创建的精确顺序,D30业务完成后保存snapshot，再执行SYS02冻结,snapshot相对CP03_PRE、CP03_POST、SYS02冻结及REV01创建的正式先后顺序,OPEN / NEEDS_CV00_COORDINATION
2,OBS02代码差异,正式触发点为D23，不是首次交付,无批准文件允许改写D23节点,CV04建议日期触发与交付事实解耦,实现对齐需CV00协调/授权；本轮不改代码,FAIL_STATIC / OPEN_FOR_IMPLEMENTATION_ALIGNMENT
3,快照缺失fallback,无独立历史snapshot时不得用latestState或CP03_POST代理,CV03历史代理不能证明节点快照,CV05审计限制：显示历史快照暂不可读取,真实snapshot store/immutable能力尚未实现,BLOCKED / NOT_RUN

<PARSED TEXT FOR SHEET: 17 / 17 TABS
TAB NAME: CV06_TEST_ALIGNMENT>

index,原测试ID/缺陷,CV06原始预期/状态,DECISION-01后正确规则映射,本轮处理,状态
0,A402-T03,未确认/拒绝：不取消，订单/资金/库存/净GMV不变；BLOCKED,不执行取消专属状态/财务副作用；CP03继续正常FIFO，故正常FIFO可能改变订单及账务状态,保留CV06原件；列为后续测试预期澄清,OPEN / TEST_ALIGNMENT_PENDING
1,A402-T02,达到资格展示订单及取消影响，等待明确确认；NOT_RUN,只有明确确认才进入取消提交流程；未确认分支不挂起CP03,不改变CV06原测试状态,NOT_RUN
2,A402-T06,取消/FIFO并发仅一个转换成功；BLOCKED,原子互斥要求保留,不改变CV06原测试状态,BLOCKED
3,A402-T07/T08,同ID同payload幂等；同ID异payload拒绝；BLOCKED,operationId及权威持久回执要求保留,不改变CV06原测试状态,BLOCKED
4,A405-T01/T02/T03,D23/D30 snapshot及不可变性；BLOCKED,正式节点与snapshot规则保留；精确CP边界OPEN,不改变CV06原测试状态,BLOCKED
5,A405-T04,历史snapshot缺失显示暂不可读取，不用latestState/CP03_POST替代；NOT_RUN,沿用CV05展示限制,不改变CV06原测试状态,NOT_RUN
6,A405-T12/T13,客户端onHand-reserved不是权威输出；OBS02只能D23触发；静态FAIL,保留静态实现缺陷,不改变CV06原测试状态,FAIL（静态实现边界/差异）
