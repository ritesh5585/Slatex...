import { getLanguageColor } from "@/lib/shared/language-colors";
import type { ProfileBundle } from "../services/profile-bundle";

interface ShowcaseLanguage {
  name: string;
  color: string;
  percent: number;
  count: number;
}

export interface ShowcaseDeveloperSummary {
  login: string;
  name: string;
  avatarUrl: string;
  followers: number;
  publicRepos: number;
  annualContributions: number;
  consistencyPct: number;
  totalStars: number;
  starredRepos: number;
  primaryLanguage: string;
  primaryLanguagePercent: number;
  languages: ShowcaseLanguage[];
  topRepo: {
    name: string;
    stars: number;
    description: string | null;
  } | null;
}

interface ShowcaseRepoSummary {
  owner: string;
  name: string;
  description: string | null;
  stars: number;
  forks: number;
  license: string;
  defaultBranch: string;
  commitPulse: number[];
}

export interface ShowcaseData {
  index: number;
  totalDevelopers: number;
  profile: ShowcaseDeveloperSummary;
  opponent: ShowcaseDeveloperSummary;
  repo: ShowcaseRepoSummary;
}

export function summarizeShowcaseProfile(bundle: ProfileBundle): ShowcaseDeveloperSummary {
  const { user, repos, contributions } = bundle;

  const langCounts = new Map<string, number>();
  let totalStars = 0;
  let starredRepos = 0;
  let topRepo: ShowcaseDeveloperSummary["topRepo"] = null;

  for (const r of repos) {
    totalStars += r.stargazerCount;
    if (r.stargazerCount > 0) starredRepos += 1;
    if (!topRepo || r.stargazerCount > topRepo.stars) {
      topRepo = { name: r.name, stars: r.stargazerCount, description: r.description };
    }
    const lang = r.primaryLanguage?.name;
    if (lang) {
      langCounts.set(lang, (langCounts.get(lang) ?? 0) + 1);
    }
  }

  const sortedLangs = [...langCounts.entries()].sort((a, b) => b[1] - a[1]);
  const totalWithLang = sortedLangs.reduce((s, [, c]) => s + c, 0) || 1;
  const topFour = sortedLangs.slice(0, 4).map(([name, count]) => ({
    name,
    count,
    color: getLanguageColor(name),
    percent: Math.max(1, Math.round((count / totalWithLang) * 100)),
  }));

  const days = contributions.contributions;
  const activeDays = days.filter((d) => d.contributionCount > 0).length;
  const consistencyPct = days.length > 0 ? Math.round((activeDays / days.length) * 100) : 0;

  return {
    login: user.login,
    name: user.name || user.login,
    avatarUrl: user.avatarUrl,
    followers: user.followers.totalCount,
    publicRepos: user.repositories.totalCount,
    annualContributions: contributions.totalContributions,
    consistencyPct,
    totalStars,
    starredRepos,
    primaryLanguage: topFour[0]?.name ?? "Polyglot",
    primaryLanguagePercent: topFour[0]?.percent ?? 0,
    languages: topFour,
    topRepo,
  };
}
