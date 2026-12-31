import { Star, GitFork, AlertCircle, GitPullRequest, Users2 } from "lucide-react";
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
      <div className="grid grid-cols-2 divide-x-0 divide-y divide-zinc-800/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:grid-cols-5">
        {stats.map(({ label, value, icon: Icon, color, iconBg }, idx) => (
          <div
            key={label}
            className={`group flex flex-col gap-1 p-5 transition-colors hover:bg-zinc-800/20 sm:p-6 ${
              idx >= 2 && idx < 4 ? "border-t border-zinc-800/60 sm:border-t-0" : ""
            } ${idx === 4 ? "col-span-2 sm:col-span-1" : ""}`}
          >
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ring-1 ${iconBg} mb-1`}
            >
              <Icon className={`h-4 w-4 ${color}`} />
            </div>
            <div className="glow-text-on-hover origin-left text-2xl font-bold tracking-tight text-white tabular-nums transition-transform group-hover:scale-105 sm:text-3xl">
              {formatCompact(value)}
            </div>
            <div className="text-[11px] font-medium tracking-wider text-zinc-500 uppercase">
              {label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
