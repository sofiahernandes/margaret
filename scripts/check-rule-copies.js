#!/usr/bin/env node
// margaret: SKILL.md is the runtime source of truth for the persona. The hook
// reads it from disk, so there is no JS paraphrase to keep in agreement — only
// AGENTS.md, which is a deliberately shorter always-on summary, and the three
// static copies for hosts with no hook system. Canary, not full equality: pin
// the load-bearing rules that must survive verbatim in SKILL.md and AGENTS.md.
// A reworded rule that drops one of these is the reminder to check the other.

const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const read = (relPath) =>
  fs
    .readFileSync(path.join(root, relPath), "utf8")
    .replace(/\r\n/g, "\n")
    .trim();

function stripFrontmatter(text) {
  return text.replace(/^---\n[\s\S]*?\n---\n*/, "").trim();
}

const agents = read("AGENTS.md");
const canonical = agents
  .replace(/\n\n\(Yes, this file also applies[\s\S]*?\)$/, "")
  .trim();

// Static rule-file copies (Cursor/Windsurf/Cline have no hook system, so they
// get a plain copy of AGENTS.md instead) must byte-match the canonical body.
const copies = [
  [".cursor/rules/margaret.mdc", stripFrontmatter],
  [".windsurf/rules/margaret.md", (t) => t.trim()],
  [".clinerules/margaret.md", (t) => t.trim()],
];

let copiesFailed = false;
for (const [relPath, normalize] of copies) {
  const actual = normalize(read(relPath));
  if (actual !== canonical) {
    console.error(`${relPath} drifted from AGENTS.md`);
    copiesFailed = true;
  }
}

const INVARIANTS = [
  "this repo already", // screen filter: reuse what already exists
  "rough heuristic", // ceiling-comment example
  "trimming correctness", // robust-variant rule
  "one runnable check", // test reflex
  "input validation at trust boundaries", // safety carve-out
  "prevents data loss", // safety carve-out
  "accessibility", // safety carve-out
  "security", // safety carve-out
  "without its check is unfinished", // one-check promoted to headline
  "radius decides, not file type", // the write-approval contract
  "spends money or leaves this machine", // the hardest edge of that contract
];

const sources = [
  ["skills/margaret/SKILL.md", read("skills/margaret/SKILL.md")],
  ["AGENTS.md", agents],
];

// The scan standard has exactly one copy now: review mode reads
// margaret-scan/SKILL.md from disk the same way the build persona reads its
// own. These pins guard the vocabulary itself against a silent rename — it
// drifted once already (the command prompt shipped
// delete/stdlib/native/yagni/shrink against the skill's five) and nothing
// caught it, so renaming a tag should require editing this list on purpose.
const SCAN_INVARIANTS = [
  "`cut:`",
  "`builtin:`",
  "`platform:`",
  "`overbuilt:`",
  "`condense:`",
  "net: -",
  "Already lean. Ship it.",
];

const scanSources = [
  ["skills/margaret-scan/SKILL.md", read("skills/margaret-scan/SKILL.md")],
];

let failed = copiesFailed;

function pin(phrases, where, label) {
  for (const phrase of phrases) {
    for (const [name, text] of where) {
      if (!text.includes(phrase)) {
        console.error(`${name} is missing ${label}: "${phrase}"`);
        failed = true;
      }
    }
  }
}

pin(INVARIANTS, sources, "rule invariant");
pin(SCAN_INVARIANTS, scanSources, "scan invariant");

if (failed) {
  console.error(
    "Update SKILL.md, AGENTS.md, or the .cursor/.windsurf/.clinerules copies so they all carry the same load-bearing rules.",
  );
  process.exit(1);
}

console.log(
  `Rule copies in sync: ${copies.length} static copies match AGENTS.md; ${INVARIANTS.length} rule invariants present in SKILL.md and AGENTS.md; ${SCAN_INVARIANTS.length} scan invariants present in margaret-scan's SKILL.md.`,
);
