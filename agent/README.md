# CROSSVEIL Agent｜开发与联调说明

- 版本：V1.0
- 日期：2026-12-05
- 性质：当前代码说明与联调状态，不是新业务规范
- 状态：`DRAFT / ENGINEERING_REFERENCE`
- 本文件依据当前仓库只读核查编写。真实部署环境、密钥、Chroma持久化目录及线上调用结果未由本文件验证。

## 1. 当前API

| Method | Path | 用途 | 当前状态 |
|---|---|---|---|
| GET | `/health` | 模型和RAG配置状态 | 代码存在；线上访问控制待核 |
| POST | `/agent/report` | 根据当前模拟状态生成日报 | 代码存在；真实模型和线上联调未证实 |
| POST | `/agent/draft` | 自然语言指令映射为OP草案 | 代码存在；App接线和新版快照契约待完成 |

当前`agent/graph.py`只定义`report`和`draft`两类意图。本轮未发现通用知识问答或AI结算复盘API。

## 2. 模型配置

`agent/config.py`读取：
- `DEEPSEEK_API_KEY`
- `DEEPSEEK_BASE_URL`（默认`https://api.deepseek.com`）
- `DEEPSEEK_MODEL`（默认`deepseek-chat`）

密钥不得写入Git、Library报告、日志或前端代码。配置读取成功不等于真实模型调用通过。

## 3. API认证

`agent/main.py`读取`AGENT_API_KEY`并检查`X-API-Key`。当前代码在环境变量未设置时会放行请求，因此部署环境必须核实该配置。

`/health`当前不依赖`verify_api_key`。应核验健康检查的访问范围和返回字段。

App AI快照路由使用`x-internal-token`。`AI_INTERNAL_TOKEN`和`AGENT_API_KEY`是不同链路的配置名，必须明确服务端调用架构和职责，不能把密钥下发到浏览器。

## 4. 当前请求契约

`DraftRequest`主要接收`state`和`instruction`。`SimState`使用`extra="ignore"`，不能假设`roundId`、`stateVersion`、`activeEventInstanceId`和`allowedOps`等额外字段会被保留。

App当前快照同时提供新版字段和`legacyAgentSimState`。兼容旧结构不能代替新版权限约束。联调必须明确字段传输、服务端验证和重新读取当前状态的策略。

App兼容状态在未设置接单上限时以`9999`表示；Agent提示词/TEST参数仍使用`0–30`限制。须对照已批准规则和当前引擎语义核定，不得自行选取。

## 5. RAG与知识库

### 本地Chroma

- 默认持久化目录：`agent/data/chroma`
- 默认来源目录：仓库`doc/`
- 当前导入逻辑：读取来源目录顶层所有`*.md`
- 切分：按Markdown标题分段
- 检索：本地Chroma相似度查询

**安全闸门：当前默认导入函数未见显式文档白名单。完成导入和检索双重白名单、既有索引检查/清理及隐藏资料负向测试前，不得运行默认导入命令或将RAG投入生产。**

仓库`internal/specs/README.md`已登记OPEN风险：`doc/`中含内部隐藏事件、BASE-001私有结果和回归资料。该风险是代码路径风险，实际Chroma内容尚未核实。

### 知乎外部知识库

代码读取：
- `ZHIHU_ACCESS_SECRET`
- `ZHIHU_KB_ID`

代码能判断环境变量是否存在并发起查询，但配置存在不代表知识库真实连通、资料正确或检索质量合格。不得在报告中暴露密钥。

### RAG在模型上下文中的使用

- 日报路径：检索片段会作为`knowledgeReferences`进入日报提示词。
- 草案路径：当前草案提示词主要使用状态摘要和用户指令；不能仅因路由调用`search_rag()`就认定检索内容实际进入草案模型上下文。
- 通用知识问答：本轮未发现独立问答入口。

## 6. App侧对接接口

App侧当前提供：
- `GET /api/rounds/{roundId}/ai-snapshot`
- `POST /api/rounds/{roundId}/commands`

AI快照包括`roundId`、`stateVersion`、当前日期/CP、公开事件、`activeEventInstanceId`、`allowedOps`、可见财务库存营销订单风险、公开证据及结算后比较数据。

正确链路应为：

1. App可信层读取当前可见快照。
2. Agent只生成问答、解释、建议、澄清或结构化草案。
3. 服务端重新校验当前轮次、状态版本、事件和允许操作。
4. 引擎执行预览，不写入经营账本。
5. 用户通过产品确认操作明确确认。
6. 统一命令接口提交并返回真实回执。
7. 状态变化后旧草案和旧确认失效。

聊天文字“我确认”不得视为交易确认。Agent不得直接写经营状态、任务、现金、库存或订单。

## 7. 当前未完成/待验证

- App工作台AI区域仍显示模型接入暂缓，当前主要用于预览快照JSON。
- 手动草案表单未证明已调用`/agent/draft`。
- 当前未发现通用知识问答API。
- 当前未发现AI结算复盘API。
- 新版快照字段与旧Agent状态模型尚需完成契约接线。
- `allowedOps`和事件上下文尚未证明由Agent验证器强制执行。
- OP07的9999与0–30口径差异待核。
- Chroma实际索引内容、部署环境和历史导入残留为`UNKNOWN`。
- 知乎知识库环境配置和真实查询为`UNKNOWN`。
- DeepSeek真实模型配置和端到端调用为`NOT_RUN`。
- AI-FINAL完整40项验收须从原始文件恢复，不得根据摘要重建。

## 8. 技术实施前置顺序

1. 完成RAG文档白名单、现有索引检查/清理和隐藏资料负向测试。
2. 对齐App快照与Agent请求契约，并强制服务端权限/状态校验。
3. 核对API认证、模型和知乎知识库运行环境。
4. 接通P03用户端问答和自然语言草案。
5. 接通P04只读AI复盘。
6. 按恢复的AI-FINAL验收标准执行真实模型及端到端测试。

未执行测试记录`NOT_RUN`；环境或资料不足记录`BLOCKED/UNKNOWN`。本文不授权代码修改、部署或规范变更。
