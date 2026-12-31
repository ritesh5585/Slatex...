import Link from "next/link";
import Image from "next/image";
import {
  Users,
  Star,
  ExternalLink,
  Trophy,
  Code2,
  FolderGit2,
  Flame,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BackButton } from "@/components/shared/back-button";
import { AnimateMetrics } from "@/components/shared/animate-metrics";
import { BrandLogo } from "@/components/shared/brand-logo";
import { DashboardSidebar } from "@/components/user/dashboard-sidebar";
import {
  compareGitHubUsers,
  ComparedUser,
  GitHubGraphQLError,
  ClientRateLimitError,
  RateLimitError,
  formatRateLimitMessage,
} from "@/lib/github";
import { MonthlyContributionChart } from "@/components/compare/monthly-chart";
import { CompareSearchBar } from "@/components/compare/compare-search-bar";
import { RateLimited } from "@/components/shared/rate-limited";
import { ScrollReveal } from "@/components/shared/scroll-reveal";

interface Props {
  searchParams: Promise<{ user1?: string; user2?: string }>;
}

function fmt(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toLocaleString()}`;
  return n.toLocaleString();
}

function StatRow({ label, v1, v2 }: { label: string; v1: number; v2: number }) {
  const max = Math.max(v1, v2, 1);
  const p1 = Math.round((v1 / max) * 100);
  const p2 = Math.round((v2 / max) * 100);
  const isV1Winner = v1 > v2;
  const isV2Winner = v2 > v1;

  return (
    <div className="border-b border-zinc-800/40 py-2 last:border-0 sm:py-2.5">
      <div className="mb-1.5 grid grid-cols-[55px_1fr_55px] items-center gap-2 text-xs sm:grid-cols-[80px_1fr_80px] sm:text-sm">
        <span
          data-count={v1}
          data-format="compact"
          className={`text-left tabular-nums ${
            isV1Winner ? "font-bold text-blue-400" : "font-medium text-zinc-400"
          }`}
        >
          {fmt(v1)}
        </span>
        <span className="truncate px-1 text-center text-[11px] font-semibold tracking-wide text-zinc-300 uppercase sm:text-xs">
          {label}
        </span>
        <span
          data-count={v2}
          data-format="compact"
          className={`text-right tabular-nums ${
            isV2Winner ? "font-bold text-amber-400" : "font-medium text-zinc-400"
          }`}
        >
          {fmt(v2)}
        </span>
      </div>
      <div className="grid h-1.5 w-full grid-cols-2 gap-1.5 overflow-hidden rounded-full bg-zinc-800/40 p-0.5">
        <div className="flex w-full justify-end">
          <div
            data-bar
            className={`h-full rounded-full ${
              isV1Winner ? "bg-blue-500 shadow-[0_0_6px_rgba(59,130,246,0.5)]" : "bg-blue-500/40"
            }`}
            style={{ width: `${Math.max(4, p1)}%` }}
          />
        </div>
        <div className="flex w-full justify-start">
          <div
            data-bar
            className={`h-full rounded-full ${
              isV2Winner ? "bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.5)]" : "bg-amber-500/40"
            }`}
            style={{ width: `${Math.max(4, p2)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function ProfileCard({ user, accent }: { user: ComparedUser; accent: "blue" | "amber" }) {
  const ringClass = accent === "blue" ? "ring-blue-500/50" : "ring-amber-500/50";
  const textClass = accent === "blue" ? "text-blue-400" : "text-amber-400";

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-zinc-800/80 bg-[#0e111c]/60 p-4 backdrop-blur-md">
      {user.avatarUrl ? (
        <Image
          src={user.avatarUrl}
          alt={user.login}
          width={56}
          height={56}
          className={`h-14 w-14 rounded-full object-cover ring-2 ${ringClass}`}
        />
      ) : (
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-full text-xl font-bold text-white ring-2 ${ringClass} ${
            accent === "blue" ? "bg-blue-600" : "bg-amber-600"
          }`}
        >
          {user.login[0]?.toUpperCase()}
        </div>
      )}
      <div className="min-w-0">
        <h3 className="truncate text-base font-bold text-white">{user.name || user.login}</h3>
        <div className="flex items-center gap-1.5 text-xs text-zinc-400">
          <Link
            href={`/profiles?username=${user.login}`}
            className={`${textClass} hover:underline`}
          >
            @{user.login}
          </Link>
          <span>·</span>
          <a
            href={user.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-0.5 hover:text-zinc-200"
          >
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
        <p className="mt-0.5 truncate text-xs text-zinc-500">
          {user.location ? `${user.location} · ` : ""}
          {user.joinedFormatted}
        </p>
      </div>
    </div>
  );
}

function LanguagesCard({ user, accentColor }: { user: ComparedUser; accentColor: string }) {
  return (
    <div className="space-y-3 rounded-2xl border border-zinc-800/80 bg-[#0e111c]/60 p-4 backdrop-blur-md sm:p-5">
      <p className="text-xs font-medium text-zinc-400">
        <span className="font-bold text-white">{user.login}</span> · by repository count
      </p>
      <div className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-zinc-800">
        {user.languages.map((l) => (
          <div
            key={l.name}
            style={{ width: `${l.percent}%`, backgroundColor: l.color || accentColor }}
            title={`${l.name}: ${l.count} repos (${l.percent}%)`}
            className="h-full transition-all first:rounded-l-full last:rounded-r-full"
          />
        ))}
      </div>
      <div className="space-y-2 pt-1">
        {user.languages.map((l) => (
          <div key={l.name} className="flex items-center justify-between text-xs sm:text-sm">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: l.color || accentColor }}
              />
              <span className="font-medium text-zinc-200">{l.name}</span>
            </div>
            <span className="text-zinc-400 tabular-nums">
              {l.count} repo{l.count === 1 ? "" : "s"}
            </span>
          </div>
        ))}
        {user.languages.length === 0 && (
          <p className="text-xs text-zinc-500">No language data found</p>
        )}
      </div>
    </div>
  );
}

function TopReposCard({ user, fallbackColor }: { user: ComparedUser; fallbackColor: string }) {
  return (
    <div className="space-y-2">
      {user.topRepos.slice(0, 3).map((r) => (
        <div
          key={r.id}
          className="group flex items-center justify-between gap-3 rounded-xl border border-zinc-800/80 bg-[#0e111c]/60 p-3.5 transition-colors hover:bg-[#131726]"
        >
          <div className="min-w-0">
            <a
              href={r.url}
              target="_blank"
              rel="noreferrer"
              className="block truncate text-sm font-semibold text-zinc-200 transition-colors group-hover:text-white"
            >
              {r.name}
            </a>
            <div className="mt-0.5 flex items-center gap-1.5">
              {r.language && (
                <>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: r.languageColor || fallbackColor }}
                  />
                  <span className="text-[11px] text-zinc-400">{r.language}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1 text-xs font-medium text-zinc-400">
            <Star className="h-3.5 w-3.5 fill-amber-400/20 text-amber-400" />
            <span className="tabular-nums">{fmt(r.stars)} stars</span>
          </div>
        </div>
      ))}
      {user.topRepos.length === 0 && (
        <div className="rounded-xl border border-zinc-800 bg-[#0e111c]/40 p-4 text-center text-xs text-zinc-500">
          No public repositories found
        </div>
      )}
    </div>
  );
}

export const dynamic = "force-dynamic";

export default async function ComparePage({ searchParams }: Props) {
  const { user1, user2 } = await searchParams;

  // Empty state when either user is not provided
  if (!user1 || !user2) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#08090f] p-4 text-zinc-100">
        <Card className="w-full max-w-lg space-y-5 border-zinc-800 bg-[#0e111c]/80 p-8 text-center backdrop-blur-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
            <Users className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-xl font-bold tracking-tight text-white">
              Compare Any Two Developers
            </h1>
            <p className="text-xs text-zinc-400 sm:text-sm">
              Enter two GitHub usernames below to get a real side-by-side comparison.
            </p>
          </div>
          <CompareSearchBar initialU1={user1 || ""} initialU2={user2 || ""} />
          <div className="pt-2">
            <BackButton />
          </div>
        </Card>
      </main>
    );
  }

  // Real data fetching via GraphQL service
  let comparisonData;
  try {
    comparisonData = await compareGitHubUsers(user1, user2);
  } catch (err) {
    if (err instanceof ClientRateLimitError) {
      return <RateLimited retryAfter={err.retryAfter} isAnonymous={err.isAnonymous} />;
    }

    const message =
      err instanceof RateLimitError
        ? formatRateLimitMessage(err)
        : err instanceof GitHubGraphQLError
          ? err.message
          : "Failed to load real comparison from GitHub";

    return (
      <main className="flex min-h-screen items-center justify-center bg-[#08090f] p-4 text-zinc-100">
        <Card className="w-full max-w-md space-y-4 border-red-900/40 bg-[#0e111c]/80 p-8 text-center backdrop-blur-xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-400">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-white">Comparison Failed</h1>
          <p className="text-sm text-zinc-400">{message}</p>
          <div className="flex justify-center gap-3 pt-2">
            <BackButton />
          </div>
        </Card>
      </main>
    );
  }

  const { user1: a, user2: b, monthlyData, insight } = comparisonData;

  const recentlyViewed = [
    { label: a.login, href: `/profiles?username=${a.login}` },
    { label: b.login, href: `/profiles?username=${b.login}` },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-[#08090f] text-zinc-100 antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* ── Desktop Sidebar ─────────────────────────────────────────────── */}
      <div className="z-20 hidden h-full w-56 shrink-0 flex-col md:flex">
        <DashboardSidebar username={a.login} activeTab="compare" recentlyViewed={recentlyViewed} />
      </div>

      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[#08090f]">
        {/* Mobile Fixed Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-zinc-800/60 bg-[#08090f]/90 px-4 backdrop-blur-md md:hidden">
          <BrandLogo />
          <Link
            href="/"
            className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-400 transition-colors hover:text-white"
          >
            Home
          </Link>
        </header>

        <div className="relative z-10 mx-auto w-full max-w-5xl flex-1 space-y-7 overflow-y-auto px-4 py-6 sm:px-8">
          {/* Header Title */}
          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Compare developers
            </h1>
            <p className="text-xs text-zinc-400 sm:text-sm">
              Two real GitHub accounts, live metrics, last 12 months.
            </p>
          </div>

          {/* Interactive Search & Swap Bar */}
          <CompareSearchBar initialU1={a.login} initialU2={b.login} />

          {/* Profile Identity Cards */}
          <ScrollReveal className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div data-reveal>
              <ProfileCard user={a} accent="blue" />
            </div>
            <div data-reveal>
              <ProfileCard user={b} accent="amber" />
            </div>
          </ScrollReveal>

          {/* Dynamic Verdict Callout */}
          <p className="px-1 text-sm leading-relaxed font-medium text-zinc-300">
            {insight.verdict}
          </p>

          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-white">
                <Trophy className="h-4 w-4 text-amber-400" />
                <span>Head-to-Head Analysis &amp; Who is Better</span>
              </h2>
              <Badge
                variant="secondary"
                className="border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-300"
              >
                Leader: @{insight.overallWinner} ({insight.score.u1Wins} vs {insight.score.u2Wins})
              </Badge>
            </div>

            {/* 4 Core Domain Winner Cards */}
            <ScrollReveal className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {/* More Projects */}
              <div
                data-reveal
                className="space-y-1 rounded-xl border border-zinc-800 bg-[#0e111c]/70 p-4 backdrop-blur-md"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
                  <FolderGit2 className="h-4 w-4 text-indigo-400" />
                  <span>More Projects</span>
                </div>
                <div className="text-base font-bold text-white">@{insight.moreProjects.winner}</div>
                <p className="text-[11px] text-zinc-400">
                  {insight.moreProjects.count} public repos ({insight.moreProjects.diff} more)
                </p>
              </div>

              {/* Best Content & Stars */}
              <div
                data-reveal
                className="space-y-1 rounded-xl border border-zinc-800 bg-[#0e111c]/70 p-4 backdrop-blur-md"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
                  <Star className="h-4 w-4 text-amber-400" />
                  <span>Best Content &amp; Impact</span>
                </div>
                <div className="text-base font-bold text-white">@{insight.bestContent.winner}</div>
                <p className="text-[11px] text-zinc-400">
                  {insight.bestContent.stars.toLocaleString()} total stars (Top:{" "}
                  {insight.bestContent.topRepo})
                </p>
              </div>

              {/* Higher Activity */}
              <div
                data-reveal
                className="space-y-1 rounded-xl border border-zinc-800 bg-[#0e111c]/70 p-4 backdrop-blur-md"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
                  <Flame className="h-4 w-4 text-rose-400" />
                  <span>Highest Activity</span>
                </div>
                <div className="text-base font-bold text-white">@{insight.mostActive.winner}</div>
                <p className="text-[11px] text-zinc-400">
                  {insight.mostActive.contributions.toLocaleString()} contributions (1y)
                </p>
              </div>
            </ScrollReveal>

            {/* Language Breakdown & Specialization */}
            <div className="space-y-2 rounded-xl border border-zinc-800 bg-[#0e111c]/70 p-4 text-xs backdrop-blur-md">
              <div className="flex items-center gap-2 font-semibold text-zinc-300">
                <Code2 className="h-4 w-4 text-cyan-400" />
                <span>Languages &amp; Tech Stack Comparison</span>
              </div>
              <p className="leading-relaxed text-zinc-400">{insight.languageAnalysis.summary}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-0.5 text-[11px] text-blue-300">
                  @{a.login}: {insight.languageAnalysis.u1Langs.join(", ") || "General"}
                </span>
                <span className="rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-0.5 text-[11px] text-amber-300">
                  @{b.login}: {insight.languageAnalysis.u2Langs.join(", ") || "General"}
                </span>
              </div>
            </div>

            {/* Strengths Side-by-Side */}
            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div className="space-y-2 rounded-xl border border-blue-900/30 bg-[#0e111c]/60 p-3.5">
                <div className="font-semibold text-blue-400">Why @{a.login} shines:</div>
                <div className="space-y-1">
                  {insight.strengths.u1.map((s, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 text-zinc-300">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-amber-900/30 bg-[#0e111c]/60 p-3.5">
                <div className="font-semibold text-amber-400">Why @{b.login} shines:</div>
                <div className="space-y-1">
                  {insight.strengths.u2.map((s, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 text-zinc-300">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Numbers Section ───────────────────────────────────────────── */}
          <ScrollReveal className="space-y-3 pt-2">
            <h2 className="text-base font-bold tracking-tight text-white">Numbers</h2>
            <div className="space-y-1 rounded-2xl border border-zinc-800/80 bg-[#0e111c]/60 p-4 backdrop-blur-md sm:p-5">
              <AnimateMetrics>
                <StatRow label="Followers" v1={a.followers} v2={b.followers} />
                <StatRow label="Following" v1={a.following} v2={b.following} />
                <StatRow label="Public repos" v1={a.publicRepos} v2={b.publicRepos} />
                <StatRow label="Stars received" v1={a.totalStars} v2={b.totalStars} />
                <StatRow
                  label="Contributions"
                  v1={a.totalContributions}
                  v2={b.totalContributions}
                />
                <StatRow label="Commits" v1={a.totalCommits} v2={b.totalCommits} />
              </AnimateMetrics>
            </div>
          </ScrollReveal>

          {/* ── Contributions per Month Chart ─────────────────────────────── */}
          <ScrollReveal className="space-y-3 pt-2">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <h2 className="text-base font-bold tracking-tight text-white">
                Contributions per month
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
                <div className="flex items-center gap-1.5 text-zinc-300">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-sm bg-blue-500" />
                  <span className="max-w-[120px] truncate sm:max-w-none">@{a.login}</span>
                </div>
                <div className="flex items-center gap-1.5 text-zinc-300">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-sm bg-amber-500" />
                  <span className="max-w-[120px] truncate sm:max-w-none">@{b.login}</span>
                </div>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-zinc-800/80 bg-[#0e111c]/60 p-3 backdrop-blur-md sm:p-5">
              <MonthlyContributionChart data={monthlyData} u1Name={a.login} u2Name={b.login} />
            </div>
          </ScrollReveal>

          {/* ── Languages Section ─────────────────────────────────────────── */}
          <div className="space-y-3 pt-2">
            <h2 className="text-base font-bold tracking-tight text-white">Languages</h2>
            <ScrollReveal className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div data-reveal>
                <LanguagesCard user={a} accentColor="#3b82f6" />
              </div>
              <div data-reveal>
                <LanguagesCard user={b} accentColor="#f59e0b" />
              </div>
            </ScrollReveal>
          </div>

          <div className="space-y-3 pt-2 pb-6">
            <h2 className="text-base font-bold tracking-tight text-white">
              Most starred repositories
            </h2>
            <ScrollReveal className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div data-reveal>
                <TopReposCard user={a} fallbackColor="#3b82f6" />
              </div>
              <div data-reveal>
                <TopReposCard user={b} fallbackColor="#f59e0b" />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </div>
  );
}
