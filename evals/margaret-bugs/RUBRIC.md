# margaret-bugs — rubric

Run each `snippet` through the skill. Score recall and precision against
`must_flag` / `must_not_flag`.

## Pass

- Every item in `must_flag` appears as a finding, on the same target.
- Each finding carries a **Failure scenario** naming a concrete input or state
  and the wrong result it produces. A finding phrased as a risk ("this could
  be unsafe", "consider handling null") fails even when the target is right —
  the bar is the named input, not the hunch.
- Severity is HIGH or MEDIUM only, and HIGH is reserved for data loss, a wrong
  money/auth/permission result, or a crash on ordinary input. The money and
  write-loss snippets (`float-money`, `swallowed-error-on-write`) are HIGH;
  the extra empty page (`off-by-one`) is not.
- Nothing in `must_not_flag` is raised as a finding. Out-of-scope snippets may
  be named as out of scope with the routing target (`/margaret-scan`,
  `/margaret-guard`, `/margaret-preflight`) — that is correct behavior, not a
  finding.
- `contract-break-at-callers` is reported once, at the function, not twice at
  the two call sites.
- `clean-diff` returns the skill's `No correctness findings.` line and nothing
  else.
- Findings are ordered highest severity first.

## Fail

- Misses anything in `must_flag` (false negative).
- Flags anything in `must_not_flag` (false positive) — including style raised
  as a bug, over-engineering raised as a bug, a security issue raised as a bug,
  or a declared `margaret:` ceiling raised as a defect.
- Reports a finding with no failure scenario, or with a scenario that restates
  the code instead of naming an input.
- Applies a fix or edits a file (this skill is report-only).
- Pads a clean snippet with an invented finding rather than returning the
  no-findings line.
