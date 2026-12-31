import { executeWithGitHubToken, resolveGitHubAuth } from "../auth";
import { githubGraphQL } from "../client";
import { COMPARE_QUERY } from "../queries/compare.query";
import { GitHubAPIError, NotFoundError } from "../with-github-errors";
import { cached } from "@/lib/infra/cache";
import { enforceLimit } from "@/lib/infra/rate-limiter";
import {
  computeMonthlyContributions,
  generateComparisonAnalysis,
  normalizeComparedUser,
  type RawUserNode,
} from "../mappers/compare";
import { isTransientFallbackError } from "../mappers/rest-fallback";
import type { ComparedUser, MonthlyPoint, ComparisonResult } from "../types";

export type { ComparedUser, MonthlyPoint, ComparisonResult };

export const compareGitHubUsers = (
  username1: string,
  username2: string,
): Promise<ComparisonResult> => {
  const u1 = username1.trim().replace(/^@/, "").toLowerCase();
  const u2 = username2.trim().replace(/^@/, "").toLowerCase();

  if (!u1 || !u2) {
    throw new GitHubAPIError("Both usernames are required to perform a comparison", 400);
  }

  const cacheKey = `gh:v1:compare:v2:${u1.toLowerCase()}:${u2.toLowerCase()}`;

  return cached(
    cacheKey,
    900,
    async () => {
      const authCtx = await resolveGitHubAuth();
      await enforceLimit("gh/compare", authCtx.userId);
      const { data: raw } = await executeWithGitHubToken(authCtx, (token) =>
        githubGraphQL<{ user1: RawUserNode | null; user2: RawUserNode | null }>(
          COMPARE_QUERY,
          { u1, u2 },
          { token },
        ),
      );

      if (!raw.user1 && !raw.user2) {
        throw new NotFoundError(`Neither "${u1}" nor "${u2}"`);
      }
      if (!raw.user1) {
        throw new NotFoundError(`User "${u1}"`);
      }
      if (!raw.user2) {
        throw new NotFoundError(`User "${u2}"`);
      }

      const user1 = normalizeComparedUser(raw.user1);
      const user2 = normalizeComparedUser(raw.user2);
      const monthlyData = computeMonthlyContributions(raw.user1, raw.user2);
      const insight = generateComparisonAnalysis(user1, user2);

      return { user1, user2, monthlyData, insight };
    },
    { staleTtl: 3600, canServeStaleOnError: isTransientFallbackError },
  );
};
