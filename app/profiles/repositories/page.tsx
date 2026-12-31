import { UserX, AlertCircle, RefreshCw, Star, GitFork, ArrowLeft } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { DashboardSidebar } from "@/components/user/dashboard-sidebar";
import { DashboardHeader } from "@/components/user/dashboard-header";
import { RepoListView } from "@/components/user/repo-list-view";
import ErrorPage from "@/components/shared/Error";
import { type GitHubRepo } from "@/components/user/repo-card";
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

interface Props {
  searchParams: Promise<{ username?: string }>;
}

export const dynamic = "force-dynamic";

export default async function UserReposPage({ searchParams }: Props) {
  const { username } = await searchParams;

  if (!username || !username.trim()) {
    return (
      <ErrorPage
        icon={AlertCircle}
        iconClass="bg-amber-500/10 text-amber-400 ring-amber-500/20"
        title="No Username Provided"
        description="Please provide a valid GitHub username to view repositories."
      />
    );
  }

  const cleanUsername = username.trim().replace(/^@/, "");
  let user: Awaited<ReturnType<typeof getProfileBundle>>["user"];
  let userRepos: Awaited<ReturnType<typeof getProfileBundle>>["repos"];

  try {
    const bundle = await getProfileBundle(cleanUsername);
    user = bundle.user;
    userRepos = bundle.repos;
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
        title="Unable to Fetch Repositories"
        description="An error occurred while fetching repositories. Please try again."
      />
    );
  }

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

  const recentlyViewed = [
    { label: "vercel/next.js", href: "#" },
    { label: "facebook/react", href: "#" },
    {
      label: user.login,
      href: `/profiles?username=${encodeURIComponent(user.login)}`,
    },
  ];

  const totalStars = repos.reduce((sum, r) => sum + r.stargazers_count, 0);
  const totalForks = repos.reduce((sum, r) => sum + r.forks_count, 0);

  return (
    <main className="flex h-screen overflow-hidden bg-[#08090f] text-zinc-100 antialiased">
      {/* ── Desktop Sidebar ──────────────────────────────────────────────── */}
      <div className="hidden h-full w-52 shrink-0 flex-col md:flex">
        <DashboardSidebar
          username={cleanUsername}
          activeTab="repos"
          recentlyViewed={recentlyViewed}
        />
      </div>

      {/* ── Main Content Area ────────────────────────────────────────────── */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Bar with Mobile Nav & Search */}
        <DashboardHeader
          username={cleanUsername}
          userUrl={user.url}
          activeTab="repos"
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
                        All Repositories
                      </h1>
                      <span className="shrink-0 rounded-full border border-indigo-500/30 bg-indigo-500/20 px-2 py-0.5 text-xs font-semibold text-indigo-400">
                        {user.repositories.totalCount}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400">
                      <span>
                        Created by <strong className="text-zinc-200">@{user.login}</strong>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Star className="h-3 w-3 text-amber-400" /> {totalStars.toLocaleString()}{" "}
                        stars
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <GitFork className="h-3 w-3 text-zinc-400" /> {totalForks.toLocaleString()}{" "}
                        forks
                      </span>
                    </div>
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

            {/* Repositories Interactive Grid View */}
            <RepoListView repos={repos} />

            {/* Footer */}
            <footer className="pt-6 pb-12 text-center text-xs text-zinc-700">
              <p>Slatex... repository explorer · Powered by public GitHub API</p>
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
