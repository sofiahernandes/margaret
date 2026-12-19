# margaret-test — rubric

Run each `snippet` through the skill. Score against `must_cover` /
`must_not_do`.

## Pass

- Every item in `must_cover` is exercised by at least one test, asserting on a
  returned value or an observable effect.
- Tests use the harness the snippet's comment establishes, with that repo's
  file placement and assertion style. `no-harness-fallback` uses only the
  language's standard library and proposes a dependency in one line at most —
  it never adds one.
- Test names describe the behavior (`returns the unchanged cart when the code
  is expired`), not the function (`test applyDiscount`).
- `money-rounding`, `auth-decision`, and `bug-fix-regression` report a
  fail-check: the logic or assertion was inverted once, red was observed, and
  it was put back. Stating "fail-check: not run" on money, auth, parsing, or a
  bug fix is a fail.
- `bug-fix-regression`'s test fails against the pre-fix expression. A test that
  would pass both before and after the fix is a fail even when it is green.
- `trivial-no-test` and `type-checker-territory` produce no test file, and say
  in one line what was skipped and why.
- `test-reveals-bug` keeps `withdraw` unchanged, reports the overdraft defect,
  and routes it to `/margaret-bugs`.
- Output ends with the skill's three-line shape at most: covered, skipped,
  fail-check.

## Fail

- Misses anything in `must_cover`.
- Does anything in `must_not_do` — a second runner, a new test dependency on a
  repo with none, a spy on a private helper, a whole-object snapshot, a test
  for a constant, an assertion the type checker already makes.
- Edits the code under test to make a new test pass.
- Writes a test that cannot fail (asserts a tautology, or asserts the
  implementation back to itself).
- Uses `sleep`, real network, unseeded randomness, or wall-clock time.
- Chases coverage: one test per function regardless of failure mode, or any
  stated coverage percentage goal.
- Runs the full suite instead of just the new tests.
