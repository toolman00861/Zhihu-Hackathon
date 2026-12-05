# 渡海 CROSSVEIL｜AI专项增量核查与技术改进状态说明 V1.0

- 日期：2026-12-05（UTC+8）
- 建议仓库路径：`internal/specs/exports/CROSSVEIL_AI_增量核查与技术改进状态说明_V1.0.md`
- 性质：当前代码基线的只读核查增量；不是新业务规范、审批或验收
- 本轮未修改业务代码、API、数据库、环境变量、模型配置或部署

## 1. 核查基线

- 仓库：`toolman00861/Zhihu-Hackathon`
- 分支：`main`
- 本轮核查提交：`fd8b84c4f0d906f54b5880bb66fb0f478a8633a0`

本轮读取的重点文件：
- `CROSSVEIL_APP_开发执行记录.md`
- `internal/specs/README.md`
- `lib/projection.ts`
- `app/api/rounds/[roundId]/ai-snapshot/route.ts`
- `components/workbench/module-panel.tsx`
- `components/workbench/task-form.tsx`
- `components/review-screen.tsx`
- `agent/main.py`
- `agent/schemas.py`
- `agent/graph.py`
- `agent/nodes.py`
- `agent/prompts.py`
- `agent/rag.py`
- `agent/config.py`

## 2. 规范及历史基线

1. `CROSSVEIL_AI-FINAL_审批增量_2026-12-03.md`：AI-FINAL为`PARTIALLY_APPROVED`；AI-CR01仅核心AI交互P0范围为`APPROVED`；真实模型和实际程序尚未验收。
2. `CROSSVEIL_MVP_统一产品规范_DELIVERY-V1.0.md`第8节：AI-F01知识问答、F02状态解释、F03风险说明、F04建议、F05自然语言草案、F06结果复盘；AI-P0读/解释、AI-P1建议/草案、P2自主执行禁止。
3. `CROSSVEIL_队员A_全栈与Agent开发任务书_V1.0.docx`：要求六项核心AI能力；模型只接收当前可见资料和状态；不得接触隐藏事件、未来事件、私有基准结果、其他轮次或凭证；草案必须经过引擎预览和用户明确确认。
4. CV09-OBS004/OBS005历史报告以`c3f42572cfb9fb274553e7cce4cb94bfc97e4dc3`为代码基线，保留原件。本报告是当前main的追加式核查，不覆盖历史结论。
5. 最新`CROSSVEIL_APP_开发执行记录.md`记录App侧已准备AI快照和统一命令接口；该批次`agent/`目录未修改。App Build/Lint/TypeScript/模拟回归通过不代表AI真实模型联调通过。

**资料缺口：** 本轮取得AI-FINAL审批增量和DELIVERY-V1.0第8节，但未取得`CROSSVEIL_AI-FINAL_V1.0_待审批.md`完整原文及其40项验收标准、8类P0开发工作逐条清单。CV-07应继续检索历史ZIP、原始交接包和Library原件。不得凭摘要重建；未取得前逐条映射标记`BLOCKED/UNKNOWN`，不影响先行核查当前代码。

## 3. 当前代码事实与发现

### 3.1 App侧AI可见快照已存在

`lib/projection.ts`中的`buildAiVisibleSnapshot()`已构造AI可见快照，包含：
- `contractVersion`、`roundId`、`stateVersion`、`lifecycle`
- `day`、`checkpoint`、`guideStage`
- `activeEventInstanceId`、`allowedOps`
- 当前可见财务、库存、营销、订单、任务、风险和公开事件
- `evidenceData`及结算后可用的`settlementComparison`
- 兼容旧Agent结构的`legacyAgentSimState`

快照注释明确要求剥离未触发隐藏事件脚本、其他轮次和未结算前的BASE-001私有答案。`app/api/rounds/[roundId]/ai-snapshot/route.ts`提供读取路由，并处理访客Cookie和`x-internal-token`。

