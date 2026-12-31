"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { GitCommit, Star, ExternalLink, Search, Calendar, Layers } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getLanguageColor } from "@/lib/shared/language-colors";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import type { RepoCommitContribution } from "@/lib/github/types";

interface CommitRepoCardsProps {
  repoContributions: RepoCommitContribution[];
  username: string;
}

export function CommitRepoCards({ repoContributions, username }: CommitRepoCardsProps) {
  const [filterQuery, setFilterQuery] = useState("");

  const filteredRepos = useMemo(() => {
    if (!filterQuery.trim()) return repoContributions;
    const q = filterQuery.toLowerCase();
    return repoContributions.filter(
      (r) =>
        r.repository.name.toLowerCase().includes(q) ||
        r.repository.owner.login.toLowerCase().includes(q) ||
        (r.repository.description && r.repository.description.toLowerCase().includes(q)) ||
        (r.repository.primaryLanguage?.name &&
          r.repository.primaryLanguage.name.toLowerCase().includes(q)),
    );
  }, [repoContributions, filterQuery]);

  if (!repoContributions || repoContributions.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-800/70 bg-zinc-900/30 p-10 text-center">
        <GitCommit className="mx-auto mb-3 h-10 w-10 text-zinc-500" />
        <h3 className="text-base font-semibold text-white">No Commit Activity Recorded</h3>
        <p className="mx-auto mt-1 max-w-sm text-xs text-zinc-400">
          No public commit contributions were found for @{username} in the recent period.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header and Search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-base font-semibold tracking-tight text-white">
            <Layers className="h-4 w-4 text-indigo-400" />
            <span>Active Repositories</span>
            <Badge
              variant="secondary"
              className="bg-zinc-800 px-2 py-0 text-xs font-semibold text-zinc-300"
            >
              {filteredRepos.length}
            </Badge>
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Repositories where @{username} actively pushed commits
          </p>
        </div>

        {/* Filter input */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Filter active repos..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            className="w-full rounded-xl border border-zinc-800/80 bg-zinc-950/70 py-1.5 pr-3 pl-8 text-xs text-zinc-200 transition-all outline-none placeholder:text-zinc-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredRepos.map((item, idx) => {
          const repo = item.repository;
          const totalCommitsInRepo =
            item.contributions.totalCount ||
            item.contributions.nodes.reduce((s, n) => s + (n.commitCount || 1), 0);
          const langColor = getLanguageColor(repo.primaryLanguage?.name || null);
          const latestCommit = item.contributions.nodes[0];

          let latestDateLabel = "Recent";
          if (latestCommit?.occurredAt) {
            const date = new Date(latestCommit.occurredAt);
            latestDateLabel = date.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            });
          }

          return (
            <ScrollReveal key={repo.id || `${repo.owner.login}/${repo.name}-${idx}`}>
              <Card className="group flex h-full flex-col justify-between border-zinc-800/80 bg-zinc-900/50 p-4 backdrop-blur-md transition-all duration-200 hover:border-zinc-700/80 sm:p-5">
                <div>
                  {/* Header: Repo info & commit count badge */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center gap-1.5 truncate font-mono text-xs text-zinc-500">
                        {repo.owner.avatarUrl && (
                          <Image
                            src={repo.owner.avatarUrl}
                            alt={repo.owner.login}
                            width={14}
                            height={14}
                            className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-zinc-700"
                          />
                        )}
                        <span className="truncate">{repo.owner.login}</span>
                      </div>

                      <Link
                        href={`/repo?owner=${repo.owner.login}&repo=${repo.name}`}
                        className="block truncate text-sm font-semibold text-white transition-colors group-hover:text-indigo-400 sm:text-base"
                      >
                        {repo.name}
                      </Link>
                    </div>

                    {/* Commits count badge */}
                    <div className="flex shrink-0 flex-col items-end">
                      <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/15 px-2 py-0.5 text-[11px] font-bold text-indigo-400 shadow-sm sm:px-2.5 sm:py-1 sm:text-xs">
                        <GitCommit className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        <span>
                          {totalCommitsInRepo} commit{totalCommitsInRepo !== 1 ? "s" : ""}
                        </span>
                      </span>
                      <span className="mt-1 flex items-center gap-1 text-[10px] text-zinc-500">
                        <Calendar className="h-2.5 w-2.5" /> {latestDateLabel}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="mt-3 line-clamp-2 min-h-8 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                    {repo.description || "No repository description provided."}
                  </p>
                </div>

                {/* Bottom Footer */}
                <div className="mt-4 flex items-center justify-between border-t border-zinc-800/70 pt-3 text-xs text-zinc-400">
                  {/* Language */}
                  <div className="flex min-w-0 items-center gap-2">
                    {repo.primaryLanguage ? (
                      <>
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: langColor }}
                        />
                        <span className="truncate font-medium text-zinc-300">
                          {repo.primaryLanguage.name}
                        </span>
                      </>
                    ) : (
                      <span className="text-zinc-500">Plain text</span>
                    )}
                  </div>

                  {/* Actions & Metrics */}
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-zinc-400 tabular-nums">
                      <Star className="h-3 w-3 fill-amber-400/20 text-amber-400/80" />
                      <span>{repo.stargazerCount.toLocaleString()}</span>
                    </span>

                    <Link
                      href={`/repo?owner=${repo.owner.login}&repo=${repo.name}`}
                      className="flex items-center gap-1 font-medium text-indigo-400 transition-colors hover:text-indigo-300"
                    >
                      <span>Inspect</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </Card>
            </ScrollReveal>
          );
        })}
      </div>
    </div>
  );
}
