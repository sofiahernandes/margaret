# Codebase Structure

**Analysis Date:** 2026-12-19

## Directory Layout

```
margaret/
├── hooks/                        # IDE lifecycle hooks (SessionStart, SubagentStart, UserPromptSubmit)
│   ├── margaret-activate.js      # SessionStart: resolve mode, write flag, inject instructions
│   ├── margaret-subagent.js      # SubagentStart: re-inject persona for subagents
│   ├── margaret-mode-tracker.js  # UserPromptSubmit: track mode changes within session
│   ├── margaret-config.js        # Shared: mode resolution from env/file/default
│   ├── margaret-runtime.js       # Shared: state persistence, host detection (Claude/Codex/Qoder)
│   ├── margaret-instructions.js  # Shared: render persona rules for current mode
│   ├── claude-hooks.json         # Hook manifest for Claude Code + Codex
│   ├── copilot-hooks.json        # Hook reference for GitHub Copilot (manual wiring)
│   └── qoder-hooks.json          # Hook reference for Qoder (manual wiring)
├── skills/                       # Command skills (invoked via IDE or /margaret-ship)
│   ├── margaret/
│   │   └── SKILL.md              # Persona: principal engineer, 7-filter architecture-first approach
│   ├── margaret-scan/
│   │   └── SKILL.md              # Over-engineering audit: find bloat, dead code, unnecessary deps
│   ├── margaret-guard/
│   │   └── SKILL.md              # Security review: high-confidence exploitable findings only
│   ├── margaret-design/
│   │   └── SKILL.md              # Figma bridge: pull designs into code or generate diagrams
│   ├── margaret-preflight/
│   │   └── SKILL.md              # Run repo's own typecheck, lint, test commands
│   ├── margaret-docs/
│   │   └── SKILL.md              # Update changelog and docs to match changes
│   └── margaret-help/
│       └── SKILL.md              # Reference card for all commands and modes
├── commands/                     # Named commands (invoked via /margaret-*, lower precedence than skills)
│   ├── margaret-init.md          # Setup: detect stack, write AGENTS.md + .margaret/ context
│   ├── margaret-ship.md          # Loop: preflight → scan → guard → docs, stop at first failure
│   ├── margaret-guard.md         # Alias/detail for security guard skill
│   └── margaret-help.md          # Alias/detail for help skill
├── tests/                        # Unit tests for hooks, config, state, structure
│   ├── instructions.test.js      # margaret-instructions.js: render persona for each mode
│   ├── statusline.test.js        # margarets status line in IDE (feature flag tests)
│   ├── config.test.js            # margaret-config.js: mode resolution, path handling
│   ├── runtime.test.js           # margaret-runtime.js: state persistence, host detection
│   ├── mode-tracker.test.js      # margaret-mode-tracker.js: session mode tracking
│   ├── stack-hash.test.js        # scripts/stack-hash.js: stack change detection
│   └── uninstall.test.js         # scripts/uninstall.js: cleanup verification
├── scripts/                      # Utility scripts (repo checks, uninstall, stack hashing)
│   ├── check-structure.js        # Validate that every command/skill in plugin.yaml has a file
│   ├── check-rule-copies.js      # Validate static copies (AGENTS.md, .cursor, .windsurf, .clinerules) are in sync
│   ├── stack-hash.js             # Generate/record hash of stack for change detection
│   └── uninstall.js              # Remove margaret state from IDE config (graceful uninstall)
├── benchmarks/                   # LLM quality gates and measurement
│   ├── correctness.js            # Run LLM code against test cases: gate on correctness, not brevity
│   ├── correctness.test.js       # Tests for correctness.js
│   ├── loc.js                    # Measure lines of code (benchmark metric only)
│   ├── loc.test.js               # Tests for loc.js
│   ├── prompts.json              # Benchmark prompts (tasks for LLM to solve)
│   ├── promptfooconfig.yaml      # Benchmarking config (promptfoo integration)
│   ├── arms/                     # Reference implementations for comparison
│   │   └── caveman-SKILL.md      # Caveman persona (alternative) for A/B comparison
│   └── README.md                 # Benchmark methodology and results
├── docs/                         # Mintlify documentation (published to margaret.mintlify.site)
│   └── [documentation structure] # Rendered to https://margaret.mintlify.site
├── evals/                        # LLM evaluation tasks and rubrics (prompt engineering validation)
│   ├── margaret/
│   │   └── tasks.json            # Tasks for evaluating margaret persona
│   ├── margaret-scan/
│   │   └── tasks.json            # Tasks for evaluating scan skill
│   ├── margaret-guard/
│   │   └── tasks.json            # Tasks for evaluating guard skill
│   ├── margaret-docs/
│   │   └── tasks.json            # Tasks for evaluating docs skill
│   ├── margaret-help/
│   │   ├── tasks.json
│   │   └── RUBRIC.md             # Rubric for help skill evaluation
│   └── README.md                 # Evaluation methodology
├── .claude-plugin/               # Claude Code plugin metadata
│   ├── plugin.json               # Claude plugin manifest
│   └── marketplace.json          # Marketplace listing metadata
├── .codex-plugin/                # Codex plugin metadata
│   └── plugin.json               # Codex plugin manifest
├── .cursor/                      # Cursor IDE integration
│   └── rules/
│       └── margaret.mdc          # Cursor rules file (copy of AGENTS.md persona)
├── .windsurf/                    # Windsurf IDE integration
│   └── rules/
│       └── margaret.md           # Windsurf rules file (copy of AGENTS.md persona)
├── .clinerules/                  # Cline IDE integration
│   └── margaret.md               # Cline rules file (copy of AGENTS.md persona)
├── .github/                      # GitHub configuration
│   └── workflows/
│       └── test.yml              # CI: run npm test on push/PR
├── .planning/                    # Planning and analysis (created by gsd-map-codebase)
│   └── codebase/
│       ├── STACK.md              # Technology stack analysis
│       ├── INTEGRATIONS.md       # External API/service integrations
│       ├── ARCHITECTURE.md       # System architecture and data flow
│       └── STRUCTURE.md          # This file — directory layout and file purposes
├── package.json                  # Node.js project manifest; version, scripts, deps
├── package-lock.json             # Dependency lock (npm ci, production reproducibility)
├── plugin.yaml                   # Plugin manifest for Claude Code, Codex, Gemini
├── gemini-extension.json         # Gemini CLI extension metadata
├── docs.json                      # Mintlify docs config
├── AGENTS.md                      # Always-on context: 5-line stack summary + constraints (from /margaret-init)
├── .env.example                  # Environment variable reference (never committed with secrets)
├── README.md                      # Project overview, install, usage
├── LICENSE                        # MIT license
├── custom.css                     # Custom styling (Mintlify docs)
└── .gitignore                     # Git exclusions

```

