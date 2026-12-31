import { executeWithGitHubToken, resolveGitHubAuth } from "../auth";
import { githubGraphQL } from "../client";
import { GET_COMMIT_HISTORY_QUERY } from "../queries/commits.query";
import { cached } from "@/lib/infra/cache";
import { enforceLimit } from "@/lib/infra/rate-limiter";
import { isTransientFallbackError } from "../mappers/rest-fallback";
import type { CommitNode } from "../types";

interface CommitHistoryResponse {
  repository: {
    defaultBranchRef: {
      target: {
        history: { totalCount: number; edges: { node: CommitNode }[] };
      } | null;
    } | null;
  } | null;
}

export const getCommitHistory = (
  owner: string,
  name: string,
  first: number = 100,
  since?: string,
) =>
  cached(
    `gh:v1:commits:${owner}/${name}:${first}:${since ?? "all"}`.toLowerCase(),
    300,
    async () => {
      const authCtx = await resolveGitHubAuth();
      await enforceLimit("gh/commits", authCtx.userId);
      const { data } = await executeWithGitHubToken(authCtx, (token) =>
        githubGraphQL<CommitHistoryResponse>(
          GET_COMMIT_HISTORY_QUERY,
          { owner, name, first, since: since ?? null },
          { token },
        ),
      );
      const edges = data.repository?.defaultBranchRef?.target?.history.edges ?? [];
      return edges.map((e) => e.node);
    },
    { staleTtl: 3600, canServeStaleOnError: isTransientFallbackError },
  );
