# CROSSVEIL internal specification archive

**Repository path:** `internal/specs/`  
**Purpose:** searchable internal source references for engineering alignment.  
**Security boundary:** internal-only; excluded from the frontend Docker build by `.dockerignore`; not placed under `doc/`, the Agent's default local RAG ingestion directory.

## Source and archive register

| Source file | Repository copy | Representation | Original bytes | SHA-256 | Source |
|---|---|---|---:|---|---|
| `CROSSVEIL_MVP_统一产品规范_DELIVERY-V1.0.md` | same filename under this folder | Original Markdown text | 21,160 | `4e73593741aee9291c3a5d86df7ef19e75d7e6f9aa701f775733c2bbeca76f38` | `turn387file1` |
| `CROSSVEIL_MVP_经营计算说明_DELIVERY-V1.0.md` | same filename under this folder | Original Markdown text | 16,240 | `762244afa5ed97d7170b0b96e421378c086dea30afb2e045317db8e3a12e3ae2` | `turn387file0` |
| `CROSSVEIL_产品功能与页面体验需求说明_V1.0.docx` | `exports/CROSSVEIL_产品功能与页面体验需求说明_V1.0_TEXT-EXPORT.md` | Extracted text; DOCX binary not embedded | 49,747 | `68bccd10fcaab8dd4bd1f87d9e8a0d86a1420fb57485598921ab20b68f34a1f1` | `turn387file6` |
| `CROSSVEIL_队员A_全栈与Agent开发任务书_V1.0.docx` | `exports/CROSSVEIL_队员A_全栈与Agent开发任务书_V1.0_TEXT-EXPORT.md` | Extracted text; DOCX binary not embedded | 44,780 | `81228df05b18826a92b871e5041244cfb6be792ca557b322b2c05ad782b37674` | `turn387file7` |
| `CV02_TECH-ISSUE-001_A4规则追踪矩阵_V1.2.xlsx` | `exports/CV02_TECH-ISSUE-001_A4规则追踪矩阵_V1.2_TEXT-EXPORT.md` | Extracted sheet text; XLSX binary not embedded | 51,548 | `f83dbc3174a72828458e83b55b2dfba93aea217e6776e4766d97864859400f25` | `turn387file3` |
| `CV04_TECH-ISSUE-001_WP与GL实施状态矩阵_V1.2.xlsx` | `exports/CV04_TECH-ISSUE-001_WP与GL实施状态矩阵_V1.2_TEXT-EXPORT.md` | Extracted sheet text; XLSX binary not embedded | 43,611 | `b1b4a906aa43ee085699a1962842f6ca0dd15765c63145c77d065c2858a4848b` | `turn388file6` |

## Version and approval protection

- The two DELIVERY-V1.0 Markdown files are copied without changing their contents. Their existing PENDING / partially approved states remain unchanged.
- Product requirements and Team A task book are V1.0 source materials; this archive does not approve additional requirements or alter A4 decisions.
- CV-02 V1.2 retains its recorded `CV00_REVIEW_PENDING / NOT_LOCKED` status and original A4 decision statuses.
- CV-04 V1.2 retains its recorded static-review and implementation classifications. `STATIC_REVIEW_COMPLETE` is not a product test pass; program acceptance remains `NOT_RUN`.
- CV-02 workbook has 17 sheets; CV-04 workbook has 15 sheets. The repository exports preserve extracted sheet text, not original workbook features.
- Original DOCX/XLSX binary files remain in their Library source records. The GitHub copies are searchable text exports because the available GitHub file-write route accepts UTF-8 text; they are not byte-identical originals.

## Code baseline note

The repository HEAD immediately before this archive commit is `e3ca4a082d1c8c82234997103181a324c0afc397`. The preceding three commits updated documentation only. CV-04 V1.2 static-review evidence remains tied to its historical code baseline `main@77676e21f957`; this archive does not silently refresh or rewrite that evidence.

## RAG and deployment boundary

- Do not copy these files into `doc/` or the Agent's Chroma ingestion directory.
- Current default Agent ingestion scans only top-level `doc/*.md`; this internal folder is outside that path.
- `/internal/` is excluded from the frontend Docker build context.
- Any future exposure of these internal materials to the Agent must be separately authorized and filtered against hidden events, BASE-001 private results, and regression answers.


## Open security risk — Agent local RAG ingestion

**Status:** OPEN / NEEDS CV-04 REVIEW. This is a code-path finding, not proof that hidden data has already been exposed.

Evidence from the current repository:
- `agent/rag.py` sets its default source directory to repository `doc/`.
- `ingest_repo_docs()` selects every top-level `*.md` file in that directory; there is no document allowlist or visibility classification in the inspected implementation.
- `search_rag()` queries local Chroma, and the Agent nodes pass retrieved chunks into report/draft prompts.
- The existing `doc/CROSSVEIL_八项核心技术问题最终解决方案副本.md` and `doc/CROSSVEIL_开工缺口与八项技术方案对照.md` contain internal event scripts, BASE-001 strategy/result material, and regression details.
- The approved Team A task book prohibits exposing hidden event scripts, future event details, and private BASE results to the model.

**Unknown:** whether a Chroma collection has already been populated with these files in any local or deployed environment. The Chroma data directory is not part of the Git tree, so this sync cannot verify its contents.

