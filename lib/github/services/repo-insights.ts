import { githubRest } from "../client";
import type { GitHubCommitActivityWeek, GitHubContributor } from "../types";

async function getList<T>(path: string, revalidate: number): Promise<T[]> {
  try {
    const data = await githubRest<T[]>(`/repos/${path}`, { revalidate });
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export const getRepoContributors = (owner: string, name: string) =>
  getList<GitHubContributor>(`${owner}/${name}/contributors?per_page=10`, 3600);

export const getRepoCommitActivity = async (owner: string, name: string) =>
  (await getList<GitHubCommitActivityWeek>(`${owner}/${name}/stats/commit_activity`, 1800)).slice(
    -13,
  );
