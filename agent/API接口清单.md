# Agent 后端接口清单

更新日期：2026-12-04  
代码基线：以仓库当前 `main` 分支为准；本文按 `agent/main.py`、`agent/schemas.py`、`agent/rag.py` 等现有代码核对。

## 0. 当前架构与接入状态

- Agent 是独立 FastAPI 服务，入口为 `agent.main:app`，默认监听 `8000` 端口。
- 工作流由 LangGraph 组织，当前提供经营日报和自然语言操作草案两个业务端点。
- 当前仓库没有 `app/api/agent/[...path]/route.ts`，前端尚未通过 Next.js 服务端代理调用 Agent。
- 当前经营工作台主要通过 `lib/sim.ts` 在前端执行确定性模拟；`components/sim-provider.tsx` 使用浏览器 `sessionStorage` 保存当前会话状态。Agent API 与前端模拟引擎目前是独立能力，不能将“后端接口存在”描述成“前端已经完成 AI 接入”。
- 根目录 `Dockerfile` 用于 Next.js 前端；`agent/Dockerfile` 用于独立 Agent 服务。仓库当前没有根目录 `docker-compose.yml`。
- 本文描述代码接口，不代表真实模型密钥、知乎知识库权限、RAG 数据已配置，也不代表接口已通过运行测试或生产验收。

## 1. 服务与鉴权

| 项目 | 当前实现 |
|---|---|
| FastAPI 入口 | `agent.main:app` |
| 本地启动 | `python -m uvicorn agent.main:app --host 127.0.0.1 --port 8000` |
| 健康检查 | `GET /health`，不要求 API Key |
| 业务鉴权 | `AGENT_API_KEY` 非空时，`POST /agent/report` 和 `POST /agent/draft` 必须提供 `X-API-Key` |
| 未配置 API Key | 当前代码不执行业务 API Key 校验；仅适合受控本地开发，不应将无鉴权业务接口直接暴露到公网 |
| CORS | `AGENT_CORS_ORIGINS` 逗号分隔；默认允许 localhost / 127.0.0.1 的 3000、3100、8080 端口；不允许 credentials |
| 允许方法 / 请求头 | `GET, POST, OPTIONS`；`Content-Type, X-API-Key` |
| 请求追踪 | 每个请求响应包含 `X-Request-Id`；服务端记录方法、路径、状态码和耗时 |

## 2. GET /health

返回服务、模型配置和知识库配置状态。

响应结构：

| 字段 | 说明 |
|---|---|
| `ok` | 健康检查接口成功返回时为 true |
| `model.provider` | 当前为 `deepseek` |
| `model.name` | `DEEPSEEK_MODEL`，默认 `deepseek-chat` |
| `model.baseUrl` | `DEEPSEEK_BASE_URL`，默认 `https://api.deepseek.com` |
| `model.configured` | 仅表示是否读取到非空 `DEEPSEEK_API_KEY`，不代表远端调用已验证成功 |
| `rag.chroma` | 本地 Chroma 的目录、集合、文档数量及 ready 状态 |
| `rag.zhihu` | 知乎知识库配置状态、知识库数量和缓存 TTL |

注意：`rag.zhihu.status = ready` 仅表示 `ZHIHU_ACCESS_SECRET` 与至少一个 `ZHIHU_KB_ID` 均已配置；不代表权限、远端 API 或检索结果已完成实测。Chroma 的 `ready` 取决于集合文档数量大于 0。

## 3. POST /agent/report

生成经营日报。

### 请求体

直接传入完整的 `SimState` JSON（字段与前端 `lib/sim.ts` 对齐，后端由 `agent/schemas.py` 的 Pydantic 模型镜像校验）。

### 响应字段

| 字段 | 说明 |
|---|---|
| `dataLabel` | 固定为「TEST-V1 测试数据」 |
| `day` / `settled` | 当前模拟日 / 是否已结算 |
| `mode` | `llm` 或 `fallback_template` |
| `degraded` / `degradeReason` | 是否降级及原因 |
| `model` | 当前模型名称 |
| `markdown` | 日报正文 |
| `metrics` | 从传入模拟状态确定性提取的经营指标 |
| `risks` | 风险列表，含 code、level、title、detail、source |
| `sources` | 来源标记，可包含引擎数据、知识库、知乎或推测 |
| `warnings` | 处理过程中的警告 |

### 降级行为

- 未配置 `DEEPSEEK_API_KEY`：返回引擎模板日报，`mode=fallback_template`、`degraded=true`。
- 模型调用失败或返回空内容：同样降级为引擎模板日报，并在 `degradeReason` 中说明原因。
- 报告中的经营指标由引擎状态提取；模型用于组织文本，不应被视为经营计算引擎。

## 4. POST /agent/draft

将自然语言操作指令转换为结构化经营草案。

### 请求体

```json
{
  "state": {
    "...": "完整 SimState"
  },
  "instruction": "首购每个色号200支"
}
```

