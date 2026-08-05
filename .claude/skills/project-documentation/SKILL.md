---
name: project-documentation
description: Use when documenting meaningful project decisions, architecture, development workflows, or when deciding whether something belongs in docs/decisions/, docs/architectures/, or docs/developments/. Prevents documentation bloat, meaningless ADRs, redundant comments, and documenting obvious implementation details. Defines the README.md index table each folder must carry. Use before creating or updating project documentation.
---

# Project Documentation

Create and maintain project documentation under:

```text
docs/
├── architectures/
│   └── README.md
├── decisions/
│   └── README.md
└── developments/
    └── README.md
```

The purpose of documentation is **not to maximize documentation coverage**.

The purpose is to preserve information that would otherwise be expensive, ambiguous, or difficult for a future developer to reconstruct.

When there is no meaningful information to preserve, **do not create documentation**.

---

# Core Principle

> Documentation should preserve important context, not describe everything that exists.

Prefer:

```text
code > configuration > tests > documentation
```

when the information can be expressed clearly by the artifact itself.

---

# Documentation Trigger

A change does not automatically require documentation.

Evaluate documentation **only** when:

- the user explicitly requests documentation, or
- the change introduces durable, non-obvious, project-specific context that future developers cannot cheaply reconstruct from code, configuration, or tests.

Do not proactively suggest ADRs, architecture docs, or development guides for routine implementation work.

When documentation is **not** explicitly requested, do not perform a documentation candidate review for routine implementation work.

When documentation **is** explicitly requested, perform the candidate review and allow the result to be `none`.

---

# Folder README.md

Every folder under `docs/` has exactly one `README.md`, and that file is an **index and nothing else**.

## Contents

The README contains **only a table**. Each row is one document in that folder: its location and its description.

```md
| 문서 | 설명 |
| --- | --- |
| [0001-api-gateway-http-api.md](0001-api-gateway-http-api.md) | REST API 대신 HTTP API를 택한 이유와 감수한 트레이드오프 |
| [0002-lambda-container-image.md](0002-lambda-container-image.md) | ZIP 배포 대신 컨테이너 이미지를 택한 이유 |
```

## Rules

- **Nothing but the table.** No title heading, no intro paragraph, no usage notes, no category explanation, no links to other folders, no trailing notes.
- Links are **relative to the folder**, so `README.md` sits next to the documents it lists.
- The description is **one line** that states the core insight the document provides (what was chosen + why, or the key architectural/workflow point).
  Do **not** restate the filename in prose.
  Prefer “선택 + 이유/트레이드오프” 형태.
- The table lists **every** document in the folder, and nothing that is not in the folder.
- `decisions/README.md` rows stay in numeric order. `architectures/` and `developments/` rows are ordered so the most load-bearing document comes first.
- **Creating or renaming a document is not finished until its README row is written.** Superseded decisions keep their row; the description says which document replaced them.

---

# Documentation Categories

Every documentation request must first be classified into exactly one of:

```text
decisions | architectures | developments | none
```

If the answer is `none`, stop. Do not create documentation.

## 1. decisions/

Path:

```text
docs/decisions/
```

Purpose:

> Record significant decisions and, most importantly, why the project chose one option over alternatives.

A decision document should answer:

- What problem were we solving?
- What alternatives were considered?
- Why was this option selected?
- What trade-offs were accepted?
- What consequences does this decision create?
- Under what circumstances might this decision need to be revisited?

### Good candidates

- Choosing API Gateway HTTP API instead of REST API
- Choosing Lambda container images instead of ZIP deployment
- Choosing synchronous vs asynchronous processing
- Choosing a particular authentication architecture
- Choosing opaque refresh tokens instead of JWT refresh tokens
- Choosing a database consistency strategy
- Choosing a deployment promotion strategy
- Choosing a multi-account AWS environment strategy
- Choosing a specific caching strategy because of cost/consistency trade-offs
- Choosing an architectural boundary that future developers may reasonably question
- Using a specific service or pattern because of a hard legal, security, or infrastructure constraint that future developers may question

### Bad candidates

Do NOT create a decision document for:

- Using Python
- Using TypeScript
- Using AWS Lambda without a meaningful architectural decision
- Using Ruff
- Using mypy
- Using pytest
- Using a standard package manager
- Basic directory structure
- Naming conventions
- Formatting rules
- Basic dependency choices
- Obvious framework usage
- Simple implementation details
- Generic explanations of AWS, Python, FastAPI, Lambda, and so on
- Anything whose reason is simply "it is commonly used"
- Anything already obvious from the code or configuration

### Decision quality test (strict)

Before creating a decision document, answer **all** of the following:

1. Were there multiple realistic alternatives, or was there a significant constraint that effectively determined the choice?
2. Did the alternatives (or the constraint) involve meaningful, non-obvious trade-offs or impacts?
3. Does the decision materially affect architecture, security, reliability, performance, cost, operations, or long-term maintainability?
4. Could a future developer reasonably question this decision?
5. Would reversing this decision be costly or risky?

