import { cached } from "@/lib/infra/cache";
import { summarizeShowcaseProfile, type ShowcaseData } from "../mappers/showcase";
import { getProfileBundle } from "./profile-bundle";
import { getRepoBundle } from "./repo-bundle";
import { getRepoCommitActivity } from "./repo-insights";

export type { ShowcaseData };

/** Curated pool of consistently active open-source engineers on GitHub. */
const ACTIVE_SHOWCASE_USERS = [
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

export async function getShowcaseData(
  requestedIndex?: number,
  excludeLogin?: string,
): Promise<ShowcaseData> {
  const total = ACTIVE_SHOWCASE_USERS.length;
  let idx: number;
  if (typeof requestedIndex === "number" && Number.isFinite(requestedIndex)) {
    idx = ((Math.trunc(requestedIndex) % total) + total) % total;
  } else {
    const normalizedExclude = excludeLogin?.trim().toLowerCase();
    const candidates = ACTIVE_SHOWCASE_USERS.map((_, i) => i).filter(
      (i) => ACTIVE_SHOWCASE_USERS[i].toLowerCase() !== normalizedExclude,
    );
    const pool = candidates.length > 0 ? candidates : [0];
    idx = pool[Math.floor(Math.random() * pool.length)];
  }

  const primaryUser = ACTIVE_SHOWCASE_USERS[idx];
  const opponentUser = ACTIVE_SHOWCASE_USERS[(idx + 1) % total];

  return cached(`gh:v1:showcase:${primaryUser}:${opponentUser}`, 1800, async () => {
    const [primaryBundle, opponentBundle] = await Promise.all([
      getProfileBundle(primaryUser, 100, true, true),
      getProfileBundle(opponentUser, 100, true, true),
    ]);

    const profile = summarizeShowcaseProfile(primaryBundle);
    const opponent = summarizeShowcaseProfile(opponentBundle);

    const targetRepoOwner = profile.login;
    const targetRepoName = profile.topRepo?.name ?? "linux";

    const [repoBundle, activity] = await Promise.all([
      getRepoBundle(targetRepoOwner, targetRepoName, true, true).catch(() => null),
      getRepoCommitActivity(targetRepoOwner, targetRepoName, true),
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
