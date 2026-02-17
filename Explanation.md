# Explanation

## What was the bug?

In `src/httpClient.ts`, the condition that decides whether to refresh the OAuth2 token was:

```ts
if (
  !this.oauth2Token ||
  (this.oauth2Token instanceof OAuth2Token && this.oauth2Token.expired)
)
```

When `oauth2Token` was set to a **plain object** (e.g. `{ accessToken: "stale", expiresAt: 0 }`), both guards failed silently:
- `!this.oauth2Token` → `false` (a plain object is truthy)
- `this.oauth2Token instanceof OAuth2Token` → `false` (it is not a class instance)

Result: no refresh was triggered and no `Authorization` header was set, even though the token was invalid.

## Why did it happen?

The condition used `!this.oauth2Token` as a null/undefined guard, then added `instanceof` only as a secondary check for the expiry path. This left a gap: any truthy non-instance value (plain object, empty array, etc.) satisfies neither branch and falls through without action.

The `TokenState` type explicitly allows `Record<string, unknown>`, so a plain object is a valid runtime value — but the logic never handled it.

## Why does the fix solve it?

The fix inverts the guard:

```ts
if (
  !(this.oauth2Token instanceof OAuth2Token) ||
  this.oauth2Token.expired
)
```

Now the **only** value that skips the refresh is a valid, non-expired `OAuth2Token` instance. Anything else — `null`, a plain object, an expired token — triggers `refreshOAuth2()`. This is the correct and complete check.

## One edge case the tests still don't cover

A **concurrency / race condition**: if two async requests fire simultaneously when the token is missing or expired, both could call `refreshOAuth2()` in parallel. The second call would overwrite the token the first call just set, potentially invalidating in-flight requests that already captured a reference to the first token. The current synchronous tests cannot reproduce this.