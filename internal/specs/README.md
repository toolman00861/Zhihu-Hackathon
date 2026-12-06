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


## Demo 最小可交付专项 — 对外技术文件 V1.3（2026-12-06）

| 文件 | 用途 | 状态 |
|---|---|---|
| \`exports/CROSSVEIL_DEMO_MINIMUM_DELIVERY_DISPATCH_V1.3.md\` | 面向研发团队的唯一正式派发通知 | ACTIVE / CURRENT |
| \`exports/CROSSVEIL_DEMO_MINIMUM_DELIVERY_TASKBOOK_V1.3.md\` | 面向研发团队的详细技术任务书及验收要求 | ACTIVE / CURRENT |
| \`exports/CROSSVEIL_DEMO_EXISTING_WORK_SUMMARY_V1.0.md\` | 已有功能及前期核查摘要，避免重复开发 | REFERENCE |
| \`exports/CROSSVEIL_DEMO_KNOWN_RISKS_AND_TEST_BOUNDARIES_V1.0.md\` | 已知技术风险、未完成测试及执行边界 | REFERENCE |

V1.3沿用任务编号\`CROSSVEIL-DEMO-DELIVERY-001\`，不创建重复任务。V1.0、V1.1和V1.2保留为历史版本；研发团队当前只需阅读和执行V1.3及上述两份中性技术摘要。

本组文件包含研发团队执行本专项所需的产品目标、现有代码、技术风险、执行限制及验收要求。两份技术摘要用于提供必要的既有工作结论和风险信息。



## TECH-ISSUE-001 WP01/WP02 UNKNOWN_OUTCOME safety implementation — 2026-12-06

| 文件 | 用途 | 状态 |
|---|---|---|
| `exports/CV00_TECH-ISSUE-001_WP01-WP02_UNKNOWN_OUTCOME_SAFETY_IMPLEMENTATION_DISPATCH_V1.0.md` | 技术团队正式派发通知 | ACTIVE / AUTHORIZED |
| `exports/CV00_TECH-ISSUE-001_WP01-WP02_UNKNOWN_OUTCOME_SAFETY_IMPLEMENTATION_TASKBOOK_V1.0.md` | WP01/WP02代码范围、实施闸门、测试矩阵、禁止事项及CV-06验收要求 | ACTIVE / AUTHORIZED |
| `exports/CV00_TECH-ISSUE-001_WP01-WP02_UNKNOWN_OUTCOME_SAFETY_SHA256_V1.0.txt` | 派发文件SHA-256清单 | REFERENCE |
| `exports/issue-001-wp01-wp02-support/` | R01集中整合、CV-06审计、CV-04技术设计、CV-02业务边界、CV-05 UX映射等工程参考文本 | REFERENCE |

本组任务仅覆盖WP01/WP02，不覆盖WP03–WP08，不改变A4规则。技术候选schema/API仅可在独立分支和隔离测试数据库验证，未经CV-00复核及必要A4审批不得合并或部署。CV-03财务库存不变量报告原件继续以Library为准：`/渡海/TECH-ISSUE-001/CV03-P0-REMEDIATION-R01-WP02/`，检索词 `CV03_R01_WP02财务库存副作用不变量复核报告_V1.0`。

Support目录内的报告为工程检索用文本副本；Library原件仍是项目资料来源基准。除非另有逐字节SHA核验记录，不将这些副本描述为与Library原件BYTE_IDENTICAL。以上仅增加项目文档，不修改应用代码、API、schema、数据库或部署。


- `exports/CV00_TECH-ISSUE-001_WP01-WP02_UNKNOWN_OUTCOME_LIBRARY_INDEX_V1.0.md` — Library目录、GitHub Issue #8、支持文件及当前收件状态索引（ACTIVE / TRACKING）。

- `exports/CV00_TECH-ISSUE-001_WP01-WP02_UNKNOWN_OUTCOME_LIBRARY_INDEX_V1.1.md` — 当前派发、Library位置、支持材料和GitHub Issue #8的最新索引（CURRENT；V1.0保留历史）。
