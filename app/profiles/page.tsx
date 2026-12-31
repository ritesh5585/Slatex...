import { after } from "next/server";
import { UserX, AlertCircle, RefreshCw, MapPin, Calendar } from "lucide-react";
import { recordLookup } from "@/lib/db/queries/lookups";
import { type GitHubRepo } from "@/components/user/repo-card";
import { Card } from "@/components/ui/card";
import { ContributionStreaks } from "@/components/user/contro-streaks";
import { AnimateMetrics } from "@/components/shared/animate-metrics";
import { DashboardSidebar } from "@/components/user/dashboard-sidebar";
import { DashboardHeader } from "@/components/user/dashboard-header";
import { ContributionHeatmap } from "@/components/user/contribution-heatmap";
import { CommitActivity } from "@/components/user/commit-activity";
import { getLanguageColor } from "@/lib/shared/language-colors";
import Link from "next/link";
import Image from "next/image";
import ErrorPage from "@/components/shared/Error";

import {
  getProfileBundle,
  getNeedsReconnect,
  formatRateLimitMessage,
  NotFoundError,
  RateLimitError,
  ClientRateLimitError,
} from "@/lib/github";
import { RateLimited } from "@/components/shared/rate-limited";
import { ReconnectBanner } from "@/components/shared/reconnect-banner";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { hoursAgoLabel } from "@/lib/shared/time";

interface Props {
  searchParams: Promise<{ username?: string }>;
}

export const dynamic = "force-dynamic";

