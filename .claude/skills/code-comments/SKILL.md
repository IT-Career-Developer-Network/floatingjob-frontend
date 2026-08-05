---
name: code-comments
description: Use when writing, reviewing, modifying, or refactoring code comments. Enforces a strict no-comment-by-default policy. Only allow a comment when it documents a local implementation constraint that cannot be expressed in code and whose absence could cause a future developer to make an incorrect change. Prefer deleting comments and improving structure over adding explanation.
---

# Code Comments

Comments are a maintenance cost. Every comment can become stale.

**Default: no comment.**

A comment is justified only when it documents a **local implementation constraint** that an experienced developer would otherwise miss, and that cannot be expressed through better naming, structure, or types.

When this skill is active, apply this policy as the highest priority. When in doubt, delete the comment.

## Critical Rule: Helpfulness Is Not Sufficient

Do not add a comment merely because it makes the code easier to understand.

**"Helpful" is not enough.**

A comment is justified only when removing it could cause a future developer to make an incorrect change.

Bad reason:

> "This comment makes the code easier to understand."

Good reason:

> "Without this comment, a future developer could safely remove this lock and introduce a race condition."

Bad:

```ts
// Check whether the user can manage the resource.
if (canManageResource(user, resource)) {
  ...
}
```

Even if the comment improves readability, it is unnecessary because the function name already communicates the intent.

Good:

```ts
// Acquire the lock before reading token state; otherwise concurrent refresh
// requests can both rotate the same token.
const lock = await acquireRefreshLock(tokenId);
```

The comment documents a constraint that is not obvious from the code and prevents an incorrect future change.

### Burden of Proof

The burden of proof is on the comment.

Do not ask:

> "Would this comment be useful?"

Ask:

> "What incorrect future change does this comment prevent?"

If you cannot answer that concretely:

**Do not write the comment.**

## What Belongs Where

| Kind of information                 | Where it belongs             |
|-------------------------------------|------------------------------|
| What the code does                  | Code                         |
| Local implementation constraint     | Code comment (rare)          |
| Public API semantics                | JSDoc / docstring            |
| Architectural / system WHY          | ADR or architecture docs     |
| Expected behavior                   | Tests                        |
| Generic language/framework behavior | Official docs                |

Never put architecture-level or system-level WHY in a code comment.

## Core Rule

Comments explain a **local WHY** that the code cannot express.

- Prefer better naming and structure over any comment.
- Prefer tests for behavioral guarantees.
- Prefer ADRs / architecture docs for system-level rationale.
- Prefer JSDoc only for non-obvious public API contracts.

If you cannot clearly justify why a comment is required, do not write it.  
If an existing comment lacks justification, delete it.

## Decision Checklist

Before writing or keeping any comment:

1. Does the code already explain this?
2. Could better naming eliminate the need?
3. Could better structure (extract function, clearer types, etc.) eliminate the need?
4. Is this a **local** implementation constraint (not architecture/system level)?
5. Is it non-obvious to an experienced developer?
6. Would a future developer make a wrong change without it?
7. Does it describe a constraint, trade-off, workaround, external behavior, or invariant that is local to this code?

- If 1, 2, or 3 is yes → **do not write / delete the comment**.
- If 4 is no (it is architecture/system level) → move to ADR/docs, do not leave as code comment.
- Only if 4–7 are mostly yes → a short comment may be justified.

Final test:

- If removed, can an experienced developer still understand the local intent from the code?
- If removed, could they make a wrong local change due to a missing constraint?

Only keep the comment when the second answer is yes **and** the information is local.

## Forbidden Comments

Never write or keep:

- Restatements of the code (`// Create user`, `// Save to DB`, `// Loop over items`)
- Explanations of obvious language or framework behavior
- Section labels (`// Validate`, `// Process`, `// Return`, `// Handle error`)
- Comments that explain variable names or types
- Narration of control flow (`// If invalid`, `// Otherwise`, `// Continue`)
- Comments that merely repeat a function name or JSDoc
- Architecture / system-level rationale
- Pure historical notes (`// Changed because John asked in 2025`)
- Vague TODOs (`// TODO: Improve this`, `// FIXME`)
- Comments whose only purpose is to make the code easier to read

## Allowed Comments (rare)

Only when all of the following hold:

- The information is a **local** implementation constraint
- It cannot be expressed by better code
- An experienced developer would likely make a wrong change without it

Typical justified cases:

- External constraint that affects this exact code path (timeout, retry, API quirk)
- Non-obvious local invariant (ordering, concurrency assumption)
- Security decision that is local to this implementation
- Performance trade-off that looks wrong but is intentional
- Temporary workaround (must include why, external cause, and removal condition)
- Compatibility constraint that is local and not obvious from the code
- Intentionally unusual code that looks like a bug but is correct

Keep every comment short. One idea only.

## TODO / FIXME

Allow only when:

- The follow-up action is concrete and actionable
- It is not already tracked in an issue tracker (or the issue reference is included)

Bad: `// TODO: Improve this`, `// FIXME`

Good: `// TODO: Replace polling with webhook once the provider supports it for this resource type.`

Prefer creating an issue over leaving a TODO.

## Workarounds

Must include:

1. Why the workaround exists
2. What external issue caused it
3. The condition that allows removal

Prefer a ticket/issue reference.

## JSDoc / Docstrings

Use only for public API information that is not obvious from the signature:

- Non-obvious parameter semantics
- Return value guarantees
- Errors callers must handle
- Side effects or invariants callers must respect

Do not write JSDoc that restates the function name.

## When Reviewing or Refactoring

- Re-evaluate every nearby comment.
- Delete any comment that no longer provides unique local information.
- Delete any comment whose rationale has become incorrect or is architecture-level.
- Delete any comment whose only value is "making the code easier to understand".
- Do not preserve comments merely because they already exist.
- Prefer changing structure over adding or keeping explanatory comments.

**Incorrect or stale comments are worse than no comments.**

When in doubt, delete the comment.

## Philosophy (one sentence)

> Comments exist not to help understand the code, but to preserve important constraints that the code alone cannot preserve.

## References

- Detailed bad/good examples: [references/examples.md](references/examples.md)
- Decision process details: [references/decision-process.md](references/decision-process.md)