## Directory Purposes

**`hooks/`:**
- Purpose: IDE lifecycle integration (SessionStart, SubagentStart, UserPromptSubmit events)
- Contains: JavaScript entry points that resolve mode, persist state, and inject instructions
- Key files: `margaret-activate.js` (main entry), `margaret-config.js` (shared config logic), `margaret-instructions.js` (render rules)
- Characteristics: Runs synchronously on hook trigger; timeout 5s to avoid blocking IDE

**`skills/`:**
- Purpose: Specialist command skills for specific tasks (security, bloat audit, design, etc.)
- Contains: One SKILL.md file per skill with name, description, arguments, and instructions
- Key skills: margaret (persona), margaret-scan (bloat), margaret-guard (security), margaret-design (Figma), margaret-preflight (checks), margaret-docs (changelog)
- Characteristics: Declared in plugin.yaml; allowed tools specified via YAML frontmatter; invoked standalone or via `/margaret-ship`

**`commands/`:**
- Purpose: Named multi-step commands and command aliases
- Contains: Markdown files with command flow (e.g., margaret-ship: preflight → scan → guard → docs)
- Key commands: margaret-init (setup), margaret-ship (loop), margaret-help (reference)
- Characteristics: Lower precedence than skills; documented in README and help output

**`tests/`:**
- Purpose: Unit tests for hooks, config, state persistence, and structural integrity
- Contains: JavaScript test files using Node.js built-in `node:test` module
- Coverage: Config resolution, state I/O, hook behavior, mode tracking, stack hashing
- Characteristics: Run via `npm test`; no external test frameworks

