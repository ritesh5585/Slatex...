"use client";

import Image from "next/image";
import { Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import { AnimateMetrics } from "@/components/shared/animate-metrics";
import type { GitHubContributor } from "@/lib/github/types";

interface Props {
  contributors: GitHubContributor[];
}

const AVATAR_COLORS = [
  "bg-blue-500",
  "bg-purple-500",
  "bg-emerald-500",
  "bg-orange-500",
  "bg-rose-500",
  "bg-cyan-500",
];

export function ContributorsList({ contributors }: Props) {
  if (!contributors?.length) return null;

  const top = contributors.slice(0, 6);
  const maxCommits = top[0]?.contributions ?? 1;

  return (
    <Card className="repo-card-anim h-full border-zinc-800/60 bg-zinc-900/40 p-5 backdrop-blur-md">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="inline-flex rounded-xl bg-emerald-500/10 p-2 text-emerald-400 ring-1 ring-emerald-500/20">
            <Users className="h-4 w-4" />
          </div>
          <h2 className="text-base font-semibold text-white">Top Contributors</h2>
        </div>
        <a
          href={`https://github.com/${top[0]?.login ? "" : ""}`}
          className="text-xs text-indigo-400 transition-colors hover:text-indigo-300"
        >
          View all
        </a>
      </div>

      <AnimateMetrics className="space-y-3">
        {top.map((c, idx) => {
          const pct = Math.round((c.contributions / maxCommits) * 100);
          const initials = c.login.slice(0, 1).toUpperCase();
          const colorClass = AVATAR_COLORS[idx % AVATAR_COLORS.length];

          return (
            <a
              key={c.id}
              href={c.html_url}
              target="_blank"
              rel="noreferrer"
              className="group -mx-1 flex items-center gap-3 rounded-xl px-1 py-1.5 transition-colors hover:bg-zinc-800/40"
            >
              {/* Avatar */}
              <div className="relative h-9 w-9 shrink-0">
                {c.avatar_url ? (
                  <Image
                    src={c.avatar_url}
                    alt={c.login}
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-full ring-2 ring-zinc-800 transition-all group-hover:ring-indigo-500/40"
                  />
                ) : (
                  <div
                    className={`h-9 w-9 rounded-full ${colorClass} flex items-center justify-center text-sm font-bold text-white`}
                  >
                    {initials}
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-zinc-200 transition-colors group-hover:text-white">
                    {c.login}
                  </span>
                  <span className="shrink-0 text-[10px] text-zinc-500 tabular-nums">
                    <span data-count={c.contributions}>{c.contributions.toLocaleString()}</span>{" "}
                    commits
                  </span>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    data-bar
                    className="h-full rounded-full bg-indigo-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </a>
          );
        })}
      </AnimateMetrics>
    </Card>
  );
}
