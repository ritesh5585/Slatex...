import {
  AuthError,
  GitHubGraphQLError,
  NetworkError,
  NotFoundError,
  RateLimitError,
} from "../with-github-errors";

const GITHUB_GRAPHQL_ENDPOINT = "https://api.github.com/graphql";

interface GraphQLResponse<T> {
  data?: T;
  errors?: { message: string; type?: string }[];
}

export interface GitHubRequestOptions {
  token?: string;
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

  let res: Response;
  try {
    res = await fetch(GITHUB_GRAPHQL_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "Slatex",
      },
      body: JSON.stringify({ query, variables }),
    });
  } catch (err) {
    throw new NetworkError(err);
  }

  if (res.status === 401) throw new AuthError();
  if (res.status === 403) {
    const remaining = res.headers.get("x-ratelimit-remaining");
    if (remaining === "0") throw new RateLimitError();
    throw new GitHubGraphQLError("Access forbidden", 403);
  }
  if (!res.ok) throw new GitHubGraphQLError(`GraphQL HTTP ${res.status}`, res.status);

  const json: GraphQLResponse<T> = await res.json();

  if (json.errors?.length) {
    const notFound = json.errors.some((e) => e.type === "NOT_FOUND");
    if (notFound) throw new NotFoundError("Requested resource");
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