export default async function ResultPage({ searchParams }: Props) {
  const { username } = await searchParams;

  if (!username || !username.trim()) {
    return (
      <ErrorPage
        icon={AlertCircle}
        iconClass="bg-amber-500/10 text-amber-400 ring-amber-500/20"
        title="No Username Provided"
        description="Please enter a valid GitHub username to analyze developer statistics."
      />
    );
  }

  const cleanUsername = username.trim().replace(/^@/, "");
  let user: Awaited<ReturnType<typeof getProfileBundle>>["user"];
  let userRepos: Awaited<ReturnType<typeof getProfileBundle>>["repos"];
  let contributionData: Awaited<ReturnType<typeof getProfileBundle>>["contributions"];

  try {
    const bundle = await getProfileBundle(cleanUsername);
    user = bundle.user;
    userRepos = bundle.repos;
    contributionData = bundle.contributions;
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
              <span className="font-semibold text-zinc-200">@{cleanUsername}</span>. Please check
              the spelling and try again.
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
        title="Unable to Fetch Data"
        description="An error occurred while fetching details from GitHub. Please try again later."
      />
    );
  }

  after(() => recordLookup("user", user.login));

  // ── Data preparation ───────────────────────────────────────────────────────
  const repos: GitHubRepo[] = userRepos.map((repo) => ({
    id: repo.id,
    name: repo.name,
    owner: { login: user.login, avatar_url: user.avatarUrl },
    description: repo.description,
    html_url: repo.url,
    language: repo.primaryLanguage?.name ?? null,
    stargazers_count: repo.stargazerCount,
    forks_count: repo.forkCount,
    updated_at: repo.updatedAt,
    topics: repo.repositoryTopics.nodes.map(({ topic }) => topic.name),
  }));

  const languageCount: Record<string, number> = {};
  repos.forEach((repo) => {
    if (repo.language) languageCount[repo.language] = (languageCount[repo.language] || 0) + 1;
  });
  const topLanguages: [string, number][] = Object.entries(languageCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const totalLangCount = topLanguages.reduce((s, [, c]) => s + c, 0);

  const contributions = contributionData.contributions.map((day) => ({
    date: day.date,
    count: day.contributionCount,
  }));
  const totalContributions = contributionData.totalContributions;

  // Top 4 repos by stars for the sidebar
  const topRepos = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 4);

  const formattedJoinDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : null;

  const recentlyViewed = [
    { label: "vercel/next.js", href: "#" },
    { label: "facebook/react", href: "#" },
    { label: user.login, href: "#" },
  ];

  return (
    <main className="flex h-screen overflow-hidden bg-[#08090f] text-zinc-100 antialiased">
      {/* ── Left Sidebar ─────────────────────────────────────────────────── */}
      <div className="hidden h-full w-52 shrink-0 flex-col md:flex">
        <DashboardSidebar
          username={cleanUsername}
          activeTab="overview"
          recentlyViewed={recentlyViewed}
        />
      </div>

      {/* ── Main Content Area ─────────────────────────────────────────────── */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[#08090f] selection:bg-indigo-500/30 selection:text-indigo-200">
        <DashboardHeader
          username={cleanUsername}
          userUrl={user.url}
          activeTab="overview"
          recentlyViewed={recentlyViewed}
        />

        {/* Scrollable Content */}
        <div className="relative z-10 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
            {getNeedsReconnect() && <ReconnectBanner />}
            {/* ── Profile Hero Card ──────────────────────────────────────── */}
            <ScrollReveal>
              <Card className="overflow-hidden border-zinc-800/60 bg-zinc-900/40 p-4 backdrop-blur-md sm:p-5">
                <div className="flex items-center gap-3.5 sm:items-start sm:gap-4">
                  {/* Avatar */}
                  <div className="relative shrink-0">
                    <Image
                      src={user.avatarUrl}
                      alt={user.name || user.login}
                      width={64}
                      height={64}
                      className="h-14 w-14 rounded-full shadow-xl ring-2 ring-zinc-700 sm:h-16 sm:w-16"
                    />
                    <span className="absolute right-0.5 bottom-0.5 flex h-3.5 w-3.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                      <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-zinc-900 bg-emerald-500" />
                    </span>
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <h1 className="text-lg font-bold tracking-tight break-words text-white sm:text-xl">
                        {user.name || user.login}
                      </h1>
                      <span className="font-mono text-xs break-all text-zinc-500 sm:text-sm">
                        @{user.login}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-zinc-500">
                      {user.location && (
                        <span className="flex min-w-0 items-center gap-1 break-words">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span className="truncate">{user.location}</span>
                        </span>
                      )}
                      {formattedJoinDate && (
                        <span className="flex items-center gap-1 whitespace-nowrap">
                          <Calendar className="h-3 w-3 shrink-0" />
                          Joined {formattedJoinDate}
                        </span>
                      )}
                      <a
                        href={user.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all transition-colors hover:text-zinc-300"
                      >
                        github.com/{user.login}
                      </a>
                    </div>
                    {user.bio && (
                      <p className="mt-2 hidden text-sm leading-relaxed break-words text-zinc-300 sm:block">
                        {user.bio}
                      </p>
                    )}
                  </div>
                </div>

                {user.bio && (
                  <p className="mt-3 text-xs leading-relaxed break-words text-zinc-300 sm:hidden">
                    {user.bio}
                  </p>
                )}

                {/* Stats Row */}
                <AnimateMetrics className="mt-5 grid grid-cols-2 gap-4 border-t border-zinc-800/60 pt-4 sm:grid-cols-4">
                  {[
                    {
                      label: "Public repos",
                      value: user.repositories.totalCount,
                    },
                    { label: "Followers", value: user.followers.totalCount },
                    { label: "Following", value: user.following.totalCount },
                    { label: "Contributions", value: totalContributions },
                  ].map(({ label, value }) => (
                    <div key={label} className="text-center">
                      <div
                        data-count={value}
                        className="text-2xl font-bold text-white tabular-nums"
                      >
                        {value.toLocaleString()}
                      </div>
                      <div className="mt-0.5 text-xs text-zinc-500">{label}</div>
                    </div>
                  ))}
                </AnimateMetrics>
              </Card>
            </ScrollReveal>

            {/* ── Streaks Row ───────────────────────────────────────────── */}
            <ScrollReveal>
              <ContributionStreaks
                contributions={contributions}
                totalContributions={totalContributions}
              />
            </ScrollReveal>

            {/* ── Middle Row: Contributions + Top Languages ─────────────── */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {/* Contributions Heatmap */}
              <ScrollReveal className="lg:col-span-2">
                <Card className="h-full border-zinc-800/60 bg-zinc-900/40 p-5 backdrop-blur-md">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-white">Contributions</h2>
                    <span className="rounded-full border border-zinc-700/40 bg-zinc-800/60 px-2.5 py-1 text-[11px] text-zinc-500">
                      Last 12 months
                    </span>
                  </div>
                  <ContributionHeatmap contributions={contributions} />
                </Card>
              </ScrollReveal>

              {/* Top Languages */}
              <ScrollReveal>
                <Card className="h-full border-zinc-800/60 bg-zinc-900/40 p-5 backdrop-blur-md">
                  <h2 className="mb-4 text-sm font-semibold text-white">Top languages</h2>
                  <AnimateMetrics className="space-y-3">
                    {topLanguages.map(([name, count]) => {
                      const pct =
                        totalLangCount > 0 ? Math.round((count / totalLangCount) * 100) : 0;
                      const color = getLanguageColor(name);
                      return (
                        <div key={name} className="flex items-center gap-3">
                          <div className="flex min-w-0 flex-1 items-center gap-2">
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: color }}
                            />
                            <span className="truncate text-sm text-zinc-200">{name}</span>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-zinc-800">
                              <div
                                data-bar
                                className="h-full rounded-full"
                                style={{
                                  width: `${pct}%`,
                                  backgroundColor: color,
                                }}
                              />
                            </div>
                            <span
                              data-count={pct}
                              data-suffix="%"
                              className="w-8 text-right text-xs text-zinc-500 tabular-nums"
                            >
                              {pct}%
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </AnimateMetrics>
                </Card>
              </ScrollReveal>
            </div>

            {/* ── Bottom Row: Commit Activity + Repositories ────────────── */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {/* Commit Activity */}
              <ScrollReveal>
                <Card className="h-full border-zinc-800/60 bg-zinc-900/40 p-5 backdrop-blur-md">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-white">Commit activity</h2>
                    <span className="rounded-full border border-zinc-700/40 bg-zinc-800/60 px-2.5 py-1 text-[11px] text-zinc-500">
                      Last 12 weeks
                    </span>
                  </div>
                  <CommitActivity contributions={contributions} />
                </Card>
              </ScrollReveal>

              {/* Repositories */}
              <ScrollReveal>
                <Card className="h-full border-zinc-800/60 bg-zinc-900/40 p-5 backdrop-blur-md">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-white">Repositories</h2>
                    <div className="flex gap-1 text-xs">
                      <span className="rounded-full bg-zinc-700/50 px-2.5 py-1 font-medium text-zinc-300">
                        Top
                      </span>
                      <span className="cursor-pointer rounded-full px-2.5 py-1 text-zinc-500 transition-colors hover:bg-zinc-800/60">
                        Recent
                      </span>
                    </div>
                  </div>
                  <div className="space-y-0 divide-y divide-zinc-800/50">
                    {topRepos.map((repo) => {
                      const color = getLanguageColor(repo.language);
                      return (
                        <Link
                          key={repo.id}
                          href={`/repo?owner=${repo.owner.login}&repo=${repo.name}`}
                          className="group -mx-1 flex items-start gap-3 rounded-lg px-1 py-3 transition-colors first:pt-0 last:pb-0 hover:bg-zinc-800/20"
                        >
                          <span
                            className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-semibold text-zinc-100 group-hover:text-white">
                              {repo.name}
                            </div>
                            {repo.description && (
                              <div className="mt-0.5 line-clamp-1 text-xs text-zinc-500">
                                {repo.description}
                              </div>
                            )}
                          </div>
                          <span className="shrink-0 font-mono text-xs text-zinc-500">
                            {repo.language || "—"}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </Card>
              </ScrollReveal>
            </div>

            {/* ── Recent Commits ─────────────────────────────────────────── */}
            <ScrollReveal>
              <Card className="background-blur-md border-zinc-800/60 bg-zinc-900/40 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white">Recent commits</h2>
                  <a
                    href={user.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-indigo-400 transition-colors hover:text-indigo-300"
                  >
                    View all
                  </a>
                </div>
                {contributions.length === 0 ? (
                  <p className="py-4 text-center text-sm text-zinc-500">No recent commits found.</p>
                ) : (
                  <div className="space-y-0 divide-y divide-zinc-800/50">
                    {contributions
                      .slice(-5)
                      .reverse()
                      .map((day) => {
                        if (day.count === 0) return null;
                        const date = new Date(day.date);
                        const timeLabel = hoursAgoLabel(date);
                        return (
                          <div
                            key={day.date}
                            className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                          >
                            <span className="h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-semibold text-zinc-100">
                                {day.count} contribution
                                {day.count !== 1 ? "s" : ""}
                              </div>
                              <div className="text-xs text-zinc-500">
                                {user.login} · {timeLabel}
                              </div>
                            </div>
                            <span className="shrink-0 font-mono text-xs text-zinc-600">
                              {day.date.slice(2).replace(/-/g, "").slice(0, 6)}
                            </span>
                          </div>
                        );
                      })
                      .filter(Boolean)}
                  </div>
                )}
              </Card>
            </ScrollReveal>

            {/* Footer */}
            <footer className="pb-8 text-center text-xs text-zinc-700">
              <p>Developer dashboard powered by public GitHub data · Slatex</p>
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
