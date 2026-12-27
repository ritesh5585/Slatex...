# Slatex

Paste in a GitHub username or repo and get a dashboard back: commit activity, language breakdown, README rendered inline, developer comparison, that kind of thing. Built it because I kept opening five GitHub tabs just to get a feel for a profile or repo before actually reading the code.

**Live:** https://slatex-seven.vercel.app

Try `ritesh5585`, `vercel/next.js`, or just paste a full GitHub URL.

**Author:** Ritesh V ([@ritesh5585](https://github.com/ritesh5585))

## What it does

- Type a username → get a profile dashboard (avatar, bio, followers/following, public repos, top languages, recent repositories)
- Type `owner/repo` or paste a GitHub URL → get a repo breakdown (stars, forks, open issues, PRs, license, topics, contributors, recent commits, README)
- Contribution heatmap for the last 12 months, GitHub-graph style, with per-day tooltips
- Language distribution as a stacked bar with a legend instead of GitHub's plain list
- Commits view: the repositories a user has actively pushed to, with a live filter
- Compare two developers side by side (followers, contributions, top repos, languages, monthly activity). Both profiles come back in a single GraphQL query, and the comparison page has a shareable URL
- README rendered directly in the page so you don't have to tab over
- Open any repo in the browser editor (`github.dev`) with one click
- Redis caching and per-IP rate limiting, so repeat visits are fast and one visitor can't use up the shared GitHub quota (see below)

It also tries not to fall over when data is incomplete, which happens more than you'd think: empty repos have no languages, some users have no public repos, and commit stats can be missing or still loading. There's an explicit fallback or empty state for most of that instead of a blank screen or a stack trace. Route-level `loading.tsx` skeletons cover the loading side.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion and GSAP for the animations, Recharts for charts, and the **GitHub GraphQL API** for data. Upstash Redis for caching and rate limiting. Deployed on Vercel.

GitHub calls happen on the server (services + route handlers), so the token never reaches the browser.

## How the data flows

```
Browser → page / route handler
        → service  (users, repos, commits, contributions, readme, compare)
        → cached(key, loader)
             ├─ HIT  → return from Redis, no GitHub call
             └─ MISS → enforceLimit() → githubGraphQL() → store in Redis
        → GitHub GraphQL API
        → typed result → UI
```

- `queries/` holds the raw GraphQL documents, `services/` turns them into typed results, and `client.ts` handles all GitHub GraphQL requests (while `repo-insights.ts` and `lib/api/opensource/queries.ts` use GitHub REST endpoints for contributors, commit activity, and repo search).
- Errors are mapped to typed classes (`NotFoundError`, `RateLimitError`, `AuthError`, `NetworkError`, `ClientRateLimitError`) in `lib/api/with-github-errors.ts` so route handlers can return the right HTTP status.
- See [docs/architecture.md](docs/architecture.md) for the request flow and folder responsibilities.

## Caching and rate limiting

GitHub's GraphQL API gives one token 5,000 points per hour, shared by every visitor. Two things keep that from running out:

**Cache-aside with Upstash Redis.** Each service wraps its loader in `cached()`. Keys are versioned (`gh:v1:user:<name>`, `gh:v1:repo:<owner>/<repo>`, ...) so a response-shape change can be rolled out by bumping the version, and each resource has its own TTL. Hits and misses are logged as structured JSON, which is how I counted how many GitHub calls a page actually makes.

**Per-IP sliding-window rate limit.** `enforceLimit()` uses `@upstash/ratelimit` with a sliding window of 60 requests per hour per IP under the `rl:gh-miss` prefix (and `enforceFindRepoLimit()` enforces 20 requests per hour per IP under `rl:find-repo`). It only runs on a cache **miss**, inside the loader, so a cached page costs no quota. Going over the limit throws a `ClientRateLimitError` with a retry-after value, and the UI renders a rate-limited state instead of an error page. Each consumed unit is logged with the loader name (`gh/user`, `gh/repo`, ...) and the IP.

If both Upstash env vars are missing (plain local dev), the cache and limiter are skipped and requests go straight to GitHub. Setting only one of the two Upstash variables throws at startup.

## Setup

```bash
git clone https://github.com/ritesh5585/slatex.git
cd slatex
npm install
cp .env.example .env.local
npm run dev
```

Then go to `localhost:3000`.

The GitHub GraphQL API requires authentication, so `GITHUB_TOKEN` is required in `.env.local` (a token with no extra scopes is enough for public data; generate one at `github.com/settings/tokens`):

```
GITHUB_TOKEN=ghp_xxxxxxxx

# Optional: enables caching + rate limiting (set both or neither)
UPSTASH_REDIS_REST_URL=...
UPSTASH_REDIS_REST_TOKEN=...
```

### Scripts

| Script                 | Purpose                        |
| ---------------------- | ------------------------------ |
| `npm run dev`          | Start the Next.js dev server   |
| `npm run build`        | Production build               |
| `npm start`            | Start the production server    |
| `npm run typecheck`    | Run `tsc --noEmit`             |
| `npm run lint`         | Run `eslint --max-warnings 0`  |
| `npm run format`       | Format all files with Prettier |
| `npm run format:check` | Check Prettier formatting      |
| `npm test`             | Run Vitest unit tests          |

## Contributing

- **Conventional Commits** are enforced on `commit-msg` via `commitlint` (`feat:`, `fix:`, `chore:`, `docs:`, etc.).
- **Pre-commit hooks** (`husky` + `lint-staged`) run `eslint --fix --max-warnings 0` and `prettier --write` on staged files.
- **CI** (`.github/workflows/ci.yml`) runs `npm ci`, `format:check`, `typecheck`, `lint`, `test`, and `build` on every push and pull request.

## How the input parsing works

One search box handles four shapes of input:

- `ritesh5585` → username
- `vercel/next.js` → owner/repo
- `https://github.com/facebook/react` → full repo URL
- `https://github.com/ritesh5585` → full profile URL

It strips protocol, query params, and trailing slashes, then decides whether it's looking at one segment (user) or two (repo) and routes accordingly. Everything downstream gets a clean `{ type, owner, repo? }` shape.

## Layout

```
app/
  page.tsx                          landing + search
  profiles/                         user dashboard (+ repositories, commits tabs)
  repo/                             repo dashboard
  compare/                          shareable two-user comparison page
  find/                             open-source project recommendations (/find/[username])
  api/github/
    user/[username]/                profile + contributions
    repo/[owner]/[name]/            repo + commits
    compare/                        two-user comparison

components/
  user/                             heatmap, commit activity, streaks, repo list
  repo/                             stats, activity, timeline, contributors, sidebar, readme
  compare/                          search bar, monthly chart
  find/                             search form, filters, project cards, signals
  landing/                          navbar, hero, showcase, features, faq, CTA, modals
  ui/ shared/ icons/                primitives and shared states (incl. rate-limited)

lib/
  redis.ts                          Upstash client (null when env vars are missing)
  rate-limiter.ts                   enforceLimit() & enforceFindRepoLimit()
  cache.ts                          Redis cache-aside helper
  validation.ts                     Zod schemas for owner/repo params
  api/
    with-github-errors.ts           typed error classes + route error wrapper
    github/                         GraphQL client, queries, services, types
    opensource/                     open-source search, scoring, skill signals
  language-colors.ts                language → hex map
  time.ts                           relative time label helpers
  utils.ts
```

## Things that were annoying to get right

- GitHub returns different failure modes (rate limit, bad token, missing user, network) that all need different UI and status codes, hence the typed error classes
- Doing the heatmap and language chart at 375px first and scaling up took a full redesign pass; they did not just "shrink nicely" from the desktop versions
- New repos with zero languages needed an explicit empty state instead of an empty chart rendering as a blank box
- Users with no public repos or no commit activity needed their own empty states

## Roadmap

- [ ] Response caching and per-user rate limiting
- [ ] GitHub OAuth (per-user quota, history, bookmarks)
- [ ] Open-source repo recommendations based on a user's languages and topics
- [ ] Repo digest: turn a repo into an LLM-friendly text prompt
- [ ] Auto-generated architecture diagram for a repo
- [ ] Export the dashboard as an image or PDF
- [ ] Light theme (currently dark-only)

## License

MIT
