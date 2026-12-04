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
