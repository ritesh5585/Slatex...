import type { GitHubCommitActivityWeek, GitHubContributor } from "../types";

async function getList<T>(path: string, revalidate: number): Promise<T[]> {
  const token = process.env.GITHUB_TOKEN;
  try {
    const res = await fetch(`https://api.github.com/repos/${path}`, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "Slatex",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      next: { revalidate },
    });
    if (!res.ok) return [];
    const data = await res.json();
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
