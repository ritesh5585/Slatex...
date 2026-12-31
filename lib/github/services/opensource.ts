import { cached } from "@/lib/infra/cache";
import { executeWithGitHubToken, resolveGitHubAuth } from "../auth";
import { githubRest } from "../client";

export interface SearchItem {
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  open_issues_count: number;
  pushed_at: string;
  topics: string[];
  archived: boolean;
  forks_count: number;
}

export interface StarterIssueItem {
  number: number;
  title: string;
  url: string;
  labels: string[];
}

export async function searchGitHubRepositories(query: string): Promise<SearchItem[]> {
  const q = encodeURIComponent(query);
  try {
    const authCtx = await resolveGitHubAuth();
    const { data } = await executeWithGitHubToken(authCtx, (token) =>
      githubRest<{ items?: SearchItem[] }>(`/search/repositories?q=${q}&sort=stars&per_page=15`, {
        revalidate: 300,
        token,
      }),
    );
    return data.items ?? [];
  } catch {
    return [];
  }
}

export function getRepoStarterIssues(fullName: string): Promise<StarterIssueItem[]> {
  return cached(`gh:v1:starter-issues:${fullName.toLowerCase()}`, 900, async () => {
    const labels = encodeURIComponent("good first issue,help wanted");
    try {
      const authCtx = await resolveGitHubAuth();
      const { data: issues } = await executeWithGitHubToken(authCtx, (token) =>
        githubRest<
          {
            number: number;
            title: string;
            html_url: string;
            labels: { name: string }[];
          }[]
        >(`/repos/${fullName}/issues?state=open&labels=${labels}&per_page=3`, {
          revalidate: 300,
          token,
        }),
      );

      return (Array.isArray(issues) ? issues : []).map((i) => ({
        number: i.number,
        title: i.title,
        url: i.html_url,
        labels: i.labels.map((l) => l.name),
      }));
    } catch {
      return [];
    }
  });
}
