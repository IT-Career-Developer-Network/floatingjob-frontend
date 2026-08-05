# Test Smells & Review Guidance

## Common Smells

### Coverage Theater
Test exists only to execute a line or raise a coverage number.

### Mock Theater
Everything is mocked; the test only verifies that mocks were called.

### Wrong Test Boundary
The test is technically valid but verifies the behavior at the wrong level.

Examples:
- Unit test used as the only proof of database constraints
- E2E test used to verify a pure validation rule
- Integration test that mocks the infrastructure it claims to verify
- Contract test used to prove a full workflow

Move the test to the level where the behavior actually exists.

### Implementation Coupling
A harmless refactor (rename, extract, reorder internals) breaks many tests.
The test is coupled to private methods, fields, call sequences, or incidental structure.

### Giant Setup
Large setup obscures the behavior under test.

Prefer:
- test factories/builders for irrelevant defaults
- local setup for behavior-critical state
- smaller fixtures
- explicit state for important conditions

Do not hide behavior-critical state inside generic setup helpers.
The problem is not the length of setup itself; it is that important conditions become invisible.

### Weak Assertions
`expect(result).toBeDefined()` when a meaningful value or status can be asserted.

### Snapshot Abuse
Snapshots are problematic when they replace deliberate assertions.

Avoid snapshots for:
- large API responses
- objects containing incidental fields
- unstable timestamps/IDs
- implementation-specific structures

Snapshots may be appropriate when:
- the serialized representation itself is the contract
- the output is intentionally reviewed as a whole
- the structure is stable and meaningful

A snapshot that nobody reviews is not meaningful coverage.

### Happy-Path Only
Important behavior is tested only through successful inputs.

For important behaviors, consider:
- invalid input
- missing input
- boundary values
- authorization failure
- dependency failure
- duplicate execution
- concurrency

Do not require irrelevant failure categories for behavior that cannot have them
(e.g. a pure arithmetic function does not need authorization failure cases).

### Test Duplication
Same behavior verified identically at multiple levels with no additional contract.

### Hidden Dependencies
Tests pass only when executed in a particular order.

### Flaky Timing
`await sleep(1000)` or reliance on wall-clock / network timing.

Prefer deterministic synchronization, controlled clocks, or bounded polling only when eventual consistency is the actual subject under test.

### Private Implementation Testing
Asserting private methods, fields, local variables, or exact internal call sequences.

### Over-broad Equality
Asserting every field including incidental ones (`createdAt`, `cacheKey`, internal version) when only a few matter.

Assert exactly what the contract requires.

---

## Review Procedure

1. Identify the exact behavior being protected.
2. Identify the real boundary the test exercises.
3. Ask: Can this test level actually prove the behavior, or is the critical part mocked away?
4. Check failure cases and boundary values (relevant ones only).
5. Verify determinism (no uncontrolled time, randomness, order, external services).
6. Verify isolation and cleanup.
7. Check assertion quality — precise but not incidental.
8. Ask whether a reasonable internal refactor would break it unnecessarily.
9. Check for duplication at other levels.
10. Decide: keep, rewrite, move to correct level, or delete.

A test that is easy to read but cannot catch a meaningful regression should be removed or rewritten.

This procedure connects directly to the core question:

```text
What regression would this test detect?
        ↓
What behavior is protected?
        ↓
What boundary does the behavior require?
        ↓
Unit / Integration / E2E
        ↓
Does the test actually exercise that boundary?
```

---

## When a Test Fails

Determine first:
1. Implementation is wrong
2. Test is wrong
3. Contract changed
4. Environment is broken
5. Test is flaky

Do not change a test merely to make it pass. Determine why it failed first.

Especially important for AI agents: never auto-edit a failing test into a passing one without diagnosing the root cause.

---

## Property-Based & Mutation Testing

These are optional tools, not mandatory for every suite.

- Use property-based testing when the input space is large and invariants can be stated clearly (encode/decode round-trip, normalization, parsers).
- Use mutation testing on critical logic (authorization, validation, financial calculations, state transitions) to verify that tests actually detect incorrect implementations.

If mutations survive, investigate whether the tests protect the claimed behavior.
