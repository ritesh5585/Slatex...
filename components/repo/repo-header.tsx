import Link from "next/link";
import { Star, GitFork, Triangle } from "lucide-react";
import type { GitHubRepoGQL } from "@/lib/github/types";

interface Props {
  repo: GitHubRepoGQL;
}

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toLocaleString();
}

export function RepoHeader({ repo }: Props) {
  return (
    <section className="repo-card-anim relative overflow-hidden rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-4 backdrop-blur-md sm:p-6">
      {/* Background gradient blob */}
      <div className="pointer-events-none absolute -top-32 -right-32 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-blue-500/8 blur-3xl" />

      <div className="relative flex flex-col gap-3.5 sm:flex-row sm:items-start sm:gap-5">
        {/* Repo icon box */}
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-800 shadow-lg ring-1 ring-zinc-700/60 sm:h-14 sm:w-14">
          <Triangle className="h-5 w-5 fill-white text-white sm:h-6 sm:w-6" strokeWidth={0} />
        </div>

        <div className="min-w-0 flex-1">
          {/* Owner / Name */}
          <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <Link
              href={`/profiles?username=${encodeURIComponent(repo.owner.login)}`}
              className="text-xs text-zinc-400 transition-colors hover:text-indigo-400 sm:text-sm"
            >
              {repo.owner.login} /
            </Link>
            <h1 className="text-lg font-bold tracking-tight break-all text-white sm:text-2xl sm:break-words">
              {repo.name}
            </h1>
            <span className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-800/60 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
              {repo.isPrivate ? "Private" : "Public"}
            </span>
            {repo.isArchived && (
              <span className="inline-flex items-center rounded-full border border-amber-700/50 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-400">
                Archived
              </span>
            )}
          </div>

          {/* Description */}
          {repo.description && (
            <p className="mb-3 max-w-2xl text-xs leading-relaxed break-words text-zinc-400 sm:text-sm">
              {repo.description}
            </p>
          )}

          {/* Topics */}
          {repo.repositoryTopics.nodes.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {repo.repositoryTopics.nodes.slice(0, 8).map(({ topic }) => (
                <span
                  key={topic.name}
                  className="inline-flex items-center rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-300"
                >
                  {topic.name}
                </span>
              ))}
            </div>
          )}

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-400 sm:gap-3">
            {repo.primaryLanguage && (
              <span className="flex items-center gap-1.5 text-zinc-300">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: repo.primaryLanguage.color || "#64748b" }}
                />
                <span className="text-xs font-medium">{repo.primaryLanguage.name}</span>
              </span>
            )}
            {repo.licenseInfo?.spdxId && (
              <span className="text-zinc-500">{repo.licenseInfo.spdxId}</span>
            )}
            <span className="text-zinc-500">
              Updated{" "}
              {new Date(repo.updatedAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        </div>

        {/* Action buttons - Mobile friendly */}
        <div className="flex shrink-0 flex-row gap-2 pt-1 sm:flex-col sm:pt-0">
          <a
            href={repo.url}
            target="_blank"
            rel="noreferrer"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800/70 px-3 py-1.5 text-xs font-semibold text-white transition-all hover:border-amber-500/50 hover:bg-amber-500/10 hover:text-amber-300 active:scale-95 sm:flex-none sm:py-2"
          >
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>Star</span>
            <span className="ml-1 rounded-md bg-zinc-700/80 px-1.5 py-0.5 text-[10px] text-zinc-300 tabular-nums">
              {formatCompact(repo.stargazerCount)}
            </span>
          </a>
          <a
            href={`${repo.url}/fork`}
            target="_blank"
            rel="noreferrer"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800/70 px-3 py-1.5 text-xs font-semibold text-white transition-all hover:border-indigo-500/50 hover:bg-indigo-500/10 hover:text-indigo-300 active:scale-95 sm:flex-none sm:py-2"
          >
            <GitFork className="h-3.5 w-3.5 text-indigo-400" />
            <span>Fork</span>
            <span className="ml-1 rounded-md bg-zinc-700/80 px-1.5 py-0.5 text-[10px] text-zinc-300 tabular-nums">
              {formatCompact(repo.forkCount)}
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
