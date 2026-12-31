import { executeWithGitHubToken, resolveGitHubAuth } from "../auth";
import { githubGraphQL, githubRest } from "../client";
import { GET_PROFILE_BUNDLE_QUERY } from "../queries/bundles.query";
import { NotFoundError } from "../with-github-errors";
import { cached } from "@/lib/infra/cache";
import { enforceLimit } from "@/lib/infra/rate-limiter";
import {
  isTransientFallbackError,
  mapRestReposToGql,
  mapRestUserToGql,
  type RestRepo,
  type RestUser,
} from "../mappers/rest-fallback";
import type { GitHubUserGQL, GitHubUserRepoGQL, ContributionDay } from "../types";

interface ProfileBundleResponse {
  rateLimit: { cost: number; remaining: number; resetAt: string };
  user:
    | (GitHubUserGQL & {
        repoList: { nodes: GitHubUserRepoGQL[] };
        contributionsCollection: {
          contributionCalendar: {
            totalContributions: number;
            weeks: { contributionDays: ContributionDay[] }[];
          };
        };
      })
    | null;
}

export interface ProfileBundle {
  user: GitHubUserGQL;
  repos: GitHubUserRepoGQL[];
  contributions: {
    totalContributions: number;
    contributions: ContributionDay[];
  };
}

async function fetchProfileViaRest(
  username: string,
  reposFirst: number,
  token?: string,
): Promise<ProfileBundle> {
  const safePerPage = Math.min(Math.max(reposFirst, 1), 100);
  const [user, repos] = await Promise.all([
    githubRest<RestUser>(`/users/${encodeURIComponent(username)}`, { token }),
    githubRest<RestRepo[]>(
      `/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=${safePerPage}`,
      { token },
    ).catch(() => [] as RestRepo[]),
  ]);

  return {
    user: mapRestUserToGql(user),
    repos: mapRestReposToGql(Array.isArray(repos) ? repos : []),
    contributions: {
      totalContributions: 0,
      contributions: [],
    },
  };
}

export const getProfileBundle = (
  username: string,
  reposFirst: number = 100,
  skipRateLimit: boolean = false,
  useServerTokenOnly: boolean = false,
): Promise<ProfileBundle> =>
  cached(
    `gh:v1:profile-bundle:${username.toLowerCase()}:${reposFirst}`,
    600,
    async () => {
      const authCtx = useServerTokenOnly
        ? {
            token: process.env.GITHUB_TOKEN,
            serverToken: process.env.GITHUB_TOKEN,
            source: "server" as const,
            userId: null,
          }
        : await resolveGitHubAuth();

      if (!skipRateLimit) {
        await enforceLimit("gh/profile-bundle", authCtx.userId);
      }

      const { data } = await executeWithGitHubToken(authCtx, async (token) => {
        try {
          const gql = await githubGraphQL<ProfileBundleResponse>(
            GET_PROFILE_BUNDLE_QUERY,
            { username, reposFirst },
            { token },
          );

          if (!gql.user) throw new NotFoundError(`User "${username}"`);

          const calendar = gql.user.contributionsCollection.contributionCalendar;

          return {
            user: gql.user,
            repos: gql.user.repoList.nodes,
            contributions: {
              totalContributions: calendar.totalContributions,
              contributions: calendar.weeks.flatMap((w) => w.contributionDays),
            },
          };
        } catch (err) {
          if (!isTransientFallbackError(err)) throw err;
          return fetchProfileViaRest(username, reposFirst, token);
        }
      });

      return data;
    },
    { staleTtl: 3600, canServeStaleOnError: isTransientFallbackError },
  );
