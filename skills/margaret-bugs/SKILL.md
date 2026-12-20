---
name: margaret-bugs
description: >
  Correctness review of the current diff — does this code do what it is
  supposed to do. Flags only defects with a concrete failing input: logic
  errors, null/undefined dereferences, off-by-one and inverted conditions,
  swallowed errors, caller/callee contract breaks, unawaited promises,
  stale closures, N+1 and unbounded loops. Filters out style, theoretical
  races, and anything a type checker or linter already catches. Use when the
  user says "review this", "find bugs", "is this correct", "did I miss
  anything", "what breaks", "code review", or invokes /margaret-bugs.
  Do NOT trigger on a plain build/refactor request, on "run the tests"
  (that is /margaret-preflight), on a security-worded request (that is
  /margaret-guard), or on an over-engineering request (that is
  /margaret-scan).
argument-hint: "[repo]"
---

Review changed code for defects that produce a wrong result — not style, not structure, not security, not hardening. A finding is a claim that some reachable input or state makes this code do the wrong thing, and you name that input.

## Scope

Diff scope is the branch against its upstream default — the same three commands `/margaret-scan` and `/margaret-guard` use, so all three skills see the same change set:

```bash
git diff --name-only origin/HEAD...   # files
git log --no-decorate origin/HEAD...  # commits
git diff --merge-base origin/HEAD     # content
```

No upstream (detached HEAD, or no `origin`)? Fall back to `git diff HEAD` and say which scope you used.

Pass `repo` (or the user asks to review the whole codebase) to walk the full tree instead, highest severity first.

## Categories

**Logic** — off-by-one, inverted condition, wrong operator (`<` for `<=`), wrong default, a branch that can never be reached, a `switch` missing the case that matters.

**Data flow** — dereferencing something that can be null/undefined, indexing past the end, a coercion that silently changes the value (`"0"` truthy, `parseInt` without radix, float money), a value used before it is assigned.

**Error handling** — an error swallowed into a default that looks like success, a `catch` that discards the failure and continues with partial data, a retry around a non-idempotent call, a failure path that loses a write.

**Contract** — a changed signature, return shape, or thrown type with callers still on the old one; a function whose edge-case return (empty, zero, null) the caller does not handle; an invariant the new code assumes but nothing enforces.

**Async and state** — an unawaited promise whose rejection goes nowhere, a stale closure capturing a value that changed, mutation of shared or caller-owned state, two writers to the same state with no defined order.

**Resource and scale** — a query inside a loop (N+1), a loop over a paginated API that only reads page one, an unbounded accumulation that grows with input, a handle or connection never released.

## The bar

Only report what you can state as a concrete failure: *this input or state → this wrong output*. If you cannot name the input, you do not have a finding.

Scale: 0.9-1.0 you can trace the failing path line by line · 0.8-0.9 a known pattern failing on input this code plainly receives · 0.7-0.8 fails only under a specific condition you can name · below 0.7 don't report.

The persona's symptom-vs-cause rule applies here: when a changed function has other callers, check them before deciding where the bug is. One bug in a shared function beats the same bug reported five times at five call sites.

### Never report

Style, naming, formatting, comment quality · over-engineering, duplication, dead abstraction (route to `/margaret-scan`) · security vulnerabilities (route to `/margaret-guard`) · anything the repo's type checker or linter already flags — `/margaret-preflight` runs those and costs no judgment · a bug whose only trigger is an input the type system rules out · theoretical races with no interleaving you can describe · performance that is merely slow, as opposed to wrong or unbounded · missing tests (report as a one-line gap at the end and route to `/margaret-test`, never as a bug) · pre-existing bugs outside the diff, **unless** the diff makes them reachable for the first time — then report it and say so · hypothetical future inputs the function does not receive today · a `margaret:` comment naming a known ceiling (that ceiling was declared on purpose).

### Precedents

A missing `await` on a fire-and-forget call the codebase treats as fire-and-forget is not a bug. A default value that is explicitly documented is not a swallowed error. A loop that reads one page is a bug only when the endpoint actually paginates — confirm it from the code or the client, don't infer it from the shape. Reordered independent statements are not a bug. A guard clause that looks redundant is not a bug; a guard clause that is wrong is. Integer money handled as a float **is** a bug, every time. Dropping an error on a logging path is not a finding; dropping it on a write path is.

## Method

1. **Repo context** — how does this codebase handle nulls, errors, and async? A deviation from the project's own established pattern is a stronger signal than an abstract rule.
2. **Caller trace** — for every function this diff changed, find its other callers and check whether the change still satisfies them.
3. **Per-hunk** — for each changed block, ask the one question: what input makes this wrong? Walk the values, not the intent.

Read the code to decide whether a finding is real. Running the repo's existing checks is `/margaret-preflight`'s job, not this skill's — never write to a file and never apply a fix.

## Output

Per finding:

```markdown
# Bug 1: Contract: `cart.ts:88`

* Severity: High
* Description: `applyDiscount` now returns `null` for an expired code; the two callers still spread the result
* Failure scenario: a user applies an expired code at checkout and the cart renders as `undefined` total, charging 0
* Recommendation: return the unchanged cart instead of `null`, or handle `null` at both call sites
```

Severity: **HIGH** (data loss, wrong money/auth/permission result, a crash on input the code normally receives) · **MEDIUM** (wrong on an edge case that reaches production) · **LOW** is noise, never reported.

Order findings by severity, highest first.

Nothing clears the bar: say `No correctness findings.` and stop. One line, no report.

## Boundaries

Correctness only. Complexity goes to `/margaret-scan`, security to `/margaret-guard`, failing checks to `/margaret-preflight`, a missing check to `/margaret-test`, and a failure someone has actually reported to `/margaret-debug` — that one starts from a reproduction, this one starts from a diff. This skill reports findings, it never applies them, and it doesn't touch the active mode.