### 3.2 App前端尚未接入完整AI助手

- `components/workbench/module-panel.tsx`的AI区域显示“AI模型接入暂缓 · 接口已预留”，当前主要预览快照JSON。
- `components/workbench/task-form.tsx`仍是手动操作表单和引擎预览/确认流程；本轮未发现调用Agent `/agent/draft`的接线。
- `components/review-screen.tsx`有AI复盘预留说明；快照提供`settlementComparison`不等于已经生成AI复盘。

### 3.3 Agent当前只有日报和草案入口

`agent/main.py`当前提供：
- `GET /health`
- `POST /agent/report`
- `POST /agent/draft`

`agent/graph.py`仅定义`report`和`draft`两类意图。本轮未发现通用知识问答或AI结算复盘API。

`DraftRequest`主要接收`state`和`instruction`；`SimState`配置`extra="ignore"`。新版快照中的`roundId`、`stateVersion`、`activeEventInstanceId`、`allowedOps`等字段若直接传入旧状态模型，不能假设会被保留。`legacyAgentSimState`只提供兼容字段，不能代替新版权限上下文。

### 3.4 OP07存在口径差异

App的`legacyAgentSimState.orderCap`在未设置上限时以`9999`表示；Agent提示词和`TEST_PARAMS`仍将OP07接单上限写为`0–30`。须对照批准规则和当前引擎语义核定，不得擅自选一个值作为正式口径。

### 3.5 RAG代码存在，但资料边界和实际索引状态未验证

`agent/rag.py`已有Chroma本地索引、Markdown分段导入、本地检索、知乎知识库查询和结果合并。

当前默认`ingest_repo_docs()`使用`glob("*.md")`读取来源目录顶层所有Markdown文件，未见显式文档白名单；`search_local_rag()`对集合执行相似度检索，本轮未见按文档可见级别过滤。

`internal/specs/README.md`已登记OPEN风险：`doc/`中存在隐藏事件脚本、BASE-001私有策略/结果及回归资料。该风险是代码路径风险，不代表已证实线上发生泄露。

**Demo相关处理要求：** 在导入和检索双重白名单、既有Chroma集合检查/清理及隐藏内容负向测试完成前，不得运行默认RAG导入命令，不得把RAG标为生产安全。Chroma持久化目录不在Git树中，实际开发机/部署环境索引内容为`UNKNOWN`。

### 3.6 知乎知识库和模型配置未完成真实验证

- 知乎知识库代码读取`ZHIHU_ACCESS_SECRET`和`ZHIHU_KB_ID`；环境变量存在不等于API真实连通。
- DeepSeek读取`DEEPSEEK_API_KEY`，默认模型为`deepseek-chat`；本轮没有真实模型调用证据。
- 不得将密钥写入仓库、日志或交接文件，也不需要用户提供密钥。由技术人员在运行环境核验并回报脱敏证据。

### 3.7 RAG检索结果并未在所有AI路径中形成同等知识上下文

`agent/nodes.py`会为日报和草案调用`search_rag()`；日报提示词通过`knowledgeReferences`接收检索片段，但草案提示词主要接收状态摘要和用户指令，不能仅凭调用检索就认定草案实际使用了知识库内容。当前也没有已核实的通用问答入口。

### 3.8 API认证及服务间调用需要验证

`agent/main.py`的`verify_api_key()`在`AGENT_API_KEY`未配置时会放行；`/health`不依赖该认证。App快照路由使用`x-internal-token`，Agent API使用`X-API-Key`。技术人员需核对服务端到服务端调用、密钥配置及密钥是否可能进入前端。

## 4. AI-F01至AI-F06当前观察

