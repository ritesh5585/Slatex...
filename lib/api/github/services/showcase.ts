import { cached } from "@/lib/cache";
import { getLanguageColor } from "@/lib/language-colors";
import { getProfileBundle, type ProfileBundle } from "./profile-bundle";
import { getRepoBundle } from "./repo-bundle";
import { getRepoCommitActivity } from "./repo-insights";

/** Curated pool of consistently active open-source engineers on GitHub. */
export const ACTIVE_SHOWCASE_USERS = [
  "sindresorhus",
  "gaearon",
  "yyx990803",
  "shadcn",
  "rich-harris",
  "rauchg",
  "tj",
  "antirez",
  "kelseyhightower",
  "torvalds",
] as const;

export interface ShowcaseLanguage {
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

export interface ShowcaseRepoSummary {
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

function summarizeProfile(bundle: ProfileBundle): ShowcaseDeveloperSummary {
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

export async function getShowcaseData(requestedIndex?: number): Promise<ShowcaseData> {
  const total = ACTIVE_SHOWCASE_USERS.length;
  const idx =
    typeof requestedIndex === "number" && Number.isFinite(requestedIndex)
      ? ((Math.trunc(requestedIndex) % total) + total) % total
      : Math.floor(Math.random() * total);

  const primaryUser = ACTIVE_SHOWCASE_USERS[idx];
  const opponentUser = ACTIVE_SHOWCASE_USERS[(idx + 1) % total];

  return cached(`gh:v1:showcase:${primaryUser}:${opponentUser}`, 1800, async () => {
    const [primaryBundle, opponentBundle] = await Promise.all([
      getProfileBundle(primaryUser, 100, true),
      getProfileBundle(opponentUser, 100, true),
    ]);

    const profile = summarizeProfile(primaryBundle);
    const opponent = summarizeProfile(opponentBundle);

    const targetRepoOwner = profile.login;
    const targetRepoName = profile.topRepo?.name ?? "linux";

    const [repoBundle, activity] = await Promise.all([
      getRepoBundle(targetRepoOwner, targetRepoName, true).catch(() => null),
      getRepoCommitActivity(targetRepoOwner, targetRepoName),
    ]);

    const rawPulse = activity.slice(-16).map((w) => w.total ?? 0);
    const maxPulse = Math.max(...rawPulse, 1);
    const commitPulse =
      rawPulse.length > 0 ? rawPulse.map((v) => Math.max(8, Math.round((v / maxPulse) * 100))) : [];

    return {
      index: idx,
      totalDevelopers: total,
      profile,
      opponent,
      repo: {
        owner: targetRepoOwner,
        name: repoBundle?.repo.name ?? targetRepoName,
        description:
          repoBundle?.repo.description ??
          profile.topRepo?.description ??
          "Public open-source repository.",
        stars: repoBundle?.repo.stargazerCount ?? profile.topRepo?.stars ?? 0,
        forks: repoBundle?.repo.forkCount ?? 0,
        license: repoBundle?.repo.licenseInfo?.spdxId ?? "Open Source",
        defaultBranch: repoBundle?.repo.defaultBranchRef?.name ?? "main",
        commitPulse,
      },
    };
  });
}
