# External Integrations

**Analysis Date:** 2026-12-19

## APIs & External Services

**Claude API (via Claude Code):**
- Used for: Session-based LLM instruction injection via hooks
- SDK/Client: Native hook system (no package required)
- Auth: Claude Code config (`~/.claude`)

**Anthropic API:**
- Used for: Benchmark correctness testing
- SDK/Client: Direct HTTP (via node.js, details in benchmarks)
- Auth: `ANTHROPIC_API_KEY` environment variable
- Purpose: Runs LLM-generated code against test cases for quality gates

## IDE/Editor Integrations

**Claude Code:**
- Hook points: `SessionStart`, `SubagentStart`, `UserPromptSubmit`
- State storage: `~/.claude/.margaret-active` (mode flag)
- Config discovery: `CLAUDE_CONFIG_DIR` env var or `~/.claude`

**Codex:**
- Hook points: Same as Claude Code (via shared schema)
- State storage: `$PLUGIN_DATA/margaret/` (Codex plugin runtime)

**Gemini CLI:**
- No hook system; uses `AGENTS.md` as always-on context
- Installation: `gemini extensions install <repo-url>`

**GitHub Copilot:**
- Hook reference schema in `hooks/copilot-hooks.json`
- State storage: `$COPILOT_PLUGIN_DATA/margaret/`
- Requires manual wiring by user

**Cursor IDE:**
- Rules file: `.cursor/rules/margaret.mdc`
- Requires manual installation to `.cursor/` directory

**Windsurf IDE:**
- Rules file: `.windsurf/rules/margaret.md`
- Requires manual installation to `.windsurf/` directory

**Cline (Claude in Editor):**
- Rules file: `.clinerules/margaret.md`
- Requires manual installation to `.clinerules/` directory

**Qoder:**
- Hook reference schema in `hooks/qoder-hooks.json`
- State directory: `~/.qoder/` (when `QODER_SESSION_ID` set)
- Mode persistence: Session-specific via `QODER_SESSION_ID`

## Data Storage

**Local Filesystem Only:**
- Mode persistence: `~/.config/margaret/config.json` (macOS/Linux) or `%APPDATA%\margaret\config.json` (Windows)
- Claude config: `~/.claude/.margaret-active` (mode flag file)
- IDE-specific state: Plugin data directories per IDE
- Repository context: `.margaret/` directory (stack.md, conventions.md)

**No Cloud/Remote Storage:**
- All configuration and state stored locally

## Configuration & Persistence

**Config File Resolution Order:**
1. Environment variable: `MARGARET_DEFAULT_MODE`
2. File: `$XDG_CONFIG_HOME/margaret/config.json`
3. File (fallback macOS/Linux): `~/.config/margaret/config.json`
4. File (fallback Windows): `%APPDATA%\margaret\config.json`
5. Default: `full` mode

**Config File Structure:**
```json
{
  "defaultMode": "full|lean|max|off"
}
```

## Monitoring & Observability

**Error Tracking:**
- None detected (silent failure on hooks, errors reported to stdout)

**Logs:**
- Hook output written to stdout/stderr
- Benchmarks log execution via `console.log`
- Test output via Node.js test runner

## CI/CD & Deployment

**Hosting:**
- Distributed as GitHub repository (self-hosted)
- Registered via plugin marketplaces (Claude Code, Codex, Gemini)

**CI Pipeline:**
- GitHub Actions: `.github/workflows/test.yml`
- Local test runner: `npm test`
  - Unit tests: `node --test tests/*.test.js`
  - Structure validation: `node scripts/check-structure.js`
  - Rules consistency check: `node scripts/check-rule-copies.js`

## Plugin Marketplaces

**Claude Code Marketplace:**
- Registry: Claude Code plugin marketplace
- Installation: `/plugin marketplace add <repo>` then `/plugin install margaret@margaret`
- Metadata: `.claude-plugin/marketplace.json`, `.claude-plugin/plugin.json`

**Codex Marketplace:**
- Installation: `codex plugin marketplace add <repo>` then `codex plugin add margaret@margaret`
- Metadata: `.codex-plugin/plugin.json`

**Gemini CLI:**
- Installation: `gemini extensions install <repo-url>`
- Metadata: `gemini-extension.json`

**Documentation:**
- Published at: https://margaret.mintlify.site (Mintlify)
- Docs config: `docs.json`

## Webhooks & Callbacks

**Incoming:**
- None (stateless plugin)

**Outgoing:**
- None (read-only operations on host IDE config)

## Cross-Tool State

**Session Persistence:**
- `SessionStart` hook: Writes mode flag and injects instructions
- `SubagentStart` hook: Re-injects persona for subagents
- `UserPromptSubmit` hook: Tracks mode changes within session

---

*Integration audit: 2026-12-19*
