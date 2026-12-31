import {
  UserX,
  AlertCircle,
  RefreshCw,
  GitCommit,
  Layers,
  Calendar,
  ArrowLeft,
  Activity,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { DashboardSidebar } from "@/components/user/dashboard-sidebar";
import { DashboardHeader } from "@/components/user/dashboard-header";
import { CommitRepoCards } from "@/components/user/commit-repo-cards";
import { ContributionHeatmap } from "@/components/user/contribution-heatmap";
import { CommitActivity } from "@/components/user/commit-activity";
import { Card } from "@/components/ui/card";
import ErrorPage from "@/components/shared/Error";
import { ScrollReveal } from "@/components/shared/scroll-reveal";

import {
  getUserByUsername,
  getUserCommitActivity,
  getNeedsReconnect,
  formatRateLimitMessage,
  NotFoundError,
  RateLimitError,
  ClientRateLimitError,
} from "@/lib/github";
import { RateLimited } from "@/components/shared/rate-limited";
import { ReconnectBanner } from "@/components/shared/reconnect-banner";
import { daysAgoLabel } from "@/lib/shared/time";

interface Props {
  searchParams: Promise<{ username?: string }>;
}

export const dynamic = "force-dynamic";

export default async function UserCommitsPage({ searchParams }: Props) {
  const { username } = await searchParams;

  if (!username || !username.trim()) {
    return (
      <ErrorPage
        icon={AlertCircle}
        iconClass="bg-amber-500/10 text-amber-400 ring-amber-500/20"
        title="No Username Provided"
        description="Please provide a valid GitHub username to view commit activity."
      />
    );
  }

  const cleanUsername = username.trim().replace(/^@/, "");
  let user: Awaited<ReturnType<typeof getUserByUsername>>;
  let commitActivity: Awaited<ReturnType<typeof getUserCommitActivity>>;

  try {
    const [userProfile, activity] = await Promise.all([
      getUserByUsername(cleanUsername),
      getUserCommitActivity(cleanUsername).catch(() => ({
        totalCommitContributions: 0,
        totalRepositoriesWithContributedCommits: 0,
        totalContributions: 0,
        contributions: [],
        repoCommitContributions: [],
      })),
    ]);
    user = userProfile;
    commitActivity = activity;
  } catch (err) {
    if (err instanceof NotFoundError) {
      return (
        <ErrorPage
          icon={UserX}
          iconClass="bg-red-500/10 text-red-400 ring-red-500/20"
          title="User Not Found"
          description={
            <>
              Could not find GitHub user{" "}
              <span className="font-semibold text-zinc-200">@{cleanUsername}</span>. Please verify
              the username.
            </>
          }
        />
      );
    }
    if (err instanceof ClientRateLimitError) {
      return <RateLimited retryAfter={err.retryAfter} isAnonymous={err.isAnonymous} />;
    }
    if (err instanceof RateLimitError) {
      return (
        <ErrorPage
          icon={RefreshCw}
          iconClass="bg-amber-500/10 text-amber-400 ring-amber-500/20"
          title="API Rate Limit Reached"
          description={formatRateLimitMessage(err)}
        />
      );
    }
    return (
      <ErrorPage
        icon={AlertCircle}
        iconClass="bg-red-500/10 text-red-400 ring-red-500/20"
        title="Unable to Fetch Commits"
        description="An error occurred while fetching commit data from GitHub. Please try again."
      />
    );
  }

  const formattedContrDays = commitActivity.contributions.map((c) => ({
    date: c.date,
    count: c.contributionCount,
  }));

  const recentlyViewed = [
    { label: "vercel/next.js", href: "#" },
    { label: "facebook/react", href: "#" },
    { label: user.login, href: `/profiles?username=${encodeURIComponent(user.login)}` },
  ];

  return (
    <main className="flex h-screen overflow-hidden bg-[#08090f] text-zinc-100 antialiased">
      {/* ── Desktop Sidebar ──────────────────────────────────────────────── */}
      <div className="hidden h-full w-52 shrink-0 flex-col md:flex">
        <DashboardSidebar
          username={cleanUsername}
          activeTab="commits"
          recentlyViewed={recentlyViewed}
        />
      </div>

      {/* ── Main Content Area ────────────────────────────────────────────── */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Bar with Mobile Nav & Search */}
        <DashboardHeader
          username={cleanUsername}
          userUrl={user.url}
          activeTab="commits"
          recentlyViewed={recentlyViewed}
        />

        {/* Scrollable Container */}
        <div className="relative z-10 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
            {getNeedsReconnect() && <ReconnectBanner />}
            {/* Page Header Card - Mobile-First Responsive */}
            <ScrollReveal>
              <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-800/60 bg-zinc-900/40 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:p-5">
                <div className="flex min-w-0 flex-1 items-start gap-3.5 sm:items-center">
                  <Link
                    href={`/profiles?username=${encodeURIComponent(cleanUsername)}`}
                    className="group relative mt-0.5 shrink-0 sm:mt-0"
                  >
                    <Image
                      src={user.avatarUrl}
                      alt={user.name || user.login}
                      width={48}
                      height={48}
                      className="h-11 w-11 rounded-full shadow-md ring-2 ring-zinc-700 transition-all group-hover:ring-indigo-500 sm:h-12 sm:w-12"
                    />
                    <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-zinc-900 bg-emerald-500" />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-lg font-bold tracking-tight text-white sm:text-2xl">
                        Commit & Contribution Insights
                      </h1>
                      <span className="shrink-0 rounded-full border border-indigo-500/30 bg-indigo-500/20 px-2 py-0.5 text-xs font-semibold text-indigo-400">
                        {commitActivity.totalCommitContributions} commits
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      Activity & repository commit breakdown for{" "}
                      <strong className="text-zinc-200">@{user.login}</strong>
                    </p>
                  </div>
                </div>

                {/* Navigation Back Button */}
                <div className="flex shrink-0 items-center gap-2 self-start sm:self-auto">
                  <Link
                    href={`/profiles?username=${encodeURIComponent(cleanUsername)}`}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-800 bg-[#0e111c] px-3 py-1.5 text-xs font-medium text-zinc-300 shadow-sm transition-all hover:border-zinc-700 hover:bg-[#141829] hover:text-white active:scale-95"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to Overview</span>
                  </Link>
                </div>
              </div>
            </ScrollReveal>

            {/* Quick Metrics Cards */}
            <ScrollReveal className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Card data-reveal className="border-zinc-800/60 bg-zinc-900/40 p-4 backdrop-blur-md">
                <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                  <GitCommit className="h-3.5 w-3.5 text-indigo-400" />
                  <span>Total Commits</span>
                </div>
                <div className="mt-1 text-2xl font-bold text-white tabular-nums">
                  {commitActivity.totalCommitContributions.toLocaleString()}
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-500">In the past 12 months</div>
              </Card>

              <Card data-reveal className="border-zinc-800/60 bg-zinc-900/40 p-4 backdrop-blur-md">
                <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                  <Layers className="h-3.5 w-3.5 text-indigo-400" />
                  <span>Active Repos</span>
                </div>
                <div className="mt-1 text-2xl font-bold text-white tabular-nums">
                  {commitActivity.totalRepositoriesWithContributedCommits ||
                    commitActivity.repoCommitContributions.length}
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-500">Repositories pushed to</div>
              </Card>

              <Card data-reveal className="border-zinc-800/60 bg-zinc-900/40 p-4 backdrop-blur-md">
                <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                  <Activity className="h-3.5 w-3.5 text-indigo-400" />
                  <span>Total Contributions</span>
                </div>
                <div className="mt-1 text-2xl font-bold text-white tabular-nums">
                  {commitActivity.totalContributions.toLocaleString()}
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-500">All activities combined</div>
              </Card>

              <Card data-reveal className="border-zinc-800/60 bg-zinc-900/40 p-4 backdrop-blur-md">
                <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                  <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                  <span>Active Days</span>
                </div>
                <div className="mt-1 text-2xl font-bold text-white tabular-nums">
                  {formattedContrDays.filter((d) => d.count > 0).length}
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-500">Days with recorded activity</div>
              </Card>
            </ScrollReveal>

            {/* ── Active Repositories Section (User Request) ──────────────── */}
            <CommitRepoCards
              repoContributions={commitActivity.repoCommitContributions}
              username={cleanUsername}
            />

            {/* ── Commit Activity & Heatmap ──────────────────────────────── */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {/* Heatmap Card */}
              <ScrollReveal>
                <Card className="h-full border-zinc-800/60 bg-zinc-900/40 p-5 backdrop-blur-md">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-white">
                      Annual Contribution Heatmap
                    </h2>
                    <span className="rounded-full border border-zinc-700/40 bg-zinc-800/60 px-2.5 py-0.5 text-[11px] text-zinc-500">
                      Past 365 Days
                    </span>
                  </div>
                  <ContributionHeatmap contributions={formattedContrDays} />
                </Card>
              </ScrollReveal>

              {/* Weekly Commit Activity */}
              <ScrollReveal>
                <Card className="h-full border-zinc-800/60 bg-zinc-900/40 p-5 backdrop-blur-md">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-white">Weekly Commit Pace</h2>
                    <span className="rounded-full border border-zinc-700/40 bg-zinc-800/60 px-2.5 py-0.5 text-[11px] text-zinc-500">
                      Last 12 weeks
                    </span>
                  </div>
                  <CommitActivity contributions={formattedContrDays} />
                </Card>
              </ScrollReveal>
            </div>

            {/* ── Recent Activity Feed ───────────────────────────────────── */}
            <ScrollReveal>
              <Card className="border-zinc-800/60 bg-zinc-900/40 p-5 backdrop-blur-md">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white">Recent Commit Log</h2>
                  <a
                    href={user.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-indigo-400 transition-colors hover:text-indigo-300"
                  >
                    View GitHub profile →
                  </a>
                </div>

                <div className="space-y-0 divide-y divide-zinc-800/50">
                  {formattedContrDays
                    .filter((d) => d.count > 0)
                    .slice(-8)
                    .reverse()
                    .map((day) => {
                      const date = new Date(day.date);
                      const formattedDate = date.toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      });
                      const timeLabel = daysAgoLabel(date);

                      return (
                        <div
                          key={day.date}
                          className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                        >
                          <div className="flex items-center gap-3">
                            <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
                            <div>
                              <div className="text-sm font-medium text-zinc-200">
                                {day.count} contribution{day.count !== 1 ? "s" : ""} pushed
                              </div>
                              <div className="text-xs text-zinc-500">{formattedDate}</div>
                            </div>
                          </div>
                          <span className="rounded-md border border-zinc-700/40 bg-zinc-800/60 px-2 py-0.5 font-mono text-xs text-zinc-400">
                            {timeLabel}
                          </span>
                        </div>
                      );
                    })}
                </div>
              </Card>
            </ScrollReveal>

            {/* Footer */}
            <footer className="pt-6 pb-12 text-center text-xs text-zinc-700">
              <p>Slatex... commit analytics · Powered by public GitHub API</p>
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
