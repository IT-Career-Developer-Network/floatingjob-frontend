# Detailed Decision Process

## Prefer No Comment

Ask in this order. Stop at the first yes:

1. Does the code already explain this?
2. Could better naming eliminate the need for a comment?
3. Could better structure (extract function, clearer types, etc.) eliminate the need?

If any of 1–3 is yes → **delete the comment (or do not write it)**.

## Local vs Architecture

4. Is the information a **local** implementation constraint?

- If no (it is architecture / system / cross-component WHY) → put it in an ADR or architecture doc. Do not leave it as a code comment.
- If yes → continue.

## Justification for a Local Comment

Only proceed if most of the following are true:

5. The information is non-obvious to an experienced developer.
6. A future developer could make a wrong **local** change without it.
7. It describes a constraint, trade-off, workaround, external behavior, or invariant that is local to this code.

If you cannot clearly prove that a comment is required, do not write it.  
If an existing comment fails this test, delete it.

## Critical Filter: Helpfulness Is Not Enough

Do not ask:

> "Would this comment make the code easier to understand?"

Ask:

> "What incorrect future change does this comment prevent?"

If you cannot name a concrete incorrect change that the comment prevents → **delete it**.

## Comment Quality Test

Apply both questions:

> If I remove this comment, can an experienced developer understand the local intent from the code itself?

If yes → delete it.

> If I remove this comment, could an experienced developer make a wrong local change because of a missing constraint?

If no → delete it.

Only keep the comment when the second answer is yes **and** the information is local.

## Comment Length and Placement

- Prefer short comments that explain one idea.
- Do not turn comments into mini-architecture documents.
- If several paragraphs are needed, the information belongs in:
  - an ADR
  - architecture documentation
  - an issue tracker
  - tests

## Historical Comments

Avoid pure history. Keep only if it still imposes a current local constraint:

```ts
// Keep this compatibility branch while clients using API v1 remain supported.
```

## Refactoring Rule

When changing code:

1. Re-evaluate every nearby comment.
2. Delete comments that only described the old implementation.
3. Delete comments that are architecture-level or no longer justified.
4. Delete comments whose only value is making the code easier to read.
5. Update comments whose underlying local rationale still applies.
6. Prefer improving structure over adding or keeping explanatory comments.

Comments are not sacred. Stale or unjustified comments are technical debt.

**When in doubt, delete the comment.**
