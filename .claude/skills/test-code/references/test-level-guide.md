# Test Level Guide — Detailed Decision Support

## Decision Tree

### Step 1 — Is the behavior pure?
Can it be tested with input → output without real infrastructure?

Examples: validation, parsing, calculation, value objects, state-transition rules, domain policies, pure transformations.

→ **Unit Test**

### Step 2 — Does correctness depend on real infrastructure?
Would the behavior still be meaningful if the database, filesystem, queue, HTTP server, serializer, or other infrastructure were replaced with a mock?

If no → **Integration Test**

Examples: SQL queries, ORM mappings, transactions, constraints, repository behavior, HTTP routing, serialization, real authentication middleware, cache behavior.

### Step 3 — Does the behavior cross the public application boundary?
Is the behavior consumed through the same interface a real client uses (HTTP request → router → middleware → application → response)?

→ API-level Integration or E2E depending on architecture.

### Step 4 — Is it a critical user workflow?
Examples:
- Register → verify email → login → access protected resource
- Create order → pay → confirm
- Upload file → process → retrieve result

→ **E2E Test**

---

## Selection Matrices

| Behavior                        | Unit | Integration | E2E          |
|--------------------------------|------|-------------|--------------|
| Input validation               | Yes  | If HTTP contract matters | No   |
| Pure business rule             | Yes  | No          | No           |
| Database query / constraint    | No   | Yes         | No           |
| Transaction / rollback         | No   | Yes         | No           |
| HTTP mapping / middleware      | No   | Yes         | No           |
| External API adapter           | No   | Yes         | Rarely       |
| Authorization policy (pure)    | Yes  | —           | —            |
| Authorization with persistence | —    | Yes         | Critical only|
| Critical multi-step workflow   | Partial | Partial  | Yes          |
| Full user journey              | No   | No          | Yes          |

---

## Concrete Examples

### Email format validation
```text
Unit only
```

### Unique email registration
```text
Unit (optional domain check)
Integration (DB uniqueness + concurrent attempts)
E2E (only if part of critical registration journey)
```

### GET /users/me
```text
Unit: pure authz policy if present
Integration: middleware + DB lookup + HTTP response
E2E: only if part of a critical login journey
```

### Payment never charged twice
```text
Unit: idempotency key policy
Integration: persistence + transaction + payment adapter
E2E: checkout → payment → order confirmation
```

### Password length 8–64
```text
Unit: 7 reject, 8 accept, 64 accept, 65 reject
Integration: only if also enforced by DB constraint
E2E: only if part of critical registration flow
```

---

## Mocking by Level

**Unit**  
Mocks/fakes are fine for isolation. Never mock the unit under test.

**Integration**  
Real components for the collaboration under test.  
Mock only external boundaries outside scope (email, Stripe, etc.).

**E2E**  
Minimize mocks. Prefer real paths.  
External third-party services may use controlled test doubles when they are expensive, unsafe, or nondeterministic. Document the replaced boundary.

---

## When Multiple Levels Are Legitimate

The same feature may need multiple levels when each protects a **different contract**:

```text
Login
├── Unit: password policy
├── Integration: credential lookup + session persistence
└── E2E: full login → protected resource journey
```

These are not duplicates.

---

## Infrastructure / Cloud Notes

- Lambda handler pure logic → Unit
- Lambda + real test DB → Integration
- API Gateway → Lambda → real dependencies → E2E or infrastructure integration
- Terraform / API Gateway config → separate infrastructure validation, not application E2E

Do not force every infrastructure concern into E2E tests.
