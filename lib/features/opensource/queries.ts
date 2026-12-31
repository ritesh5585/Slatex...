import { getRepoStarterIssues, searchGitHubRepositories, type SearchItem } from "@/lib/github";
import type { Signal, SkillLevel, StarterIssue } from "./types";

/** Build one GitHub search query string */
function buildQuery(signal: Signal, level: SkillLevel): string {
  const d30ago = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const starRange = level === "beginner" ? "100..10000" : "500..50000";
  const base = `stars:${starRange} pushed:>${d30ago} archived:false`;

  if (signal.kind === "language") {
    return `${base} language:${signal.id} good-first-issues:>2`;
  }
  if (signal.kind === "topic") {
    return `${base} topic:${signal.id} good-first-issues:>2`;
  }
  return `${signal.id} ${base} good-first-issues:>2`;
}

/** Search one signal, returns up to 15 items */
async function searchOneSignal(signal: Signal, level: SkillLevel): Promise<SearchItem[]> {
  return searchGitHubRepositories(buildQuery(signal, level));
}

/** Fetch starter issues for one repo (up to 3) */
export async function getStarterIssues(fullName: string): Promise<StarterIssue[]> {
  return getRepoStarterIssues(fullName);
}

/** Search across top-3 language signals, merge + dedupe */
export async function searchProjects(signals: Signal[], level: SkillLevel): Promise<SearchItem[]> {
  const languageSignals = signals.filter((s) => s.kind === "language").slice(0, 3);
  const toUse = languageSignals.length > 0 ? languageSignals : signals.slice(0, 3);

  const batches = await Promise.all(toUse.map((s) => searchOneSignal(s, level)));

  const seen = new Set<string>();
  const merged: SearchItem[] = [];
  for (const batch of batches) {
    for (const item of batch) {
      if (!seen.has(item.full_name) && !item.archived) {
        seen.add(item.full_name);
        merged.push(item);
      }
    }
  }
  return merged;
}

export type { SearchItem };
