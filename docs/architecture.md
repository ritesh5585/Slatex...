# Slatex Architecture

## Request & Data Flow

```text
Browser
  -> App Router page (app/**/page.tsx) or API route (app/api/github/**/route.ts)
  -> Service layer (lib/api/github/services/*, lib/api/opensource/*)
  -> cached(key, ttl, loader) [lib/cache.ts]
       |- HIT  -> return from Upstash Redis (lib/redis.ts)
       |- MISS -> enforceLimit() / enforceFindRepoLimit() [lib/rate-limiter.ts]
               -> githubGraphQL() [lib/api/github/client.ts] or GitHub REST fetch
               -> store in Redis & return typed data
```

- **Input validation**: `lib/validation.ts` (`ownerSchema`, `repoSchema`) validates params on `/repo` and `/api/github/*` routes, mapped by `withGithubErrors()` in `lib/api/with-github-errors.ts`.
- **Fallback**: When Upstash env vars are both unset, Redis caching and IP rate limiting are skipped. Setting only one throws at startup.

## Folder Responsibilities

- `app/` — Next.js 16 App Router pages, loading skeletons, layouts, and `/api/github/*` route handlers.
- `components/` — Feature-grouped UI (`landing/`, `user/`, `repo/`, `compare/`, `find/`), shared error/rate-limit shells (`shared/`), and primitives (`ui/`).
- `lib/` — Infrastructure (`redis.ts`, `cache.ts`, `rate-limiter.ts`, `validation.ts`, `time.ts`, `language-colors.ts`) and GitHub/open-source API clients, queries, and services (`lib/api/`).
- `tests/` — Vitest unit tests.

## Known Tech Debt

1. **File naming inconsistency**: `components/find/*.tsx` and `components/shared/Error.tsx` use PascalCase while the rest of the codebase uses `kebab-case` (plus `contro-streaks.tsx` typo).
2. **Duplicated `/profiles` page shells**: `app/profiles/page.tsx`, `commits/page.tsx`, and `repositories/page.tsx` duplicate the sidebar/header shell and error ladder instead of sharing `app/profiles/layout.tsx`.
3. **GraphQL vs REST type mixing**: `lib/api/github/types.ts` mixes `snake_case` REST shapes and `camelCase` GraphQL shapes, requiring manual remapping in pages.
4. **Mock `recentlyViewed` data**: `/profiles/*` pages pass hardcoded `vercel/next.js` and `facebook/react` `#` links to the sidebar.
5. **Dual caching in `/find`**: `lib/api/opensource/queries.ts` still sets `next: { revalidate: 300 }` alongside Redis `cached()` in `recommend.ts`.
