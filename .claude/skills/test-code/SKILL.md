---
name: test-code
description: Use when writing, reviewing, modifying, or refactoring tests. Enforces behavior-focused testing, correct unit/integration/e2e level selection, minimal mocking, deterministic execution, failure and boundary coverage, and resistance to implementation-detail coupling. Prevents coverage-driven tests, mock theater, redundant layers, and unit tests used for infrastructure behavior.
---

# Test Code

Tests are executable specifications of system behavior.

The goal is **high confidence** that important behavior is correct, while keeping the suite deterministic, maintainable, and resistant to implementation changes.

Every test must answer:

> What regression would this test detect?

If the answer is not concrete, do not write the test.

---

## Core Principles

1. **Test observable behavior and contracts**, not implementation details.
2. **Choose the lowest test level that can actually prove the behavior.**
3. Never lower the level if doing so removes the behavior under test.
4. Prefer real implementations over mocks when the dependency is local, fast, deterministic, and part of the contract.
5. One primary behavior per test.
6. Failure cases and boundary values are mandatory for **important** behaviors.
7. Tests must be deterministic and isolated.
8. Assert only what the consumer depends on.

Prefer:

```text
Given valid credentials
When the user logs in
Then an access token is returned
And a refresh token is issued
```

Over:

```text
Given LoginService
When login()
Then PasswordHasher.verify() was called once
```

---

## 1. Test-Level Selection (Primary Decision)

Before writing any test, decide the level using this order:

### Decision Algorithm

```text
1. What behavior am I protecting?
2. What contract must remain true?
3. What is the smallest set of real components required to prove it?
4. Can it be proven without infrastructure?          → Unit
5. Does real infrastructure participate?            → Integration
6. Does it require the public system boundary
   or a critical multi-layer workflow?              → Integration or E2E
7. Would mocking remove the behavior under test?    → Do not mock that boundary
8. Is the same behavior already covered
   at a different boundary?                         → Do not duplicate
```

### Quick Rules

| Situation                                      | Level          |
|-----------------------------------------------|----------------|
| Pure logic, validation, calculation, policy   | Unit           |
| Database, ORM, transaction, constraint        | Integration    |
| HTTP routing + app + response (no full stack) | Integration    |
| Critical user workflow across boundaries      | E2E            |
| External service adapter contract             | Integration    |
| Frontend ↔ Backend schema agreement           | Contract       |

Never use a Unit test as the only proof for database constraints, SQL correctness, transaction behavior, real middleware chains, or cloud routing.

Never use E2E for pure validation rules, individual queries, or exhaustive error branches.

---

## 2. Level-Specific Rules

### Unit
- Isolated, deterministic, no real infrastructure.
- May use mocks/fakes to isolate the unit.
- **Do not mock the behavior being tested.**

### Integration
- Real components whose collaboration is under test.
- Prefer real database, real repository, real serializer, real middleware.
- Mock only external boundaries outside the integration contract (e.g. email provider, payment provider).

### E2E
- Critical real workflows only.
- Minimize mocks. Prefer real system paths.
- Keep the number small; focus on high-value journeys.

### Contract / Consumer-Driven
- Use when independent systems must agree on an interface.
- Prefer over full E2E when the goal is schema/compatibility, not full workflow.

---

## 3. Writing Rules

### Structure
Use Arrange → Act → Assert. Keep the action obvious.

### Naming
Describe the behavior and expected outcome:

```text
rejects login when the password is incorrect
returns 403 when a user accesses another user's resource
rolls back the transaction when account creation fails
```

### Assertions
Assert meaningful observable results (status, body fields that matter, domain state, side effects that are part of the contract).

Avoid:
- `toBeDefined()` when a concrete value exists
- over-asserting incidental fields
- call-count / call-order assertions unless the interaction itself is the contract

### Failure & Boundary Cases
For every **important** behavior, cover relevant cases:
- invalid / missing / duplicate input
- authorization failure
- dependency failure
- min / max / just-below / just-above limits
- repeated (idempotent) execution
- concurrent execution when race conditions matter

Do not force irrelevant failure categories onto behaviors that cannot have them (e.g. pure arithmetic does not need authorization failure cases).

### Determinism & Isolation
- No wall-clock time, uncontrolled randomness, or sleep-based waits.
- Inject clocks and IDs when time/randomness is part of the contract.
- Tests must not depend on execution order.
- Clean up all created resources (DB rows, files, containers, servers, timers).

### Mocking Discipline
- Mock only external, expensive, nondeterministic, or unavailable boundaries.
- Never mock across the boundary the test claims to verify.
- Prefer real in-memory DB / testcontainers over mocked repositories when testing persistence.

---

## 4. Planning Requirement

When implementing a non-trivial feature, explicitly declare before coding:

```text
Test level:
- Unit: <reason>
- Integration: <reason>
- E2E: <reason>
```

Example:

```text
Unit: Password policy is pure.
Integration: Registration depends on DB uniqueness + concurrent safety.
E2E: Register → verify → login is a critical workflow.
```

---

## 5. Review Checklist

When reviewing or rewriting tests:

1. What behavior is protected?
2. What boundary is actually exercised?
3. Can this level prove the behavior? (or is the critical part mocked away?)
4. Are important failure and boundary cases covered?
5. Is the test deterministic and isolated?
6. Are assertions precise but not incidental?
7. Does a reasonable refactor of internals break it unnecessarily?
8. Is the same behavior already covered at another level?
9. Would deleting this test reduce confidence in a meaningful way?

Delete or rewrite tests that provide little confidence.

---

## 6. Anti-Patterns (Never Do)

- Coverage theater (tests written only to raise a number)
- Mock theater (everything mocked, only call verification)
- Wrong test boundary (technically valid test at the wrong level)
- Unit Everything (infrastructure behavior tested only with mocks)
- E2E Everything (slow, flaky, hard to debug)
- Duplicate pyramid (same behavior identically at all three levels)
- Snapshot dumping of large incidental structures
- Sleep-based synchronization
- Test order dependence
- Asserting private methods, fields, or internal call sequences
- Weak assertions that pass while the system is still wrong

---

## References

- Detailed decision tree, selection matrices, and concrete examples → [references/test-level-guide.md](references/test-level-guide.md)
- Common smells, prescriptions, and deeper review guidance → [references/test-smells.md](references/test-smells.md)

---

## Final Objective

> Use Unit tests to prove local rules,  
> Integration tests to prove real component collaboration,  
> E2E tests to prove critical system workflows.

Never use a cheaper test level when it cannot actually prove the behavior.
