# Comment Examples

## Bad — Restating the code

```ts
// Get the user
const user = await repository.getUser(userId);

// Check if user exists
if (user === null) {
  throw new NotFoundError();
}

// Return the response
return response;

// Create a new user
const user = new User(payload);

// Save the user
await repository.save(user);

// Loop through users
for (const user of users) {
  process(user);
}

// Increment the counter
counter += 1;
```

## Bad — Obvious language / framework behavior

```ts
// Route for getting a user
router.get("/users/:userId", getUser);

// Lambda handler function
export const handler = async (event: APIGatewayProxyEvent) => {

// Inject the database dependency
const db = inject(Database);
```

## Bad — Section labels (explicitly forbidden)

```ts
// Validate request
...

// Process data
...

// Handle error
...

// Return response
...
```

Prefer clear function decomposition instead of narrating the execution trace.

## Bad — Explaining names or types

```ts
// User ID
const userId = params.userId;

// List of active users
const activeUsers = users.filter((user) => user.isActive);

// Maximum number of retries
const maxRetries = 3;
```

## Bad — Narrating control flow

```ts
// If the request is invalid
if (!request.isValid()) {
  ...
}

// Otherwise
else {
  ...
}

// Continue to the next item
continue;
```

## Bad — Helpful but unnecessary

```ts
// Check whether the user can manage the resource.
if (canManageResource(user, resource)) {
  ...
}
```

The function name already communicates the intent. "Helpful" is not a sufficient reason.

## Bad — Architecture / system-level WHY in a code comment

```ts
// We use this approach because the whole system must remain idempotent
// under API Gateway retries, and the event pipeline can deliver duplicates...
```

This belongs in an ADR or architecture doc, not in implementation code.

Acceptable local version:

```ts
// API Gateway retries can duplicate this request; preserve idempotency here.
```

## Bad — Pure history

```ts
// Changed this because John asked for it in 2025.
// This was changed during the migration.
```

## Bad — Vague TODO

```ts
// TODO: Improve this
// FIXME
```

## Good — Local external constraint

```ts
// Keep this timeout below the upstream timeout so we can return a controlled
// error instead of allowing the upstream request to terminate the connection.
```

## Good — Local non-obvious invariant

```ts
// This lock must be acquired before reading the refresh-token state.
// Otherwise two concurrent requests can both rotate the same token.
```

## Good — Local security decision

```ts
// Store only the token hash. The raw refresh token must never be recoverable
// from the database if the database is compromised.
```

## Good — Local performance trade-off

```ts
// Deliberately avoid eager loading here. This endpoint can return thousands
// of records and loading the relation would multiply the query result size.
```

## Good — Workaround with removal condition

```ts
// Workaround for the provider returning stale status immediately after
// resource creation. Remove once the provider guarantees read-after-write
// consistency for this endpoint.
```

## Good — Local compatibility constraint

```ts
// Keep this field optional for backward compatibility with clients deployed
// before API version 2.
```

## Good — Intentionally unusual local code

```ts
// Intentionally do not retry this operation.
// The external provider may have accepted the request even when the response
// was lost, so retrying could create a duplicate transaction.
```

## Prefer better code over comments

Instead of:

```ts
// Check whether the user can perform the operation.
if (
  user.role === "admin" ||
  (user.role === "manager" && user.departmentId === resource.departmentId)
) {
  ...
}
```

Prefer:

```ts
if (canManageResource(user, resource)) {
  ...
}
```

Only add a comment if the permission rule itself has a non-obvious local constraint that could lead to an incorrect future change.

## JSDoc — Good vs Bad

Bad:

```ts
/** Delete a user. */
export function deleteUser(userId: string): Promise<void>;
```

Good:

```ts
/**
 * Rotate the refresh token.
 *
 * The supplied token becomes invalid immediately after successful rotation.
 * Concurrent requests attempting to rotate the same token must be serialized.
 */
export function rotateRefreshToken(token: string): Promise<string>;
```
