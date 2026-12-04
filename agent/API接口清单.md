# Agent 后端接口清单

部署形态：独立服务。FastAPI 单独进程（默认 8000 端口），前端不直连后端，由 Next 服务端代理转发（`app/api/agent/[...path]/route.ts`，目标地址环境变量 `AGENT_URL`，默认 `http://127.0.0.1:8000`），所有 Key 只在后端。也可以用根目录 `docker-compose.yml` 一起起。

鉴权：可选。服务端设置 `AGENT_API_KEY` 后，业务接口需带请求头 `X-API-Key`；未设置时不校验（本地开发用）。

## GET /health

健康检查，返回模型配置状态与两路知识库状态（本地 Chroma、知乎知识库是否已配置、片段数、缓存 TTL）。

## POST /agent/report

经营日报。请求体直接传前端引擎的完整 `SimState` JSON（字段与 `lib/sim.ts` 一致，后端用 Pydantic 镜像校验）。

响应主要字段：

| 字段 | 说明 |
|---|---|
| dataLabel | 固定「TEST-V1 测试数据」 |
| day / settled | 当前天数 / 是否已结算 |
| mode | llm（模型生成）或 fallback_template（无 Key 时纯引擎模板） |
| degraded / degradeReason | 是否降级及原因 |
| markdown | 日报正文（Markdown） |
| metrics | 引擎指标（资金、库存、订单等，直读状态算出） |
| risks | 风险项列表（code/title/detail） |
| sources | 来源标记：kind 为 引擎数据 / 知识库 / 知乎，附摘录 |

## POST /agent/draft

自然语言指令转经营草案。请求体：

```json
{ "state": { "...SimState": "..." }, "instruction": "首购每个色号200支" }
```

`state` 也兼容键名 `simState` / `sim_state`；`instruction` 最长 1000 字。

响应主要字段：

| 字段 | 说明 |
|---|---|
| ok | 是否生成可执行草案 |
| draft | 结构化草案（op 为 OP01–OP08，与前端 Draft 联合类型一致），无草案时为 null |
| previewText / previewLines | 确定性预览文案（数量/金额/到货日等） |
| reason | 拒绝或降级原因（如与当前阶段冲突） |
| clarify | 指令含糊时的追问文案 |
| sources | 来源标记（同上） |
| mode | llm / degraded / rejected |
| degraded | 是否降级 |

说明：后端只生成草案并做服务端镜像校验，真正扣款/改数仍由前端 `previewDraft` + `confirmDraft` 在用户确认后执行；未配置模型 Key 时返回 degraded，不编造草案。

## 环境变量（见 agent/.env.example）

| 变量 | 说明 |
|---|---|
| DEEPSEEK_API_KEY | 模型 Key，缺失时日报降级模板、草案降级拒绝 |
| DEEPSEEK_MODEL | 默认 deepseek-chat |
| ZHIHU_ACCESS_SECRET | 知乎开放平台 Access Secret（知识库检索），缺失时只用本地库 |
| ZHIHU_KB_ID | 知乎知识库 ID（逗号分隔可多个） |
| AGENT_API_KEY | 可选，业务接口鉴权 |
| AGENT_CORS_ORIGINS | 可选，跨域白名单 |
