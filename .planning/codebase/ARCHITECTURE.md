<!-- refreshed: 2026-12-19 -->
# Architecture

**Analysis Date:** 2026-12-19

## System Overview

Margaret is a cross-IDE plugin that operates at three layers: hook activation, skill dispatch, and tool execution. The system activates on IDE session start, maintains persistent mode state, injects behavioral instructions, and routes user commands to specialized skills.

```text
┌──────────────────────────────────────────────────────────────────────────┐
│                          IDE Hosts                                        │
│  Claude Code · Codex · Gemini · Cursor · Windsurf · Cline · Copilot    │
└───────────┬──────────────────────────────────────────────────────────────┘
            │
            ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                      Hook System (Activation)                             │
│  ┌────────────────────┐ ┌─────────────────────┐ ┌──────────────────┐   │
│  │  SessionStart      │ │  SubagentStart      │ │ UserPromptSubmit  │   │
│  │  margaret-activate │ │  margaret-subagent  │ │ margaret-modetrk  │   │
│  └────────────────────┘ └─────────────────────┘ └──────────────────┘   │
└───────────┬──────────────────────────────────────────────────────────────┘
            │
            ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                    Configuration & State Layer                            │
│  ┌────────────────┐ ┌──────────────┐ ┌─────────────────────────────┐   │
│  │  Config Mgmt   │ │ Mode Persist │ │  Instructions Resolver      │   │
│  │  margaret-cfg  │ │  margaret-rt │ │  margaret-instructions      │   │
│  └────────────────┘ └──────────────┘ └─────────────────────────────┘   │
└───────────┬──────────────────────────────────────────────────────────────┘
            │
            ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                      Commands & Skills Layer                              │
│  ┌────────────┐ ┌──────────────┐ ┌───────────┐ ┌─────────────────┐    │
│  │ /margaret  │ │ /margaret-   │ │/margaret- │ │  /margaret-   │    │
│  │ (persona)  │ │  ship (loop) │ │guard      │ │  scan         │    │
│  └────────────┘ └──────────────┘ │(security) │ │ (bloat audit) │    │
│  ┌────────────┐ ┌──────────────┐ └───────────┘ └─────────────────┘    │
│  │/margaret-  │ │/margaret-    │ ┌──────────────┐ ┌──────────────┐    │
│  │ design     │ │ init (setup) │ │/margaret-help│ │/margaret-   │    │
│  │(Figma)     │ │              │ │              │ │ review      │    │
│  └────────────┘ └──────────────┘ └──────────────┘ └──────────────┘    │
└───────────┬──────────────────────────────────────────────────────────────┘
            │
            ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                      Underlying Tool Actions                              │
│  Bash · Git · LStat · Read · Glob · Grep · Edit · Write · Node.js       │
└──────────────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| **Hook Activation** | Listen to IDE lifecycle events (session start, subagent dispatch, user input) and trigger mode injection | `hooks/margaret-activate.js`, `hooks/margaret-subagent.js`, `hooks/margaret-mode-tracker.js` |
| **Config Resolution** | Determine runtime mode from env var, file, or default; resolve platform-specific paths | `hooks/margaret-config.js` |
| **State Management** | Persist mode flag, track active/inactive state across sessions | `hooks/margaret-runtime.js` |
| **Instructions Injection** | Generate and emit Margaret persona rules appropriate to current mode | `hooks/margaret-instructions.js` |
| **Margaret Persona** | Principal-engineer mindset: plan structure first, build smallest solution | `skills/margaret/SKILL.md` |
| **Over-Engineering Scan** | Audit codebase for bloat, dead code, unnecessary abstractions | `skills/margaret-scan/SKILL.md` |
| **Security Guard** | High-confidence exploitable security findings in diffs | `skills/margaret-guard/SKILL.md` |
| **Design Bridge** | Figma integration: pull designs into code or generate new diagrams | `skills/margaret-design/SKILL.md` |
| **Preflight Checks** | Run repo's own typecheck, lint, test commands | `skills/margaret-preflight/SKILL.md` |
| **Docs Synchronizer** | Update changelog and docs to match recent changes | `skills/margaret-docs/SKILL.md` |
| **Repo Initialization** | Detect stack, write two-tier context (AGENTS.md + .margaret/) | `commands/margaret-init.md` |
| **Ship Command Loop** | Sequential checks: preflight → scan → guard → docs, stops on first failure | `commands/margaret-ship.md` |
| **Help & Reference** | Reference card for all commands and modes | `commands/margaret-help.md` |
| **Test Validation** | Unit tests for hooks, config, mode persistence; structural checks | `tests/*.test.js` |
| **Benchmark Suite** | Correctness gates (runs LLM-generated code against assertions); LOC measurement | `benchmarks/correctness.js`, `benchmarks/loc.js` |

## Pattern Overview

**Overall:** Hook-driven, mode-aware, stateless plugin with two-tier configuration context (AGENTS.md always-on, .margaret/ on-demand).

**Key Characteristics:**
- **Hook-based lifecycle** — Plugin activates on IDE SessionStart, SubagentStart, UserPromptSubmit; no polling
- **Persistent mode state** — `~/.config/margaret/config.json` survives session restarts; session-only override via `/margaret lean|full|max`
- **Two-tier context** — Minimal always-on `AGENTS.md` block (5 lines max) + detailed `.margaret/` files loaded by specific commands
- **Reusable skills** — Seven independent skills (margaret, scan, guard, design, preflight, docs, help) callable standalone or sequenced via `/margaret-ship`
- **Multi-IDE support** — Hooks for Claude Code + Codex (native); rules files for Cursor/Windsurf/Cline; reference schemas for Copilot/Qoder
- **Lazy detection** — `/margaret-init` runs once per repo, regenerates strictly between fences, never touches user prose outside fences

## Layers

**Hook Layer:**
- Purpose: IDE lifecycle integration
- Location: `hooks/margaret-*.js`
- Contains: Activation logic, config resolution, state management, instruction injection
- Depends on: Node.js stdlib (fs, path, os, process, child_process)
- Used by: IDE host (via plugin.yaml manifest)

**Configuration Layer:**
- Purpose: Mode resolution, platform detection, instruction generation
- Location: `hooks/margaret-config.js`, `hooks/margaret-instructions.js`, `hooks/margaret-runtime.js`
- Contains: Config file parsing, env var detection, platform checks, persona rules rendering
- Depends on: Hook layer (config) + markdown templates
- Used by: Hook layer

**Command/Skill Layer:**
- Purpose: User-facing commands and specialized skills
- Location: `commands/*.md`, `skills/*/SKILL.md`
- Contains: Skill declarations, arguments, instructions, tool constraints
- Depends on: IDE host tool access (Bash, Git, Read, Write, etc.)
- Used by: IDE host (via `/margaret` command or skill invocation)

**Testing & Validation:**
- Purpose: Correctness gates and structure checks
- Location: `tests/*.test.js`, `benchmarks/*.js`, `scripts/*.js`
- Contains: Unit tests (config, state, hooks), benchmark correctness gates, structural validators
- Depends on: Node.js test framework (built-in), filesystem access
- Used by: CI/CD pipeline and developers (via `npm test`)

## Data Flow

### Primary Request Path (Session Start)

1. IDE session starts → fires `SessionStart` hook (`hooks/margaret-activate.js:1-39`)
2. Config resolver checks: env var → file → default (`hooks/margaret-config.js:70-105`)
3. Mode written to flag file (`hooks/margaret-runtime.js` setMode)
4. Margaret instructions generated for the mode (`hooks/margaret-instructions.js`)
5. Instructions emitted via hook stdout → IDE loads as SessionStart context
6. User can now invoke `/margaret`, `/margaret-ship`, `/margaret-scan`, etc.

### Command Invocation (e.g., `/margaret-ship`)

1. User types `/margaret-ship`
2. IDE dispatches to skill with allowed tool set (Bash, Git, Read, Write, Glob, Grep, etc.)
3. Skill runs sequentially: `margaret-preflight` → `margaret-scan` → `margaret-guard` → `margaret-docs`
4. Each step reports findings; first failure stops loop, offers fix, re-runs that step
5. User commits or continues

### Subagent Dispatch

1. Subagent spawned → fires `SubagentStart` hook (`hooks/margaret-subagent.js`)
2. Mode checked: if `MARGARET_SUBAGENT_MATCHER` regex matches subagent name, re-inject Margaret persona
3. Prevents subagent from losing persona context between agent boundaries

## Key Abstractions

**Persona Mode:**
- Enum: off, lean, full, max (+ review for session-only)
- Purpose: Controls strictness of lean-code filtering (lean=mention alternatives, full=apply filters, max=question scope)
- Examples: `skills/margaret/SKILL.md` intensity levels

**Two-Tier Context:**
- **Tier 1** (always-on): `AGENTS.md` block (~5 lines) with stack summary and damage-prevention constraints
- **Tier 2** (on-demand): `.margaret/stack.md`, `.margaret/conventions.md` with full detection results
- Purpose: Minimize context budget while keeping essential constraints always available

**Command Loop (Ship):**
- Sequence: preflight → scan → guard → docs
- Purpose: Take a change through all checks in one invocation
- Pattern: Run step, report findings, stop if failure, offer fix, re-run step, continue
- Exit: Success (all pass) or first failure with actionable fix

## Entry Points

**SessionStart Hook:**
- Location: `hooks/margaret-activate.js`
- Triggers: IDE session starts (every session)
- Responsibilities: Resolve mode, write flag, inject instructions

**SubagentStart Hook:**
- Location: `hooks/margaret-subagent.js`
- Triggers: Subagent spawned
- Responsibilities: Check matcher, re-inject persona if matched

**UserPromptSubmit Hook:**
- Location: `hooks/margaret-mode-tracker.js`
- Triggers: User submits a prompt
- Responsibilities: Track mode changes ("stop margaret", `/margaret lean`, etc.)

**Commands:**
- `/margaret [mode]` — Persona switch (session-only)
- `/margaret-ship` — Full loop
- `/margaret-scan` — Bloat audit
- `/margaret-guard` — Security review
- `/margaret-design` — Figma bridge
- `/margaret-init` — Repo setup
- `/margaret-help` — Reference
- `/margaret-review` — Hidden session-mode complexity hunt

## Architectural Constraints

- **Multi-IDE abstraction** — Plugin shape is different per IDE (hooks for Claude/Codex, rules files for others); abstraction level is the markdown skill/command file, which is host-agnostic
- **No external state** — All state local; no cloud sync, no server backend
- **Stateless per-turn** — Each command run is independent; mode is the only persistent state
- **Lazy initialization** — `/margaret-init` is idempotent and re-runnable; never breaks user prose outside fences
- **Hook timeout** — 5-second timeout on hooks prevents plugin from blocking IDE; silent fail on timeout
- **UTF-8 BOM handling** — Config parser strips Windows UTF-8 BOM (common on Windows-saved JSON)

## Anti-Patterns

### Tight Coupling Between Hooks and Skills

**What happens:** Hooks inject instructions that specific skills depend on; skill modifications require hook changes.
**Why it's wrong:** Breaks when skills are called outside hook context (direct skill invocation, different IDE).
**Do this instead:** Skills are self-contained; hooks amplify but do not define persona. Persona rules live in `skills/margaret/SKILL.md`, not `hooks/margaret-instructions.js`. Instructions layer merely renders the SKILL.md content, nothing more.

### Mode State Shared Across Repository Boundaries

**What happens:** `~/.config/margaret/config.json` is global; mode set in one repo affects all repos.
**Why it's wrong:** Repository context is different per repo; forcing one mode across all repos loses project-specific constraints.
**Do this instead:** Per-repo override via `.margaret/config.json` or `MARGARET_DEFAULT_MODE` env var set in repo shell profile. Session `/margaret` commands remain global-scoped.

### Context Duplication Between Tier 1 and Tier 2

**What happens:** Facts in `AGENTS.md` are also in `.margaret/stack.md`, and they drift.
**Why it's wrong:** One source of truth is violated; a stale AGENTS.md blocks a task while fresh .margaret/ data exists.
**Do this instead:** AGENTS.md contains only the stack summary and damage-prevention constraints (5 lines max). Everything else goes in `.margaret/`. If the repo has existing convention docs (CLAUDE.md, docs/), link to them, don't copy.

## Error Handling

**Strategy:** Silent fail on hooks (non-critical), fail-fast on skills (user-facing).

**Patterns:**
- Hooks write state to best-effort flag files; IO errors don't block hook exit
- Stdout writes use try-catch; EPIPE errors (closed pipe at exit) suppressed
- Skills report findings and exit cleanly; a command returns findings to user, not exceptions
- Tests use `assert/strict` for hard correctness requirements; test failures are intentional, expected outcomes

## Cross-Cutting Concerns

**Logging:** No centralized logger; hooks and skills emit to stdout/stderr. Tests use Node.js test runner output.

**Validation:** 
- Mode validation: `normalizeMode()` checks enum against `RUNTIME_MODES`; `normalizePersistedMode()` allows `review` for session-only
- Deactivation command: `isDeactivationCommand()` matches exact phrase "stop margaret" / "normal mode", case-insensitive, trailing punctuation stripped
- Path validation: Config paths built from `os.homedir()`, `process.env.XDG_CONFIG_HOME`, platform checks; never user input

**Authentication:** None (stateless plugin; reads IDE config, writes to user's local directories)

---

*Architecture analysis: 2026-12-19*
