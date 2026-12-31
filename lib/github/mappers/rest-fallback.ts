import { getLanguageColor } from "@/lib/shared/language-colors";
import { GitHubAPIError, NetworkError } from "../with-github-errors";
import type { GitHubRepoGQL, GitHubUserGQL, GitHubUserRepoGQL } from "../types";

export interface RestUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  location: string | null;
  company: string | null;
  blog: string | null;
  followers: number;
  following: number;
  public_repos: number;
  created_at: string;
  html_url: string;
}

export interface RestRepo {
  id: number | string;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  stargazers_count: number;
  forks_count: number;
  watchers_count?: number;
  open_issues_count?: number;
  language: string | null;
  topics?: string[];
  license?: { name?: string; spdx_id?: string | null } | null;
  default_branch?: string;
  private?: boolean;
  archived?: boolean;
  fork?: boolean;
  updated_at: string;
  pushed_at?: string;
  created_at: string;
  owner: { login: string; avatar_url: string };
}

export function isTransientFallbackError(err: unknown): boolean {
  if (err instanceof NetworkError) return true;
  if (err instanceof GitHubAPIError) {
    return err.status >= 500;
  }
  return false;
}

export function mapRestUserToGql(u: RestUser): GitHubUserGQL {
  return {
    login: u.login,
    name: u.name,
    avatarUrl: u.avatar_url,
    bio: u.bio,
    location: u.location,
    company: u.company,
    websiteUrl: u.blog || null,
    followers: { totalCount: u.followers },
    following: { totalCount: u.following },
    repositories: { totalCount: u.public_repos },
    createdAt: u.created_at,
    url: u.html_url,
  };
}

export function mapRestReposToGql(repos: RestRepo[]): GitHubUserRepoGQL[] {
  return repos.map((r) => ({
    id: String(r.id),
    name: r.name,
    description: r.description,
    url: r.html_url,
    stargazerCount: r.stargazers_count,
    forkCount: r.forks_count,
    updatedAt: r.updated_at,
    primaryLanguage: r.language ? { name: r.language, color: getLanguageColor(r.language) } : null,
    repositoryTopics: {
      nodes: (r.topics ?? []).map((name) => ({ topic: { name } })),
    },
  }));
}

export function mapRestRepoToGql(r: RestRepo): GitHubRepoGQL {
  return {
    name: r.name,
    owner: { login: r.owner.login, avatarUrl: r.owner.avatar_url },
    description: r.description,
    url: r.html_url,
    homepageUrl: r.homepage || null,
    stargazerCount: r.stargazers_count,
    forkCount: r.forks_count,
    watchers: { totalCount: r.watchers_count ?? 0 },
    issues: { totalCount: r.open_issues_count ?? 0 },
    pullRequests: { totalCount: 0 },
    primaryLanguage: r.language ? { name: r.language, color: getLanguageColor(r.language) } : null,
    repositoryTopics: {
      nodes: (r.topics ?? []).map((name) => ({ topic: { name } })),
    },
    licenseInfo: r.license?.spdx_id
      ? { name: r.license.name ?? r.license.spdx_id, spdxId: r.license.spdx_id }
      : null,
    defaultBranchRef: r.default_branch ? { name: r.default_branch } : null,
    isPrivate: Boolean(r.private),
    isArchived: Boolean(r.archived),
    updatedAt: r.updated_at,
    pushedAt: r.pushed_at ?? r.updated_at,
    createdAt: r.created_at,
    isFork: Boolean(r.fork),
  };
}
