# 渡海 CROSSVEIL

知乎黑客松项目：以真实商业经验为基础，将经营决策转化为可参与、可观察状态变化并可复盘的模拟体验。

> **当前代码状态说明**：本仓库包含 Next.js 前端模拟 Demo 与独立 FastAPI / LangGraph Agent 服务。Agent API 已有独立接口实现；前端当前仍以本地确定性模拟引擎为主，尚未完成与 Agent API 的服务端代理及 UI 联调。请勿将代码存在等同于功能已完成或通过验收。

## 技术组成

| 模块 | 路径 | 当前职责 |
|---|---|---|
| Web 前端 | 根目录、`app/`、`components/` | Next.js 16 / React 19 页面与交互 |
| 模拟引擎 | `lib/sim.ts`、`lib/test-params.ts` | 当前浏览器端确定性经营状态、规则和测试参数 |
| Agent API | `agent/main.py` | FastAPI 服务入口 |
| Agent 工作流 | `agent/graph.py`、`agent/nodes.py` | LangGraph 日报与自然语言草案流程 |
| 规则校验 | `agent/schemas.py`、`agent/validators.py` | Pydantic 状态/草案结构与校验 |
| 知识检索 | `agent/rag.py` | 本地 Chroma 与可选知乎知识库检索 |
| 技术文档 | `agent/API接口清单.md` | 按当前代码核对的 API 说明 |

## 本地运行前端

要求：Node.js 22（与根目录 Dockerfile 的运行环境保持一致）。

```bash
npm ci
npm run dev
```

默认开发地址：`http://localhost:3000`。

常用脚本：

```bash
npm run build
npm run start
npm run lint
```

## 本地运行 Agent

要求：Python 3.12（与 `agent/Dockerfile` 保持一致）。

```bash
python -m pip install -r agent/requirements.txt
cp agent/.env.example agent/.env
python -m uvicorn agent.main:app --host 127.0.0.1 --port 8000
```

Windows PowerShell 复制环境模板：

```powershell
Copy-Item agent/.env.example agent/.env
```

健康检查：`http://127.0.0.1:8000/health`。

Agent 端点和请求/响应结构见 [Agent 后端接口清单](agent/API接口清单.md)。

## 环境变量与凭证

- 将实际凭证写入本地 `agent/.env`，不要填写到 `.env.example`。
- 不要提交 `.env`、API Key、知乎 Access Secret、Cookie、Token 或任何个人凭证。
- 如果 Agent 部署到可被外部访问的网络，必须设置强随机 `AGENT_API_KEY`，并把 `AGENT_CORS_ORIGINS` 收窄到明确可信的来源。当前代码在 `AGENT_API_KEY` 为空时不对业务 POST 端点进行 API Key 校验。
- `/health` 的模型 `configured` 只表示环境变量非空，不代表远端模型调用已成功；知乎知识库配置状态也不等于权限及实际检索已通过验证。

## 模拟数据披露

当前 Demo 中的经营参数属于 `TEST-V1 测试数据`，仅用于研发和模拟推演，不代表真实供应商报价、真实卖家历史、真实收益预测或已验证的跨境经营可行性。

## 当前实现边界

- 前端模拟状态目前保存在浏览器 `sessionStorage`；当前代码未建立持久化业务数据库。
- Agent 服务可独立提供经营日报和自然语言草案接口；草案本身不直接修改经营状态。
- 当前仓库尚未包含 Next.js 到 Agent 的代理路由、前端 Agent 调用 UI 或根目录 `docker-compose.yml`。
- 本地 Chroma 知识库需要显式执行 ingest；部署时还需规划知识文档输入和持久化目录。
- 具体实现、测试、部署与验收状态以实际代码、运行记录及独立测试报告为准，不以本 README 的描述替代验收。

## 项目协作

提交代码前请先读取当前 `main` 分支和相关任务说明。涉及正式业务规则、核心参数、隐藏测试/基准策略或已批准规范的变更，不得通过普通代码提交静默改变；应保留原始依据并按项目审批和变更流程处理。


## 内部研发规范与追踪资料

内部资料统一保存在 `internal/specs/`，避免隐藏事件、基准策略及回归答案进入用户端或 Agent 知识检索。该目录由 `.dockerignore` 排除，不会进入前端 Docker build context，也不属于 Agent 默认的 `doc/*.md` 本地 RAG 输入目录。

资料索引：[`internal/specs/README.md`](internal/specs/README.md)。DOCX/XLSX 当前提供可检索文本导出；原始二进制文件仍以 Library 原件及 SHA-256 登记为准。归档不改变任何审批、锁定或测试状态。