| 能力 | 当前代码观察 | 本轮判断 |
|---|---|---|
| AI-F01 知识问答 | 有RAG代码，未发现通用问答API/用户端入口 | `PARTIAL / NOT_INTEGRATED` |
| AI-F02 状态解释 | 日报可读取引擎指标，缺少完整上下文问答 | `PARTIAL` |
| AI-F03 风险说明 | 风险检测/日报有基础，交互式解释未验收 | `PARTIAL` |
| AI-F04 经营建议 | 日报有明日建议，当前任务节点接入未证实 | `PARTIAL` |
| AI-F05 自然语言草案 | Agent后端有`/agent/draft`，App未见接线，契约需补齐 | `PARTIAL / NOT_INTEGRATED` |
| AI-F06 结果复盘 | 有结算比较快照，无已核实AI复盘接口/输出 | `NOT_INTEGRATED` |

以上仅为本轮代码观察，不改变正式审批状态，也不代替CV-06验收。

## 5. 给技术人员的优先改进方向

### P0：先完成可信接入和数据边界

1. 为RAG导入和检索同时建立文档白名单/可见级别过滤。
2. 检查开发机和部署环境的既有Chroma索引；如有不允许内容，清理/重建并保留文件清单、哈希和验证记录。
3. 让Agent真实使用`roundId`、`stateVersion`、`activeEventInstanceId`、`allowedOps`及当前日期/CP/任务；关键字段不能被静默忽略。
4. 服务端重新读取当前轮次并校验允许操作；模型提示词不得作为唯一权限控制。
5. 对齐OP07 `9999`与`0–30`差异。
6. 核验`AI_INTERNAL_TOKEN`、`AGENT_API_KEY`及运行环境配置，确保未授权请求被拒绝、密钥不进入浏览器。

### P1：完成用户实际使用的六项AI能力

1. 在P03当前任务/事件中提供可发现的AI助手入口。
2. 接通AI-F05：自然语言输入→结构化草案→引擎预览→用户明确确认→统一命令接口→真实回执。
3. 补齐AI-F01问答并显示可追溯来源；无证据时明确说明。
4. 让AI-F02/F03/F04在决策节点可用，而非仅有日报。
5. 补齐P04只读AI复盘；不虚构原作者行为、因果或反事实。
6. 保留模型失败时的手动表单降级。

### P2：真实模型和质量验收

恢复AI-FINAL原始40项验收后逐项映射；至少覆盖正常映射、缺参澄清、非法OP拒绝、事件白名单、状态版本过期、确认前不写账、结算后只读、隐藏资料不可检索、模型超时、RAG无命中、知乎未配置、认证错误、跨轮次隔离及真实回执。未执行记录`NOT_RUN`，前置不足记录`BLOCKED`。

## 6. 仓库文档增量

本轮建议新增：
1. `internal/specs/exports/CROSSVEIL_AI_增量核查与技术改进状态说明_V1.0.md`：本报告。
2. `agent/README.md`：当前Agent API、模型/RAG环境变量、导入限制、App接口和未完成事项。

本轮建议更新：
3. `internal/specs/README.md`：追加本报告索引及当前AI核查摘要；保留既有历史基线、SHA及SEC-RAG-01记录，不覆盖原文。

不修改：
- `CROSSVEIL_APP_开发执行记录.md`：现有记录准确说明App交付范围及该批次Agent目录零改动。
- CV09-OBS004/OBS005历史原件：通过本报告追加当前main核查，不覆盖旧报告。

## 7. 结论

当前项目已具备App侧AI可见快照、统一命令提交入口、Agent日报/草案后端及本地/知乎知识检索代码；但尚未形成完整、已验证的端到端AI助手。

当前优先工作不是增加更多提示词，而是：
- 明确可供AI检索的资料范围；
- 避免隐藏事件、私有结果和回归答案进入RAG；
- 让Agent理解并遵守当前快照、事件和允许操作；
- 将后端能力接入用户实际可见的问答、草案和复盘流程；
- 通过真实模型和独立测试证据确认完成状态。

本报告是只读核查和技术改进建议，不代表AI-FINAL升级批准、正式规范变更、代码实施完成或产品验收通过。
