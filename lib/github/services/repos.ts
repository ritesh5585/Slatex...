import { executeWithGitHubToken, resolveGitHubAuth } from "../auth";
import { githubGraphQL } from "../client";
import { GET_REPO_QUERY } from "../queries/repo.query";
import { NotFoundError } from "../with-github-errors";
import { cached } from "@/lib/infra/cache";
import { enforceLimit } from "@/lib/infra/rate-limiter";
import type { GitHubRepoGQL } from "../types";

interface RepoResponse {
  repository: GitHubRepoGQL | null;
}

export const getRepo = (owner: string, name: string): Promise<GitHubRepoGQL> =>
  cached(`gh:v1:repo:${owner}/${name}`.toLowerCase(), 600, async () => {
    const authCtx = await resolveGitHubAuth();
    await enforceLimit("gh/repo", authCtx.userId);
    const { data } = await executeWithGitHubToken(authCtx, (token) =>
      githubGraphQL<RepoResponse>(GET_REPO_QUERY, { owner, name }, { token }),
    );
    if (!data.repository) throw new NotFoundError(`Repository "${owner}/${name}"`);
    return data.repository;
  });
