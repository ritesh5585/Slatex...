import { executeWithGitHubToken, resolveGitHubAuth } from "../auth";
import { githubGraphQL } from "../client";
import { GET_USER_QUERY } from "../queries/user.query";
import { NotFoundError } from "../with-github-errors";
import { cached } from "@/lib/infra/cache";
import { enforceLimit } from "@/lib/infra/rate-limiter";
import type { GitHubUserGQL } from "../types";

interface UserResponse {
  user: GitHubUserGQL | null;
}

export const getUserByUsername = (username: string) =>
  cached(`gh:v1:user:${username.toLowerCase()}`, 600, async () => {
    const authCtx = await resolveGitHubAuth();
    await enforceLimit("gh/user", authCtx.userId);
    const { data } = await executeWithGitHubToken(authCtx, (token) =>
      githubGraphQL<UserResponse>(GET_USER_QUERY, { username }, { token }),
    );
    if (!data.user) throw new NotFoundError(`User "${username}"`);
    return data.user;
  });
