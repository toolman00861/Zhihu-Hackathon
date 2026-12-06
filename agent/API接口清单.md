# Crossveil Agent 服务接口清单

更新日期：2026-12-06
服务地址（公网）：`https://crossveil.evorive.cloud/agent-api/`
本地直连（服务器本机）：`http://127.0.0.1:8000/`
部署形态：独立 FastAPI 服务（systemd `crossveil-agent`），与 Next.js 前端分离；前端经 `/api/agent/*` 服务端代理转发，浏览器不接触密钥。

## 鉴权

- 业务接口（report / draft / suggest / review / ask）必须带请求头：`X-API-Key: b3b6b58d01b4f61b60e20712c6fb305360896121f388fb08`
- Key 存放在服务器 `/opt/crossveil/agent.env` 的 `AGENT_API_KEY` 一行，由部署方私下分发，不进 Git、不进前端代码。
- 无 Key 或 Key 错误返回 `401`。
- `GET /health` 免鉴权。

## 通用约定

- 请求/响应均为 JSON；所有响应带 `dataLabel: "TEST-V1 测试数据"`。
- `state` 字段传 App 快照的 `legacyAgentSimState`（旧 Agent 状态结构）；也兼容裸 SimState、`{state, report}`、`simState`/`sim_state` 等包装写法。
- `snapshot` 为可选快照上下文（见下），不带时与旧版行为一致。
- 模型：DeepSeek（默认 `deepseek-chat`）；`DEEPSEEK_MODEL_REPORT` / `DEEPSEEK_MODEL_DRAFT` 可分别覆盖日报类与草案类模型，未设置时回落 `DEEPSEEK_MODEL`。无模型或模型失败时自动降级（`mode` 字段标明），不编造数字。
- Agent 只生成报告/草案/建议/回答，不写经营状态；执行必须走引擎 preview/confirm 与 App 统一命令接口，用户明确确认后才提交。

### snapshot（可选）

```json
{
  "roundId": "轮次ID",
  "stateVersion": 7,
  "activeEventInstanceId": "当前事件实例ID或null",
  "allowedOps": ["OP02", "OP04(仅减预算)", "OP07(仅设或降上限)", "OP08(独占)"],
  "checkpoint": "CP01",
  "day": 3
}
```

- `allowedOps` 语义与 `lib/projection.ts` 的 `buildAiVisibleSnapshot()` 一致；带此字段时服务端强制校验：草案 OP 不在允许集直接拒绝并返回允许清单；`OP04(仅减预算)` 要求新预算小于当前总预算；`OP07(仅设或降上限)` 要求 cap 非 null 且不高于当前上限（当前不限时任意有限 cap 合法）；空列表表示当前不允许任何操作。
- draft / suggest / ask 响应回显 `stateVersion`、`roundId`，调用方据此识别过期草案。

### 来源标注 SourceRef

```json
{"kind": "引擎数据 | 知识库 | 知乎 | 推测", "source": "来源名", "excerpt": "可选摘录"}
```

本地知识库仅索引白名单文档（第一阶段设计文档），检索层同步过滤；知乎知识库双路合并（额度 500/天，10 分钟缓存，失败降级本地）。

## 接口

### GET /health

健康检查，免鉴权。

响应：`{ok, model: {provider, name, baseUrl, configured, reportModel, draftModel}, rag: {chroma: {ready, documentCount, ...}, zhihu: {status, configured, kbCount, cacheTtlSeconds}}}`

### POST /agent/report — 经营日报

请求：`{state, snapshot?}`（也兼容裸 SimState）

响应主要字段：`day, settled, mode (llm|fallback_template), degraded, degradeReason, model, markdown, metrics, risks[], sources[], warnings[]`

### POST /agent/draft — 自然语言指令转 OP 草案

请求：`{state, instruction (≤1000字), snapshot?}`

响应主要字段：`ok, draft, previewText, previewLines[], reason, clarify, sources[], mode (llm|degraded|rejected), degraded, model, warnings[], stateVersion, roundId`
- 指令模糊时 `clarify` 给出澄清问题，`draft` 为 null。
- 与当前状态冲突或不在 allowedOps 内时 `ok=false`，`reason` 说明原因。

draft 结构（OP01–OP08）：
- OP01/OP02 采购：`{op, qty: {"01": n, "02": n, "03": n}}`
- OP03 营销：`{op, channel, budget, focus: ["01", ...]}`
- OP04 调预算：`{op, budget, resume}`
- OP05 暂停推广：`{op}`
- OP06 调推广重点：`{op, focus: ["01", ...]}`
- OP07 接单上限：`{op, cap}`，cap 为 null 表示不限，或 0–10000 整数（与引擎一致；state 中 orderCap=9999 按不限处理）
- OP08 保持现状：`{op}`

### POST /agent/suggest — 纠错建议

请求：`{state, snapshot?}`

响应主要字段：`ok, suggestions: [{riskCode, title, detail, draft, previewText, previewLines[]}], sources[], mode (rules|llm), degraded, stateVersion, roundId`
- 每条建议自带已校验草案，确认执行仍走引擎流程。

### POST /agent/review — 结算复盘

请求：裸 SimState（须已结算，未结算返回 ok=false）

响应主要字段：`ok, markdown, metrics, sources[], mode (llm|fallback_template|rejected), degraded, degradeReason, reason, model, warnings[]`

### POST /agent/ask — 通用问答（只读）

请求：`{state, question (≤1000字), snapshot?}`

响应主要字段：`ok, answer, sources[], mode (llm|fallback_template|degraded|rejected), degraded, degradeReason, model, warnings[], stateVersion, roundId`
- 回答只依据状态指标与双路 RAG，结论标注来源；无证据时明确说明资料不足；编造金额会被溯源校验拦截并降级。

## 环境变量（服务器 agent.env）

| 变量 | 说明 |
|---|---|
| DEEPSEEK_API_KEY | 模型密钥（必填，服务端） |
| DEEPSEEK_MODEL | 默认模型（deepseek-chat） |
| DEEPSEEK_MODEL_REPORT / DEEPSEEK_MODEL_DRAFT | 可选分工模型，未设回落默认 |
| DEEPSEEK_BASE_URL | 默认 https://api.deepseek.com（OpenAI 兼容端点可换） |
| AGENT_API_KEY | 业务接口鉴权 Key（公网部署必填） |
| AGENT_CORS_ORIGINS | 允许的跨域来源（逗号分隔） |
| ZHIHU_ACCESS_SECRET / ZHIHU_KB_ID | 知乎知识库（服务端） |
| CHROMA_PERSIST_DIR / CHROMA_COLLECTION | 本地向量库（默认 agent/data/chroma、crossveil_docs） |

## 调用示例

```bash
curl -X POST https://crossveil.evorive.cloud/agent-api/agent/draft \
  -H "Content-Type: application/json" \
  -H "b3b6b58d01b4f61b60e20712c6fb305360896121f388fb08" \
  -d '{"state": <legacyAgentSimState>, "instruction": "首购每个色号200支", "snapshot": {"stateVersion": 7, "allowedOps": ["OP01"]}}'
```

## 已验证状态（2026-12-06）

- 公网：health 200；无 Key 业务接口 401；带 Key 五个接口 200；allowedOps 拦截、OP07 不限、ask 来源标注实测通过。
- 契约测试：`agent/tests/test_contract.py` 共 19 项，本地与服务器均通过（`python -m unittest discover -s agent/tests`）。
- 未测：完整 30 天带 Agent 对局、多模态、ECS 重启自启实测。
