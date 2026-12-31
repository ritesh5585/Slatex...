import { executeWithGitHubToken, resolveGitHubAuth } from "../auth";
import { githubGraphQL } from "../client";
import {
  GET_CONTRIBUTIONS_QUERY,
  GET_USER_COMMIT_CONTRIBUTIONS_QUERY,
} from "../queries/contributions.query";
import { NotFoundError } from "../with-github-errors";
import { cached } from "@/lib/infra/cache";
import { enforceLimit } from "@/lib/infra/rate-limiter";
import { isTransientFallbackError } from "../mappers/rest-fallback";
import type { ContributionCalendar, RepoCommitContribution, UserCommitActivity } from "../types";

interface ContributionsResponse {
  user: {
    contributionsCollection: { contributionCalendar: ContributionCalendar };
  } | null;
}

interface CommitContributionsResponse {
  user: {
    contributionsCollection: {
      totalCommitContributions: number;
      totalRepositoriesWithContributedCommits: number;
      contributionCalendar: ContributionCalendar;
      commitContributionsByRepository: RepoCommitContribution[];
    };
  } | null;
}

export const getUserContributions = (username: string) =>
  cached(
    `gh:v1:contrib:${username.toLowerCase()}`,
    3600,
    async () => {
      const authCtx = await resolveGitHubAuth();
      await enforceLimit("gh/contrib", authCtx.userId);
      const { data } = await executeWithGitHubToken(authCtx, (token) =>
        githubGraphQL<ContributionsResponse>(GET_CONTRIBUTIONS_QUERY, { username }, { token }),
      );
      if (!data.user) throw new NotFoundError(`User "${username}"`);
      const calendar = data.user.contributionsCollection.contributionCalendar;
      return {
        totalContributions: calendar.totalContributions,
        contributions: calendar.weeks.flatMap((w) => w.contributionDays),
      };
    },
    { staleTtl: 3600, canServeStaleOnError: isTransientFallbackError },
  );

export const getUserCommitActivity = (username: string): Promise<UserCommitActivity> =>
  cached(
    `gh:v1:commit-activity:${username.toLowerCase()}`,
    3600,
    async () => {
      const authCtx = await resolveGitHubAuth();
      await enforceLimit("gh/commit-activity", authCtx.userId);
      const { data } = await executeWithGitHubToken(authCtx, (token) =>
        githubGraphQL<CommitContributionsResponse>(
          GET_USER_COMMIT_CONTRIBUTIONS_QUERY,
          { username },
          { token },
        ),
      );
      if (!data.user) throw new NotFoundError(`User "${username}"`);
      const collection = data.user.contributionsCollection;
      const calendar = collection.contributionCalendar;
      return {
        totalCommitContributions: collection.totalCommitContributions,
        totalRepositoriesWithContributedCommits: collection.totalRepositoriesWithContributedCommits,
        totalContributions: calendar.totalContributions,
        contributions: calendar.weeks.flatMap((w) => w.contributionDays),
        repoCommitContributions: collection.commitContributionsByRepository || [],
      };
    },
    { staleTtl: 3600, canServeStaleOnError: isTransientFallbackError },
  );
