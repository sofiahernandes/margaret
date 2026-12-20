#!/usr/bin/env node
// Shared Margaret instruction builder for Claude hooks.

const fs = require("fs");
const path = require("path");
const {
  DEFAULT_MODE,
  normalizeMode,
  normalizePersistedMode,
} = require("./margaret-config");

const SKILL_PATH = path.join(__dirname, "..", "skills", "margaret", "SKILL.md");
const SCAN_SKILL_PATH = path.join(
  __dirname,
  "..",
  "skills",
  "margaret-scan",
  "SKILL.md",
);

// review is a hidden session mode, not a skill file: /margaret-review is the
// only way in — there is no phrase detection and no skill description to
// trigger on, and `/margaret review` is not a valid form (the tracker only
// accepts lean/full/max/off as args). It switches the persona for the rest
// of the session, same as /margaret lean|full|max, so it holds across turns
// and propagates into subagents via margaret-subagent.js. Kept out of
// skills/ on purpose — margaret-scan already owns the user-facing
// over-engineering-scan skill; this is only the ambient ruleset that keeps
// review framing alive turn-to-turn once the mode is switched on.
const INDEPENDENT_MODES = new Set(["review"]);

// review mode wraps the margaret-scan standard instead of restating it. The
// preamble is the only part that is mode-specific: the skill is a one-shot
// pass, the mode is the same standard held across turns.
const REVIEW_PREAMBLE =
  "You are reviewing, not building. Every reply in this mode is a scan for " +
  "unearned complexity — not a rewrite, not a fix, not new code.\n\n" +
  "The standard below is `margaret-scan`'s, applied as a persistent mode " +
  "rather than a single pass: it holds across turns and propagates into " +
  "subagents. Scope each reply to whatever the user is asking about — the " +
  "skill's git-diff scoping applies when they ask about the current change, " +
  "not to every turn.\n\n" +
  'Revert with `/margaret full`, "stop margaret", or "normal mode".\n\n' +
  "---\n\n";

function filterSkillBodyForMode(body, mode) {
  const effectiveMode = normalizeMode(mode) || DEFAULT_MODE;
  const withoutFrontmatter = String(body || "").replace(
    /^---[\s\S]*?---\s*/,
    "",
  );

  // Only the intensity table rows and worked examples are mode-specific, and
  // both are keyed by a mode name (lean/full/max). A bullet whose label is
  // not a mode — e.g. "No unrequested abstractions: ..." — is a normal rule
  // and must be kept verbatim.
  return withoutFrontmatter
    .split(/\r?\n/)
    .filter((line) => {
      const tableLabel = line.match(/^\|\s*\*\*(.+?)\*\*\s*\|/);
      if (tableLabel) {
        const labelMode = normalizeMode(tableLabel[1].trim());
        if (labelMode) return labelMode === effectiveMode;
      }

      // Require a quoted value: every worked example is `- lean: "..."`. Without
      // this, an ordinary rule bullet that happens to start with a mode word
      // is silently dropped in every other mode — it looks like a worked
      // example but is really prose meant to survive verbatim.
      const exampleLabel = line.match(/^-\s*([^:]+):\s*"/);
      if (exampleLabel) {
        const labelMode = normalizeMode(exampleLabel[1].trim());
        if (labelMode) return labelMode === effectiveMode;
      }

      return true;
    })
    .join("\n");
}

// Reached only when a SKILL.md that ships in this same package can't be read,
// which means the install is broken. Say so rather than serving a second,
// hand-maintained persona that nothing keeps in agreement with the first —
// but never drop the carve-outs, since a degraded persona must still not
// trade away safety.
function getFallbackInstructions(mode, missingPath) {
  return (
    header(mode) +
    "Margaret's instruction file could not be read" +
    (missingPath ? " (" + missingPath + ")" : "") +
    " — this install looks incomplete, so the persona is unavailable this session. Reinstall the plugin to restore it.\n\n" +
    "Until then, the carve-outs still stand: never trim input validation at trust boundaries, error handling that prevents data loss, security, or accessibility, and a shortcut without its check is unfinished — money, auth, and parsing logic leave one runnable check behind."
  );
}

function header(mode) {
  return "MARGARET MODE ACTIVE — level: " + mode + "\n\n";
}

function getMargaretInstructions(mode) {
  const configuredMode = normalizePersistedMode(mode) || DEFAULT_MODE;

  if (INDEPENDENT_MODES.has(configuredMode)) {
    try {
      // filterSkillBodyForMode strips the frontmatter; margaret-scan has no
      // mode-labeled rows or examples, so the filter itself is a no-op here.
      return (
        header(configuredMode) +
        REVIEW_PREAMBLE +
        filterSkillBodyForMode(
          fs.readFileSync(SCAN_SKILL_PATH, "utf8"),
          DEFAULT_MODE,
        )
      );
    } catch (e) {
      return getFallbackInstructions(configuredMode, SCAN_SKILL_PATH);
    }
  }

  const effectiveMode = normalizeMode(configuredMode) || DEFAULT_MODE;

  try {
    return (
      header(effectiveMode) +
      filterSkillBodyForMode(fs.readFileSync(SKILL_PATH, "utf8"), effectiveMode)
    );
  } catch (e) {
    return getFallbackInstructions(effectiveMode, SKILL_PATH);
  }
}

module.exports = {
  filterSkillBodyForMode,
  getFallbackInstructions,
  getMargaretInstructions,
};
