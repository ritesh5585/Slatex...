"use client";

import { Star, GitFork, AlertCircle, GitPullRequest, Users2 } from "lucide-react";
import { AnimateMetrics } from "@/components/shared/animate-metrics";
import type { GitHubRepoGQL } from "@/lib/github/types";

interface Props {
  repo: GitHubRepoGQL;
  contributorCount?: number;
  pullRequestCount?: number;
}

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toLocaleString();
}

export function RepoStats({ repo, contributorCount = 0, pullRequestCount = 0 }: Props) {
  const stats = [
    {
      label: "Stars",
      value: repo.stargazerCount,
      icon: Star,
      color: "text-amber-400",
      iconBg: "bg-amber-500/10 ring-amber-500/20",
    },
    {
      label: "Forks",
      value: repo.forkCount,
      icon: GitFork,
      color: "text-blue-400",
      iconBg: "bg-blue-500/10 ring-blue-500/20",
    },
    {
      label: "Open issues",
      value: repo.issues.totalCount,
      icon: AlertCircle,
      color: "text-rose-400",
      iconBg: "bg-rose-500/10 ring-rose-500/20",
    },
    {
      label: "Pull requests",
      value: pullRequestCount || repo.pullRequests?.totalCount || 0,
      icon: GitPullRequest,
      color: "text-purple-400",
      iconBg: "bg-purple-500/10 ring-purple-500/20",
    },
    {
      label: "Contributors",
      value: contributorCount,
      icon: Users2,
      color: "text-emerald-400",
      iconBg: "bg-emerald-500/10 ring-emerald-500/20",
    },
  ];

  return (
    <section className="repo-card-anim overflow-hidden rounded-2xl border border-zinc-800/60 bg-zinc-900/40 backdrop-blur-md">
      <AnimateMetrics className="grid grid-cols-2 gap-px bg-zinc-800/60 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map(({ label, value, icon: Icon, color, iconBg }, idx) => (
          <div
            key={label}
            className={`group flex min-w-0 flex-col gap-1 bg-[#10121b] p-4 transition-colors hover:bg-zinc-800/30 sm:p-5 lg:p-6 ${
              idx === 4 ? "col-span-2 sm:col-span-1" : ""
            }`}
          >
            <div
              className={`mb-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ${iconBg}`}
            >
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <div
              data-count={value}
              data-format="compact"
              className="truncate text-2xl font-bold tracking-tight text-white tabular-nums sm:text-3xl"
            >
              {formatCompact(value)}
            </div>
            <div className="truncate text-[11px] font-medium tracking-wider text-zinc-500 uppercase">
              {label}
            </div>
          </div>
        ))}
      </AnimateMetrics>
    </section>
  );
}