**`scripts/`:**
- Purpose: Utility scripts for repo validation, stack hashing, graceful uninstall
- Contains: check-structure.js (validate plugin.yaml entries), check-rule-copies.js (sync static files), stack-hash.js (detect stack changes), uninstall.js (cleanup)
- Characteristics: Runs in CI or on-demand; produces no output on success, errors only

**`benchmarks/`:**
- Purpose: LLM quality gates and performance measurement
- Contains: Correctness gates (runs generated code against assertions), LOC measurement, prompt engineering validation
- Key metrics: `correct` (1 = all checks pass, 0 = at least one fails); LOC (lines of code for efficiency measurement)
- Characteristics: Used to validate that "less code" is not "broken code"

**`docs/`:**
- Purpose: User-facing documentation published to margaret.mintlify.site
- Contains: Mintlify markdown structure (guides, references, API docs)
- Characteristics: Built and deployed by Mintlify; config in `docs.json`

**`evals/`:**
- Purpose: LLM evaluation tasks and rubrics (prompt engineering validation)
- Contains: Per-skill evaluation tasks (tasks.json) and rubrics (RUBRIC.md)
- Characteristics: Used to measure skill output quality; not user-facing

**IDE Integration Directories (``.cursor/`, `.windsurf/`, `.clinerules/`):**
- Purpose: Per-IDE rules file copies (Cursor, Windsurf, Cline don't support hooks natively)
- Contains: Markdown rules files (copies of AGENTS.md persona block + detail)
- Characteristics: Kept in sync by check-rule-copies.js; never edited directly
- Relationship: `AGENTS.md` is the source; Cursor/Windsurf/Cline files are copies

**Plugin Metadata Directories (`.claude-plugin/`, `.codex-plugin/`):**
- Purpose: Plugin registration metadata for Claude Code and Codex marketplaces
- Contains: Manifest (plugin.json) and marketplace listing (marketplace.json)
- Characteristics: Updated during plugin submission to marketplace

**`.github/workflows/`:**
- Purpose: CI/CD pipeline integration
- Contains: test.yml (runs `npm test` on push/PR)
- Characteristics: GitHub Actions workflow; validates structure and correctness before merge

**`.planning/codebase/`:**
- Purpose: Codebase analysis (created by gsd-map-codebase)
- Contains: STACK.md, INTEGRATIONS.md, ARCHITECTURE.md, STRUCTURE.md
- Characteristics: Read by `/gsd-plan-phase` and `/gsd-execute-phase` to understand project context

## Key File Locations

**Entry Points:**
- `hooks/margaret-activate.js` — SessionStart hook entry
- `hooks/margaret-subagent.js` — SubagentStart hook entry
- `hooks/margaret-mode-tracker.js` — UserPromptSubmit hook entry

**Configuration:**
- `plugin.yaml` — Plugin manifest (commands, skills, hooks, description)
- `.env.example` — Environment variable reference
- `.claude-plugin/plugin.json`, `.codex-plugin/plugin.json` — IDE-specific metadata

**Core Logic:**
- `hooks/margaret-config.js` — Mode resolution (env → file → default)
- `hooks/margaret-runtime.js` — State persistence, host detection
- `hooks/margaret-instructions.js` — Render persona rules for mode
- `skills/margaret/SKILL.md` — Margaret persona (principal engineer, 7-filter approach)

**Testing:**
- `tests/*.test.js` — Unit tests (config, state, hooks, tracking)
- `benchmarks/correctness.js` — Correctness gates for LLM-generated code
- `scripts/check-structure.js` — Validate plugin.yaml entries have files

## Naming Conventions

**Files:**
- Hook files: `margaret-*.js` (e.g., margaret-activate.js, margaret-config.js)
- Skill files: `SKILL.md` in `skills/margaret-*/` directory
- Command files: `margaret-*.md` in `commands/` directory
- Test files: `*.test.js` in `tests/` directory
- Scripts: `*.js` in `scripts/` directory (lowercase, hyphens)

**Directories:**
- IDE integration: `.` prefix + tool name (`.cursor`, `.windsurf`, `.clinerules`)
- Plugin metadata: `.` prefix + platform (`.claude-plugin`, `.codex-plugin`)
- Skill names: `margaret-` prefix + skill domain (margaret-scan, margaret-guard, margaret-design)
- Command names: `margaret-` prefix + command purpose (margaret-init, margaret-ship)

## Where to Add New Code

**New Skill:**
- Primary code: `skills/margaret-<name>/SKILL.md` (declare skill with YAML frontmatter + instructions)
- Entry in: `plugin.yaml` (add to `provides_skills` list)
- Tests: `tests/margaret-<name>.test.js` (if logic worth testing)
- Rules files: Sync via check-rule-copies.js if changes affect persona

**New Command:**
- Implementation: `commands/margaret-<name>.md` (markdown with flow or alias)
- Entry in: `plugin.yaml` (add to `provides_commands` list)
- Reference in: `skills/margaret-help/SKILL.md` or `commands/margaret-help.md`

**New Hook:**
- Implementation: `hooks/margaret-<event>.js` (Node.js script for IDE event)
- Entry in: `plugin.yaml` (add to `provides_hooks` list) + `hooks/claude-hooks.json` (hook definition)
- Shared utilities: Extract to `margaret-runtime.js` or `margaret-config.js` if reusable
- Tests: `tests/<event>.test.js`

**New Test or Validation:**
- Unit tests: `tests/component.test.js` (uses Node.js `node:test` + `assert/strict`)
- Scripts (repo checks): `scripts/check-*.js` (runs in CI, produces no output on success)
- Benchmarks: `benchmarks/metric.js` + `benchmarks/metric.test.js`

**IDE Rules File (Cursor, Windsurf, Cline):**
- Do not edit directly — these are copies of `AGENTS.md`
- Update `AGENTS.md` block (between `<!-- margaret:start -->` and `<!-- margaret:end -->`)
- Run check-rule-copies.js to sync `.cursor/rules/margaret.mdc`, `.windsurf/rules/margaret.md`, `.clinerules/margaret.md`

**Documentation:**
- User-facing docs: `docs/` (Mintlify structure, published to margaret.mintlify.site)
- Repo-level docs: `README.md`, `LICENSE`
- Project context: `AGENTS.md` (5-line summary + constraints, managed by `/margaret-init`)

## Special Directories

**`hooks/`:**
- Purpose: IDE event handlers
- Generated: No (hand-written)
- Committed: Yes
- Characteristics: Runs on every session start (5-second timeout); must not block IDE

**`skills/`:**
- Purpose: Specialist command implementations
- Generated: No (hand-written)
- Committed: Yes
- Characteristics: Declared in plugin.yaml; each skill is standalone and reusable

**`commands/`:**
- Purpose: Named multi-step workflows
- Generated: No (hand-written)
- Committed: Yes
- Characteristics: Lower precedence than skills; documented in help

**`tests/`:**
- Purpose: Automated validation
- Generated: No (hand-written)
- Committed: Yes
- Characteristics: Run via `npm test` in CI; no external dependencies (Node.js built-in only)

**`.margaret/` (repo-specific, created by `/margaret-init`):**
- Purpose: Per-repo context (stack.md, conventions.md)
- Generated: Yes (by margaret-init command)
- Committed: Yes (after user review and approval)
- Characteristics: Regenerated on re-run of margaret-init; fenced so user prose outside fences survives

**`AGENTS.md` (repo-specific, created by `/margaret-init`):**
- Purpose: Always-on context (5-line stack summary + constraints)
- Generated: Yes (by margaret-init command)
- Committed: Yes
- Characteristics: Fenced block; user prose outside fences survives regeneration

**`benchmarks/` and `evals/`:**
- Purpose: LLM quality measurement and evaluation
- Generated: Partially (evals/*/tasks.json may be generated from templates)
- Committed: Yes
- Characteristics: Not user-facing; used for prompt engineering validation

**IDE rules copies (`.cursor/`, `.windsurf/`, `.clinerules/`):**
- Purpose: IDE-specific persona distribution (for IDEs without hook support)
- Generated: No (hand-written as copies of AGENTS.md block)
- Committed: Yes
- Characteristics: Kept in sync by check-rule-copies.js; source is AGENTS.md

---

*Structure analysis: 2026-12-19*