**Create the document only if most answers are clearly “yes”, especially #3, #4, and #5.**
If the answers are mixed or mostly “no”:

**Do not create a decision document.**

---

## 2. architectures/

Path:

```text
docs/architectures/
```

Purpose:

> Describe the current architecture and important system relationships.

Architecture documents explain **how the system is structured**, not why every individual implementation choice was made.

Focus on:

- Components and their responsibilities
- Boundaries between components/services
- Dependencies
- Important request / data flows
- Infrastructure and runtime relationships
- Failure and security boundaries **only when they are non-obvious and load-bearing**

### Good candidates

- System architecture overview
- Request lifecycle
- Authentication flow
- API Gateway → Lambda → service → repository flow
- Event-driven processing architecture
- Deployment architecture
- AWS account/environment topology
- Data flow between major components
- External service integration architecture
- Important boundaries between applications or services

### Rules

- Prefer diagrams (Mermaid) when they substantially improve understanding.
- Do **not** restate the directory tree.
- Do **not** create documents whose main content is “component A calls component B” when the code and naming already make this obvious.
- Keep the document focused on structure and relationships. Avoid turning it into a decision log or a development guide.

Bad example (do not create):

```text
src/
├── controllers/
├── services/
├── repositories/
```

---

## 3. developments/

Path:

```text
docs/developments/
```

Purpose:

> Explain how developers work with **this specific project**.

Development documents are operational instructions for contributors.

These documents answer:

> “How do I do X in **this** project?”

### Good candidates

- Local development setup (project-specific steps only)
- Local AWS/SAM development quirks
- Environment configuration that is non-standard
- Running tests with project-specific constraints
- Integration testing setup unique to this repo
- Database setup / migration workflow used here
- Deployment workflow used by this team
- Debugging workflows that differ from standard tooling
- Adding a new API endpoint or Lambda in the way this project expects
- Running local dependencies with project-specific ports, credentials, or scripts
- CI checks that developers must reproduce locally **when they differ from the default tool behavior**

### Do not document

- Generic technology usage (AWS Lambda is a serverless compute service…)
- Standard tool documentation that already exists upstream
- Anything a competent developer can discover from the official docs or the code itself

Only document **project-specific usage, configuration, constraints, or workflows**.

---

# Architecture vs Decision Boundary

Architecture documents describe **WHAT exists** and how components relate.

Decision documents describe **WHY** a significant alternative was rejected and the current approach was chosen.

They may reference each other but **must not duplicate the same content**.

- Do not put rationale and trade-offs into an architecture document.
- Do not put component diagrams or request-flow descriptions into a decision document.
- Link between them instead of repeating.

---

# Documentation Decision Process

Before creating or modifying documentation, perform this process.

## Step 1: Identify the information

Ask:

> What would a future developer need to know that they cannot easily determine from the code, configuration, tests, or standard tool documentation?

If there is no meaningful answer:

**Do not create documentation.**

## Step 2: Classify the information

```text
                    Does this need documentation?
                              │
                    ┌─────────┴─────────┐
                    │                   │
                   No                  Yes
                    │                   │
                 none          What kind of information?
                                        │
                  ┌─────────────────────┼─────────────────────┐
                  │                     │                     │
              Why decision?        System structure?     Developer workflow?
                  │                     │                     │
                  ▼                     ▼                     ▼
             decisions/           architectures/        developments/
```

If it does not clearly belong to one category, classify as `none`.

## Step 3: Write the document, then the README row

1. Read the existing folder. Prefer updating an existing document over adding a new one.
2. Create the file using the naming rules below.
3. Add or update the row in that folder’s `README.md`.

If the folder does not exist yet, create the folder, the document, and the `README.md` table in the same pass. Never leave a folder without a README, and never leave a README listing a document that does not exist.

---

# Anti-Bloat Rules

These rules are mandatory.

## Rule 1: Do not document the obvious

Bad:

```md
The application receives HTTP requests from API Gateway.
```

if the architecture diagram already makes this obvious.

## Rule 2: Do not translate code into prose

Never create documentation whose primary purpose is describing code line-by-line.

## Rule 3: Do not create ADRs for implementation details

Bad:

```text
ADR: Use snake_case for Python functions
ADR: Use Ruff
ADR: Store routes in routes/
```

## Rule 4: Comments

Prefer no comment when the code already explains what it does.

A comment should exist only when the implementation would otherwise look surprising, incorrect, or arbitrary (i.e., it explains **why**).

Do not expand comment policy here. If a dedicated code-comments skill exists, defer to it.

---

# Documentation vs Code vs Configuration

