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

async function fetchProfileViaRest(username: string, reposFirst: number): Promise<ProfileBundle> {
  const safePerPage = Math.min(Math.max(reposFirst, 1), 100);
  const [user, repos] = await Promise.all([
    githubRest<RestUser>(`/users/${encodeURIComponent(username)}`),
    githubRest<RestRepo[]>(
      `/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=${safePerPage}`,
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
): Promise<ProfileBundle> =>
  cached(
    `gh:v1:profile-bundle:${username.toLowerCase()}:${reposFirst}`,
    600,
    async () => {
      if (!skipRateLimit) {
        await enforceLimit("gh/profile-bundle");
      }

      try {
        const data = await githubGraphQL<ProfileBundleResponse>(GET_PROFILE_BUNDLE_QUERY, {
          username,
          reposFirst,
        });

        const rl = data.rateLimit;
        console.log(`[rl] bundle=profile-bundle cost=${rl.cost} remaining=${rl.remaining}`);

        if (!data.user) throw new NotFoundError(`User "${username}"`);

        const calendar = data.user.contributionsCollection.contributionCalendar;

        return {
          user: data.user,
          repos: data.user.repoList.nodes,
          contributions: {
            totalContributions: calendar.totalContributions,
            contributions: calendar.weeks.flatMap((w) => w.contributionDays),
          },
        };
      } catch (err) {
        if (!isTransientFallbackError(err)) throw err;
        return fetchProfileViaRest(username, reposFirst);
      }
    },
    { staleTtl: 3600, canServeStaleOnError: isTransientFallbackError },
  );
