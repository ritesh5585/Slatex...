import { AuthError, GitHubAPIError, NotFoundError, RateLimitError } from "../with-github-errors";
import { fetchWithRetry } from "./fetch-with-retry";

const GITHUB_REST_ENDPOINT = "https://api.github.com";

export interface GitHubRestOptions {
  token?: string;
  revalidate?: number;
  timeoutMs?: number;
}

function parseResetAt(header: string | null): number | undefined {
  if (!header) return undefined;
  const sec = Number(header);
  return Number.isFinite(sec) && sec > 0 ? sec * 1000 : undefined;
}

export async function githubRest<T>(path: string, options: GitHubRestOptions = {}): Promise<T> {
  const token = options.token ?? process.env.GITHUB_TOKEN;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${GITHUB_REST_ENDPOINT}${normalizedPath}`;

  const res = await fetchWithRetry(
    url,
    {
      headers: {
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "Slatex",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(options.revalidate !== undefined ? { next: { revalidate: options.revalidate } } : {}),
    },
    { timeoutMs: options.timeoutMs },
  );

  if (res.status === 401) throw new AuthError();
  if (res.status === 404) throw new NotFoundError("Requested resource");
  if (
    res.status === 429 ||
    (res.status === 403 && res.headers.get("x-ratelimit-remaining") === "0")
  ) {
    throw new RateLimitError(
      "GitHub API rate limit exceeded",
      parseResetAt(res.headers.get("x-ratelimit-reset")),
    );
  }
  if (!res.ok) {
    throw new GitHubAPIError(`GitHub REST HTTP ${res.status}`, res.status);
  }

  return (await res.json()) as T;
}
