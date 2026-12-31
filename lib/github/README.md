# `lib/github` Data Layer

All GitHub GraphQL and REST access in Slatex is centralized in `lib/github/`. UI components, pages, and API routes must never call `api.github.com` directly.

## Folder Map

- `index.ts` — Sole public entry point for server code (exports services, errors, `resolveGitHubAuth`, and domain types). Does not export raw `githubGraphQL` or `githubRest`.
- `auth.ts` — Server-only (`server-only`) token resolver (`resolveGitHubAuth`) and 401/429 execution wrapper (`executeWithGitHubToken`).
- `client/` — Low-level HTTP transport:
  - `fetch-with-retry.ts` — 10s request timeout (`AbortController`) + max 2 retries with backoff on network/5xx errors only.
  - `graphql.ts` — Shared `githubGraphQL` client (handles HTTP 401/403/429 and GraphQL `errors` inside HTTP 200).
  - `rest.ts` — Shared `githubRest` client.
- `queries/` — GraphQL query documents (`*.query.ts`).
- `mappers/` — Pure functions transforming raw GitHub GraphQL/REST payloads into domain models (`compare.ts`, `showcase.ts`, `rest-fallback.ts`).
- `services/` — Cached, rate-limited domain services (`profile-bundle.ts`, `repo-bundle.ts`, `commits.ts`, `contributions.ts`, `compare.ts`, `users.ts`, `repos.ts`, `repo-insights.ts`, `showcase.ts`, `opensource.ts`).
- `types.ts` — Shared TypeScript interfaces (safe for `import type` in `"use client"` components).
- `with-github-errors.ts` — Typed error classes (`AuthError`, `RateLimitError`, `ClientRateLimitError`, `NotFoundError`, `NetworkError`, `GitHubAPIError`, `GitHubGraphQLError`) and route wrapper `withGithubErrors`.

## Data Flow

1. Server page or `/api/github/*` route calls a service from `@/lib/github`.
2. Service checks Redis cache (`lib/infra/cache.ts`). On cache hit within TTL, data is returned immediately.
3. On cache miss, `resolveGitHubAuth()` resolves the caller's token and `userId`, and `lib/infra/rate-limiter.ts` enforces per-`userId` (signed-in) or per-IP (anonymous, via `x-vercel-forwarded-for`) limits.
4. `executeWithGitHubToken()` calls `githubGraphQL` / `githubRest`, maps the payload via `mappers/`, caches successful results in Redis, and returns the domain object.

## Token Selection & Auth Rules

- **Signed-in users:** `resolveGitHubAuth()` reads the Better Auth session and decrypts the user's GitHub OAuth `accessToken` via `auth.api.listUserAccounts` + `auth.api.getAccessToken` (token endpoints over HTTP remain disabled in `lib/auth/server.ts`).
- **Anonymous requests & shared showcase:** Uses `process.env.GITHUB_TOKEN`.
- **User token `401` (`AuthError`):** `executeWithGitHubToken()` falls back to `GITHUB_TOKEN` to serve public data and sets `needsReconnect: true`.
- **User quota exhausted (`RateLimitError`):** No server-token fallback; rethrows with `resetAt` so the caller displays the reset time.
- **Failure isolation:** Errors are never cached in Redis (`cached()` rethrows without writing).

## Fallback Order

1. **Fresh Redis cache** (within `ttl`).
2. **Primary GitHub GraphQL / REST request** (10s timeout, up to 2 retries on network/5xx).
3. **REST overview fallback** (for `getProfileBundle` and `getRepoBundle` on transient 5xx/network errors).
4. **Stale Redis cache** (served within `staleTtl` on transient failures; never served on `404` or `401`).
5. **Typed error / Retry UI** (`ErrorPage` with `RetryButton`, or section-level degradation).

## How to Add a Query

1. Add the GraphQL query string in `lib/github/queries/<name>.query.ts`.
2. Add any new domain types to `lib/github/types.ts` and pure mappers to `lib/github/mappers/`.
3. Create a service in `lib/github/services/<name>.ts` using `resolveGitHubAuth()`, `enforceLimit()`, `executeWithGitHubToken()`, `githubGraphQL` / `githubRest`, and `cached()`.
4. Re-export the service (not raw clients) from `lib/github/index.ts`.