**Required CV-04 follow-up:** implement an explicit safe-document allowlist for both ingestion and retrieval; inspect/rebuild any existing Chroma collection so previously ingested internal chunks cannot still be returned; add a test proving hidden event/BASE content is not included in model context. Until this is resolved, do not run the default `python -m agent.rag ingest` or treat local RAG as safe for production AI context.

The six files added under `internal/specs/` are outside `doc/` and are explicitly excluded from the frontend Docker build. This does not by itself remediate the pre-existing `doc/*.md` ingestion risk.


## AI integration delta — 2026-12-05

- Current App mainline exposes a redacted AI-visible snapshot and a unified command-confirmation endpoint. The latest App development record states that the `agent/` directory was unchanged in that delivery; App build/lint/type/simulation checks do not constitute AI model acceptance.
- The Agent currently exposes `/health`, `/agent/report`, and `/agent/draft`. The current frontend AI panel is a snapshot preview/placeholder; user-facing Q&A, natural-language draft wiring, and AI settlement review remain unverified or not integrated.
- The current snapshot contains `roundId`, `stateVersion`, `activeEventInstanceId`, `allowedOps`, public state, and `legacyAgentSimState`. Critical context must not be silently discarded by the legacy Agent schema.
- The existing RAG security risk remains OPEN. Do not run default ingestion until document allowlisting, existing Chroma inspection/cleanup, and negative tests for hidden event/BASE material are complete.
- Actual Chroma contents, deployed Zhihu knowledge-base connectivity, and real model invocation remain UNKNOWN/NOT_RUN until supported by runtime evidence.
- AI capability status and the recommended engineering work packages are recorded in `exports/CROSSVEIL_AI_增量核查与技术改进状态说明_V1.0.md`.
- Agent API, environment configuration, current contract limitations, and integration sequence are recorded in `../agent/README.md`.

This is an append-only engineering status note, not a change to AI-FINAL approval, business rules, formal parameters, or acceptance status.


## Demo 最小可交付专项 — 2026-12-06

| 文件 | 用途 | 状态 |
|---|---|---|
| exports/CV00_CROSSVEIL_DEMO_MINIMUM_DELIVERY_DISPATCH_V1.0.md | CV-00 正式派发令；说明目标、责任、优先级、必读文件、禁止事项及回执要求 | RELEASED_FOR_EXECUTION |
| exports/CV00_CROSSVEIL_DEMO_MINIMUM_DELIVERY_TASKBOOK_V1.0.md | 详细技术任务书；AI 最小闭环、五路线展示、UX/KPI、部署隔离、测试验收与交付标准 | RELEASED_FOR_EXECUTION |

本专项为用户明确要求的 Demo 限时交付执行轨道，不修改正式业务规则、参数或 AI-FINAL 审批状态，不替代 TECH-ISSUE-001 和宪章优化主线。两个文件仅为工程派发资料，不得导入 Agent 默认 RAG 知识库。


## Demo 最小可交付专项 — V1.1修订（2026-12-06）

| 文件 | 用途 | 状态 |
|---|---|---|
| `exports/CV00_CROSSVEIL_DEMO_MINIMUM_DELIVERY_DISPATCH_V1.1.md` | 同一任务编号的修订派发令；已被V1.2补充修订 | SUPERSEDED_BY_V1.2 |
| `exports/CV00_CROSSVEIL_DEMO_MINIMUM_DELIVERY_TASKBOOK_V1.1.md` | 已完成R01成果边界、AI草案安全链、五路线去重、OPEN-24 KPI限制、Demo交付分级和原Demo保护；后由V1.2补充UNKNOWN风险 | SUPERSEDED_BY_V1.2 |
| `exports/CV00_ISSUE_R01四专业集中整合报告_V1.0.md` | CV-02/03/04/05 R01已完成成果及CV-00跨专业整合 | REFERENCE_COPY |
| `exports/CV06_ISSUE_R01增量独立审计报告_V1.0.md` | CV-06 R01独立审计发现；保留FAIL/BLOCKED/OPEN/NOT_RUN | REFERENCE_COPY |

**版本说明：** V1.1沿用任务编号 `CROSSVEIL-DEMO-DELIVERY-001`，不创建重复任务。V1.1修订并取代V1.0的当前执行效力；V1.0保留为历史版本。R01报告为从项目Library读取后上传的可检索文本副本，不声明与Library原件BYTE_IDENTICAL。

**边界说明：** 本Demo专项不重复执行CV-02/03/04/05 R01已完成的分析，不实施CV-04尚未批准的WP02状态机提案，不修复或关闭CV-06 R01发现的ISSUE P0问题，不确定OPEN-24 KPI口径，不修改原有经营引擎、命令/回执事务或数据库schema。

## Demo 最小可交付专项 — V1.2安全边界补充修订（2026-12-06）

| 文件 | 用途 | 状态 |
|---|---|---|
| `exports/CV00_CROSSVEIL_DEMO_MINIMUM_DELIVERY_DISPATCH_V1.2.md` | 当前正式派发依据；在V1.1基础上补充UNKNOWN_OUTCOME运行风险保护 | ACTIVE / CURRENT |
| `exports/CV00_CROSSVEIL_DEMO_MINIMUM_DELIVERY_TASKBOOK_V1.2.md` | 当前详细技术任务书；明确正常成功路径范围、禁止故障注入及意外UNKNOWN时的停止步骤 | ACTIVE / CURRENT |

V1.2沿用原任务编号`CROSSVEIL-DEMO-DELIVERY-001`，不创建新任务。V1.0和V1.1保留为历史版本；当前执行只使用V1.2。