| Information                        | Preferred location              |
|------------------------------------|---------------------------------|
| Function behavior                  | Code                            |
| API schema                         | OpenAPI / code                  |
| Dependency version                 | Package manifest                |
| Environment variable definition    | Configuration                   |
| Test behavior                      | Tests                           |
| Formatting / lint rules            | Tool configuration              |
| Build commands                     | `docs/developments/`            |
| Local development workflow         | `docs/developments/`            |
| System relationships               | `docs/architectures/`           |
| Important architectural rationale  | `docs/decisions/`               |
| Non-obvious implementation rationale | Code comment                  |
| Generic technology explanation     | External documentation          |
| Project-specific constraint        | Appropriate documentation category |

Never duplicate authoritative information unnecessarily.

---

# Decision Documents

When a decision document is justified, use this structure:

```md
# ADR: <Decision>

- Status: Accepted
- Date: YYYY-MM-DD

## Context

Describe the problem and constraints.
Do not provide generic technology background.

## Decision

State the decision clearly.

## Alternatives Considered

### <Alternative 1>

Why it was considered and why it was rejected.

### <Alternative 2>

Why it was considered and why it was rejected.

## Consequences

### Positive

- ...

### Negative

- ...

### Operational Impact

- ...

## Revisit Conditions

Describe concrete conditions that would justify reconsidering this decision.
```

The most important section is the **reasoning and trade-offs**.

**Do not invent alternatives or trade-offs** that cannot be traced to the conversation, the code, or the configuration. If they are unknown, ask.

When the choice was driven by a hard constraint rather than multiple alternatives, document the constraint and its consequences instead of inventing alternatives.

---

# Architecture Documents

Use this structure when appropriate (remove any section that adds no value):

```md
# <Architecture>

## Overview

Brief description of the system.

## Components

Major components and their responsibilities.

## Data / Request Flow

Important flows only.

## Boundaries

Important system or responsibility boundaries.

## Failure / Security Boundaries

Only when non-obvious and load-bearing.

## Related Decisions

Link to relevant documents under docs/decisions/.
```

---

# Development Documents

Use this structure when appropriate (remove any section that adds no value):

```md
# <Development Workflow>

## Prerequisites

Only project-specific prerequisites.

## Setup

Commands required to initialize the project.

## Running Locally

Commands and required configuration.

## Testing

How to run relevant tests (project-specific constraints only).

## Common Workflows

Project-specific development workflows.

## Troubleshooting

Only recurring or non-obvious problems.

## Related Documentation

Links to relevant architecture or decision documents.
```

---

# Naming

Use descriptive filenames.

For decisions, use sequential four-digit numbering. The next number is the highest existing number plus one:

```text
docs/decisions/0001-api-gateway-http-api.md
docs/decisions/0002-lambda-container-image.md
```

The decision title states **what was chosen**, not what was reviewed.

For architecture and development documents, do not number unless there is a concrete reason:

```text
docs/architectures/system-overview.md
docs/architectures/authentication-flow.md
docs/architectures/deployment.md

docs/developments/local-development.md
docs/developments/testing.md
docs/developments/deployment.md
```

---

# Language

- Write documents in the **primary language of the team**.
- Keep the language consistent within a folder (do not mix Korean and English descriptions in the same README table unless the team explicitly decides otherwise).
- If the team uses English as the primary language, use English for both document bodies and README descriptions.
- If the team uses Korean, use Korean consistently.

---

# Updating Existing Documentation

Prefer updating an existing document over creating another document when:

- the information belongs to the same subject
- the new information changes the existing architecture
- an existing decision has evolved
- an existing development workflow has changed

Do not create duplicate documents.

For decisions that are genuinely replaced by a later decision, **do not rewrite the original body.** Write a new decision document and mark the old one:

```md
- Status: Superseded
- Superseded by: 0007-...
```

The new document records what it supersedes:

```md
- Supersedes: 0002-...
```

Then update both rows in `docs/decisions/README.md`.

Never silently rewrite historical decisions in a way that removes the original reasoning.

---

# Documentation Candidate Review

Before creating a document, internally perform:

```text
Documentation Candidate Review

Subject:
<subject>

Category:
decisions | architectures | developments | none

Why does this need documentation?
<answer>

Can this be understood directly from code/config/tests?
yes | no

Is there meaningful project-specific context?
yes | no

Would a future developer reasonably need this information?
yes | no

Would omitting this information create meaningful confusion, risk, or cost?
yes | no

Decision:
CREATE | UPDATE | DO NOT DOCUMENT
```

Do not include this review in the final documentation unless explicitly requested.

---

# Default Behavior

When uncertain:

1. Do not create a document.
2. Prefer expressive code.
3. Prefer configuration over prose.
4. Prefer tests over behavioral documentation.
5. Prefer an existing document over a new document.
6. Prefer a short document over a comprehensive document.
7. Prefer recording WHY over explaining WHAT.
8. Prefer project-specific information over generic technology explanations.
9. Treat documentation volume as a cost.

The correct outcome is sometimes:

> **No documentation is necessary.**

This is a valid and preferred outcome when there is no durable context worth preserving.

After writing, report the file path and the README row that was added or changed.
