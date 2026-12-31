import {
  AuthError,
  GitHubGraphQLError,
  NotFoundError,
  RateLimitError,
} from "../with-github-errors";
import { fetchWithRetry } from "./fetch-with-retry";

const GITHUB_GRAPHQL_ENDPOINT = "https://api.github.com/graphql";

interface GraphQLResponse<T> {
  data?: T;
  errors?: { message: string; type?: string }[];
}

export interface GitHubRequestOptions {
  token?: string;
  timeoutMs?: number;
}

function parseResetAt(header: string | null): number | undefined {
  if (!header) return undefined;
  const sec = Number(header);
  return Number.isFinite(sec) && sec > 0 ? sec * 1000 : undefined;
}

export async function githubGraphQL<T>(
  query: string,
  variables: Record<string, unknown> = {},
  options: GitHubRequestOptions = {},
): Promise<T> {
  const token = options.token ?? process.env.GITHUB_TOKEN;

  if (!token) {
    throw new AuthError("GITHUB_TOKEN missing — please set it in your environment variables");
  }

  const res = await fetchWithRetry(
    GITHUB_GRAPHQL_ENDPOINT,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "Slatex",
      },
      body: JSON.stringify({ query, variables }),
    },
    { timeoutMs: options.timeoutMs },
  );

  if (res.status === 401) throw new AuthError();
  if (res.status === 403 || res.status === 429) {
    const remaining = res.headers.get("x-ratelimit-remaining");
    if (res.status === 429 || remaining === "0") {
      throw new RateLimitError(
        "GitHub API rate limit exceeded",
        parseResetAt(res.headers.get("x-ratelimit-reset")),
      );
    }
    throw new GitHubGraphQLError("Access forbidden", 403);
  }
  if (!res.ok) throw new GitHubGraphQLError(`GraphQL HTTP ${res.status}`, res.status);

  const json: GraphQLResponse<T> = await res.json();

  if (json.errors?.length) {
    const notFound = json.errors.some((e) => e.type === "NOT_FOUND");
    if (notFound) throw new NotFoundError("Requested resource");
    const rateLimited = json.errors.some((e) => e.type === "RATE_LIMITED");
    if (rateLimited) {
      throw new RateLimitError(
        "GitHub API rate limit exceeded",
        parseResetAt(res.headers.get("x-ratelimit-reset")),
      );
    }
    throw new GitHubGraphQLError(json.errors.map((e) => e.message).join(", "), 400);
  }

  if (!json.data) throw new GitHubGraphQLError("Empty response from GitHub", 500);

  const rl = (json.data as { rateLimit?: { cost: number; remaining: number } }).rateLimit;
  if (rl) {
    console.log(
      JSON.stringify({
        evt: "gh_cost",
        cost: rl.cost,
        remaining: rl.remaining,
      }),
    );
  }

  return json.data;
}
