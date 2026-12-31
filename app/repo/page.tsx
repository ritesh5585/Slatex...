import { after } from "next/server";
import { AlertCircle, UserX } from "lucide-react";
import { recordLookup } from "@/lib/db/queries/lookups";
import { Card } from "@/components/ui/card";
import { RepoLayout as RepoPageClient } from "@/components/repo/repo-layout";
import { CommitActivity } from "@/components/repo/commit-activity";
import { CommitTimeline } from "@/components/repo/commit-timeline";
import { ContributorsList } from "@/components/repo/contributors-list";
import { LanguagePie } from "@/components/repo/language-pie";
import { ReadmeViewer } from "@/components/repo/readme-viewer";
import { RepoHeader } from "@/components/repo/repo-header";
import { RepoStats } from "@/components/repo/repo-stats";
import ErrorShell from "@/components/shared/Error";
import {
  getCommitHistory,
  getRepoBundle,
  getRepoCommitActivity,
  getRepoContributors,
  getNeedsReconnect,
  formatRateLimitMessage,
  NotFoundError,
  RateLimitError,
  ClientRateLimitError,
} from "@/lib/github";
import { RateLimited } from "@/components/shared/rate-limited";
import { ReconnectBanner } from "@/components/shared/reconnect-banner";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { ownerSchema, repoSchema } from "@/lib/shared/validation";

interface Props {
  searchParams: Promise<{ owner?: string; repo?: string; url?: string }>;
}

function parseRepoParams({ owner, repo, url }: Awaited<Props["searchParams"]>) {
  if (owner?.trim() && repo?.trim()) {
    return { owner: owner.trim(), name: repo.trim().replace(/\.git$/, "") };
  }
  if (!url) return { owner: "", name: "" };
  try {
    const parsed = new URL(url.startsWith("http") ? url : `https://${url}`);
    const [parsedOwner = "", parsedName = ""] = parsed.pathname.split("/").filter(Boolean);
    return { owner: parsedOwner, name: parsedName.replace(/\.git$/, "") };
  } catch {
    return { owner: "", name: "" };
  }
}

export const dynamic = "force-dynamic";

export default async function RepoPage({ searchParams }: Props) {
  const { owner, name } = parseRepoParams(await searchParams);
  if (!ownerSchema.safeParse(owner).success || !repoSchema.safeParse(name).success) {
    return (
      <ErrorShell
        icon={AlertCircle}
        iconClass="bg-amber-500/10 text-amber-400 ring-amber-500/20"
        title="Invalid Repository"
        description="Provide a GitHub repo URL or owner and repository name."
      />
    );
  }

  let data;
  try {
    data = await Promise.all([
      getRepoBundle(owner, name),
      getCommitHistory(owner, name, 30).catch(() => []),
      getRepoContributors(owner, name),
      getRepoCommitActivity(owner, name),
    ]);
  } catch (error) {
    if (error instanceof NotFoundError) {
      return (
        <ErrorShell
          icon={UserX}
          iconClass="bg-red-500/10 text-red-400 ring-red-500/20"
          title="Repository Not Found"
          description={`${owner}/${name} is private or does not exist.`}
        />
      );
    }
    if (error instanceof ClientRateLimitError) {
      return <RateLimited retryAfter={error.retryAfter} isAnonymous={error.isAnonymous} />;
    }
    if (error instanceof RateLimitError) {
      return (
        <ErrorShell
          icon={AlertCircle}
          iconClass="bg-amber-500/10 text-amber-400 ring-amber-500/20"
          title="API Rate Limit Reached"
          description={formatRateLimitMessage(error)}
        />
      );
    }
    return (
      <ErrorShell
        icon={AlertCircle}
        iconClass="bg-red-500/10 text-red-400 ring-red-500/20"
        title="Unable to Fetch Repository"
        description="GitHub data could not be loaded. Please try again."
      />
    );
  }

  after(() => recordLookup("repo", `${owner}/${name}`));

  const [bundle, commits, contributors, activity] = data;
  const { repo, languageEdges, readme } = bundle;
  const languages = Object.fromEntries(languageEdges.map(({ node, size }) => [node.name, size]));

  return (
    <>
      {getNeedsReconnect() && (
        <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
          <ReconnectBanner />
        </div>
      )}
      <RepoPageClient
        owner={owner}
        repoName={name}
        repoUrl={repo.url}
        homepage={repo.homepageUrl}
        description={repo.description}
        license={repo.licenseInfo?.spdxId ?? null}
        createdAt={repo.createdAt}
        pushedAt={repo.pushedAt}
        defaultBranch={repo.defaultBranchRef?.name ?? null}
      >
        <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
          {/* ── Overview ─────────────────────────────────────────────────── */}
          <section id="repo-section-overview" className="scroll-mt-20 space-y-5">
            <ScrollReveal className="space-y-5">
              <RepoHeader repo={repo} />
              <RepoStats
                repo={repo}
                contributorCount={contributors.length}
                pullRequestCount={repo.pullRequests?.totalCount}
              />
            </ScrollReveal>
          </section>

          {/* ── Activity ─────────────────────────────────────────────────── */}
          <section id="repo-section-activity" className="scroll-mt-20">
            <ScrollReveal>
              <CommitActivity activity={activity} />
            </ScrollReveal>
          </section>

          {/* ── Commits ──────────────────────────────────────────────────── */}
          <section id="repo-section-commits" className="scroll-mt-20">
            <ScrollReveal>
              <CommitTimeline commits={commits} owner={owner} repoName={name} />
            </ScrollReveal>
          </section>

          {/* ── People ───────────────────────────────────────────────────── */}
          <section id="repo-section-people" className="scroll-mt-20">
            <ScrollReveal className="grid grid-cols-1 gap-5 lg:grid-cols-5">
              <div data-reveal className="lg:col-span-3">
                <ContributorsList contributors={contributors} />
              </div>
              <div data-reveal className="lg:col-span-2">
                <LanguagePie languages={languages} />
              </div>
            </ScrollReveal>
          </section>

          {/* ── Releases placeholder ─────────────────────────────────────── */}
          <section id="repo-section-releases" className="scroll-mt-20">
            <ScrollReveal>
              <Card className="repo-card-anim border-zinc-800/60 bg-zinc-900/40 p-5 backdrop-blur-md">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-white">Releases</h2>
                  <a
                    href={`${repo.url}/releases`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-indigo-400 transition-colors hover:text-indigo-300"
                  >
                    View all
                  </a>
                </div>
                <a
                  href={`${repo.url}/releases`}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center gap-3 rounded-xl border border-zinc-800/60 p-3 transition-colors hover:bg-zinc-800/30"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 ring-1 ring-indigo-500/20">
                    <span className="text-lg text-indigo-400">🏷</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-200 transition-colors group-hover:text-white">
                      View all releases on GitHub
                    </p>
                    <p className="text-xs text-zinc-500">
                      {owner}/{name}
                    </p>
                  </div>
                </a>
              </Card>
            </ScrollReveal>
          </section>

          {/* ── README ───────────────────────────────────────────────────── */}
          <section id="repo-section-readme" className="scroll-mt-20 pb-8">
            <ScrollReveal>
              <ReadmeViewer
                content={readme ?? ""}
                owner={owner}
                repoName={name}
                branch={repo.defaultBranchRef?.name}
              />
            </ScrollReveal>
          </section>

          {/* Footer */}
          <footer className="pb-6 text-center text-xs text-zinc-700">
            Repository dashboard generated from public GitHub data · Slatex
          </footer>
        </div>
      </RepoPageClient>
    </>
  );
}
