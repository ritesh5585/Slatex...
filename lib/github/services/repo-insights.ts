import { executeWithGitHubToken, resolveGitHubAuth } from "../auth";
import { githubRest } from "../client";
import type { GitHubCommitActivityWeek, GitHubContributor } from "../types";

async function getList<T>(
  path: string,
  revalidate: number,
  useServerTokenOnly: boolean = false,
): Promise<T[]> {
  try {
    const authCtx = await resolveGitHubAuth({ forceServerToken: useServerTokenOnly });
    const { data } = await executeWithGitHubToken(authCtx, (token) =>
      githubRest<T[]>(`/repos/${path}`, { revalidate, token }),
    );
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export const getRepoContributors = (owner: string, name: string) =>
  getList<GitHubContributor>(`${owner}/${name}/contributors?per_page=10`, 3600);

export const getRepoCommitActivity = async (
  owner: string,
  name: string,
  useServerTokenOnly: boolean = false,
) =>
  (
    await getList<GitHubCommitActivityWeek>(
      `${owner}/${name}/stats/commit_activity`,
      1800,
      useServerTokenOnly,
    )
  ).slice(-13);
