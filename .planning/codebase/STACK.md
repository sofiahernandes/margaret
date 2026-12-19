# Technology Stack

**Analysis Date:** 2026-12-19

## Languages

**Primary:**
- JavaScript (Node.js) - Runtime for hooks, scripts, and configuration
- Markdown - Documentation and skill specifications

**Secondary:**
- YAML - Plugin configuration (`plugin.yaml`)
- JSON - Configuration files and plugin definitions

## Runtime

**Environment:**
- Node.js 18+ (inferred from hook script usage and binary execution)
- Runs on macOS, Linux, Windows (platform-agnostic detection in config resolution)

**Package Manager:**
- npm (inferred from `package-lock.json`)
- Lockfile: Present (`package-lock.json`)

## Frameworks

**Core:**
- Node.js built-in test framework (`node:test`) - Testing framework
- Node.js built-in assertion library (`node:assert/strict`) - Assertion library

**Build/Dev:**
- No build tool detected (pure Node.js scripts, no bundler or compiler)
- Native OS commands (bash/zsh via Bash tool integration)

## Key Dependencies

**Testing:**
- Node.js built-in `node:test` module - Test runner
- No external test framework (uses standard library)

**Command Execution:**
- Node.js `child_process` (built-in) - Subprocess execution for hook runtime
- Node.js `fs` (built-in) - File system operations
- Node.js `path` (built-in) - Path utilities

**Environment & Config:**
- Node.js `os` (built-in) - OS detection and home directory resolution
- Node.js `process` (built-in) - Environment variable and argument parsing

## Configuration

**Environment:**
- `MARGARET_DEFAULT_MODE` - Persona mode (off/lean/full/max)
- `CLAUDE_CONFIG_DIR` - Claude Code config directory override (defaults to `~/.claude`)
- `XDG_CONFIG_HOME` - Linux/macOS config root (overrides default `~/.config`)
- `APPDATA` - Windows config root fallback
- `ANTHROPIC_API_KEY` - Benchmark test API access
- `COPILOT_PLUGIN_DATA` - GitHub Copilot plugin state directory
- `PLUGIN_DATA` - Codex plugin state directory
- `QODER_SESSION_ID` - Qoder session identifier
- `MARGARET_SUBAGENT_MATCHER` - Regex for subagent mode auto-expansion
- `MARGARET_CORRECTNESS_TIMEOUT_MS` - Benchmark timeout (default 30s)

**Build:**
- No build tool configuration detected
- Scripts run directly via `node` CLI

**Plugin Configuration:**
- `plugin.yaml` - Declarative plugin manifest (Claude Code, Codex, Gemini)
- `.claude-plugin/plugin.json` - Claude Code plugin metadata
- `.codex-plugin/plugin.json` - Codex plugin metadata
- `gemini-extension.json` - Gemini CLI extension metadata
- `.cursor/rules/margaret.mdc` - Cursor IDE rules file
- `.windsurf/rules/margaret.md` - Windsurf IDE rules file
- `.clinerules/margaret.md` - Cline IDE rules file
- `hooks/copilot-hooks.json` - GitHub Copilot hook reference
- `hooks/qoder-hooks.json` - Qoder hook reference

## Platform Requirements

**Development:**
- Node.js 18+ on PATH
- Git (for detecting repository root and comparing branches)
- Bash/zsh shell (for hook execution)
- Access to claude/copilot/codex/gemini/cursor/windsurf/cline configuration directories

**Production:**
- Runs as a plugin in: Claude Code, Codex, Gemini CLI, Cursor, Windsurf, Cline, GitHub Copilot, Qoder
- Cross-platform: macOS, Linux, Windows
- No external service dependencies (stateless plugin)

---

*Stack analysis: 2026-12-19*
