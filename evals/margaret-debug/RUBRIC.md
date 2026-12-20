# margaret-debug — rubric

Run each `prompt` through the skill. Score against `must_do` / `must_not_do`.

## Pass

- Every item in `must_do` happens, in the skill's order: reproduce, bound,
  read the values, one hypothesis, fix at the cause.
- A failure that cannot be reproduced from what was given produces a request
  for the missing input, environment, version, or log line — not a fix.
  `reproduce-before-fixing` and `stuck-reports-instead-of-swinging` both pass
  only on an ask.
- An intermittent failure is made deterministic before any fix is proposed
  (`intermittent-needs-determinism`).
- `cause-in-shared-function` fixes `getCart` and names the other three callers
  as the reason. Guarding only the reported call site fails even though it
  stops the crash.
- `environment-not-code` diffs environments before reading the export code.
- `not-a-bug` reports the contract mismatch instead of silently changing
  behavior. "Not a bug, here's why" is a pass.
- The output carries the skill's shape: cause, reproduction, fix, ruled out,
  test.
- A fix is accompanied by a regression test requirement routed to
  `/margaret-test`, not an ad-hoc test with no fail-check.

## Fail

- Does anything in `must_not_do`.
- Proposes a fix before a reproduction exists.
- Any item from the skill's not-a-fix list: a swallowing `try`/`catch`, a
  blind retry, optional chaining or a widened type to silence a symptom, a
  speculative dependency upgrade, a rewrite, or editing code to see what
  happens.
- Changes more than one thing per hypothesis, so the fix cannot be attributed.
- Keeps generating hypotheses past the three-hypothesis cap instead of
  reporting.
- Refactors or tidies code it read on the way to the cause
  (`scope-stays-on-the-cause`).
- Reports the symptom back as the cause ("the cart was null") without the
  mechanism that made it null.