- `state` 为完整 `SimState`。
- `instruction` 最长 1000 字。
- 请求校验兼容 `state`、`simState`、`sim_state` 三种状态字段名称。

### 响应字段

| 字段 | 说明 |
|---|---|
| `ok` | 是否生成可用草案 |
| `dataLabel` | 固定为「TEST-V1 测试数据」 |
| `draft` | OP01–OP08 之一的结构化草案；无草案时为 null |
| `previewText` / `previewLines` | 草案预览文案 |
| `reason` | 拒绝、冲突或降级原因 |
| `clarify` | 需要用户补充信息时的追问 |
| `sources` | 参考来源 |
| `mode` | `llm`、`degraded` 或 `rejected` |
| `degraded` / `model` / `warnings` | 降级状态、模型名称和警告 |

### OP 范围

当前 Schema 允许 OP01–OP08：首次采购、追加采购、首次营销、调整预算、暂停推广、调整推广色号、调整接单上限、保持现状。草案必须通过后端结构和数值校验。

### 执行边界

- Agent 只返回草案和预览，不直接扣款、不修改模拟状态、不推进模拟时间、不创建订单。
- 真实状态变更必须由调用方在用户确认后执行。
- 当前仓库前端尚未调用该端点；前端现有手动操作仍由本地 `lib/sim.ts` 处理。
- 未配置模型 Key 时，自然语言解析返回降级结果，不编造可执行草案；与当前状态冲突时可返回 rejected。

## 5. 知识检索

Agent 的 RAG 代码包含两路检索：

1. **本地 Chroma**：默认读取仓库 `doc/*.md`，按 Markdown 标题分块并写入本地持久化集合；默认目录为 `agent/data/chroma`，集合名为 `crossveil_docs`。嵌入由代码内的本地 hash embedding 实现，不依赖远端 embedding API。
2. **知乎知识库**：配置 `ZHIHU_ACCESS_SECRET` 和逗号分隔的 `ZHIHU_KB_ID` 后，代码会尝试调用知乎知识库检索接口；结果缓存 TTL 为 600 秒。

可用命令（在仓库根目录执行）：

```bash
python -m agent.rag ingest
python -m agent.rag query "采购规则" --top-k 4
python -m agent.rag query "采购规则" --top-k 4 --include-zhihu
```

说明：`--include-zhihu` 仅在相关配置存在且远端访问可用时产生知乎结果。环境变量存在不等于知乎 API 权限和真实检索已经验证。容器环境还需单独提供知识文档和持久化 Chroma 数据；当前 Agent Dockerfile 不会自动打包仓库根目录的 `doc/`。

## 6. 环境变量

见 `agent/.env.example`。当前代码读取：

| 变量 | 用途 |
|---|---|
| `DEEPSEEK_API_KEY` | DeepSeek API Key；缺失时日报降级、自然语言草案拒绝/降级 |
| `DEEPSEEK_BASE_URL` | 模型 API Base URL，默认 `https://api.deepseek.com` |
| `DEEPSEEK_MODEL` | 模型名称，默认 `deepseek-chat` |
| `CHROMA_PERSIST_DIR` | 本地 Chroma 持久化目录 |
| `CHROMA_COLLECTION` | Chroma 集合名称 |
| `ZHIHU_ACCESS_SECRET` | 知乎知识库访问凭证 |
| `ZHIHU_KB_ID` | 知乎知识库 ID，可用逗号分隔多个 |
| `AGENT_API_KEY` | 可选业务接口鉴权；非空时保护两个 POST 端点 |
| `AGENT_CORS_ORIGINS` | 可选 CORS 来源白名单 |
| `AGENT_LOG_LEVEL` | 日志级别，默认 INFO |

严禁将真实 API Key、访问凭证、个人令牌或 `agent/.env` 提交到 Git。

## 7. 本地启动

在仓库根目录执行：

```bash
python -m pip install -r agent/requirements.txt
cp agent/.env.example agent/.env
python -m uvicorn agent.main:app --host 127.0.0.1 --port 8000
```

Windows PowerShell 复制环境模板可使用：

```powershell
Copy-Item agent/.env.example agent/.env
```

随后访问 `http://127.0.0.1:8000/health`。如果配置了非空 `AGENT_API_KEY`，调用业务 POST 端点时必须添加 `X-API-Key` 请求头。

## 8. 当前未完成项

- Next.js 前端到 Agent 的代理路由和 UI 调用尚未出现在当前仓库树中。
- 前后端状态同步、用户确认后的统一执行链尚未完成代码接入。
- Zhihu 知识库真实权限与远端检索结果需在凭证和授权具备后单独验证。
- 本地 Chroma 数据是否已导入、容器中的 RAG 文档挂载及持久化需按实际部署环境检查。
- 本文件是代码接口说明，不是构建通过、接口实测、独立审计或正式验收报告。
