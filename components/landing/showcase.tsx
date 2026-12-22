"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  UserCheck,
  GitCompare,
  FolderGit2,
  ArrowRight,
  Star,
  GitFork,
  Code2,
  TrendingUp,
  Award,
  RefreshCw,
} from "lucide-react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import type { ShowcaseData } from "@/lib/api/github/services/showcase";

interface ShowcaseProps {
  onSelectUser?: (username: string) => void;
}

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toLocaleString();
}

export function Showcase({ onSelectUser }: ShowcaseProps) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [activeTab, setActiveTab] = useState<"profile" | "compare" | "repo">("profile");
  const [data, setData] = useState<ShowcaseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState(false);
  const [paused, setPaused] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDeveloper = useCallback(async (nextIndex?: number) => {
    setError(null);

    try {
      const qs = typeof nextIndex === "number" ? `?index=${nextIndex}` : "";
      const res = await fetch(`/api/github/showcase${qs}`);
      if (!res.ok) {
        throw new Error("Failed to load live GitHub preview");
      }
      const json: ShowcaseData = await res.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load live preview");
    } finally {
      setLoading(false);
      setSwitching(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/github/showcase")
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load live GitHub preview");
        return (await res.json()) as ShowcaseData;
      })
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Unable to load live preview");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (paused || !data) return;
    const timer = setInterval(() => {
      setSwitching(true);
      void loadDeveloper((data.index + 1) % data.totalDevelopers);
    }, 12000);
    return () => clearInterval(timer);
  }, [paused, data, loadDeveloper]);

  const handleNextDeveloper = () => {
    setSwitching(true);
    const nextIdx = data ? (data.index + 1) % data.totalDevelopers : 0;
    void loadDeveloper(nextIdx);
  };

  const handleTabClick = (tab: "profile" | "compare" | "repo", index: number) => {
    setActiveTab(tab);
    const st = stRef.current;
    if (st) {
      const targetProgress = index === 0 ? 0 : index === 1 ? 0.5 : 1;
      const top = st.start + (st.end - st.start) * targetProgress;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  useGSAP(
    () => {
      if (loading || !data) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const panels = gsap.utils.toArray<HTMLElement>("[data-showcase-panel]");
        const indicator = sectionRef.current?.querySelector<HTMLElement>("[data-tab-indicator]");
        if (panels.length < 3) return;

        const [pProfile, pCompare, pRepo] = panels;
        gsap.set(pProfile, { opacity: 1, y: 0, pointerEvents: "auto" });
        gsap.set([pCompare, pRepo], { opacity: 0, y: 16, pointerEvents: "none" });
        if (indicator) gsap.set(indicator, { xPercent: 0 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 10%",
            end: "+=250%",
            pin: true,
            scrub: 0.6,
            onUpdate: (self) => {
              stRef.current = self;
              const p = self.progress;
              const nextTab = p < 0.33 ? "profile" : p < 0.67 ? "compare" : "repo";
              setActiveTab((prev) => (prev === nextTab ? prev : nextTab));
            },
          },
        });

        stRef.current = tl.scrollTrigger ?? null;

        tl.to(
          pProfile,
          { opacity: 0, y: -16, pointerEvents: "none", duration: 0.4, ease: "power2.out" },
          0.15,
        )
          .to(
            pCompare,
            { opacity: 1, y: 0, pointerEvents: "auto", duration: 0.4, ease: "power2.out" },
            0.25,
          )
          .to(indicator ?? {}, { xPercent: 100, duration: 0.4, ease: "power2.out" }, 0.25)
          .to(
            pCompare,
            { opacity: 0, y: -16, pointerEvents: "none", duration: 0.4, ease: "power2.out" },
            0.65,
          )
          .to(
            pRepo,
            { opacity: 1, y: 0, pointerEvents: "auto", duration: 0.4, ease: "power2.out" },
            0.75,
          )
          .to(indicator ?? {}, { xPercent: 200, duration: 0.4, ease: "power2.out" }, 0.75)
          .to({}, { duration: 0.25 });

        if (typeof document !== "undefined" && document.fonts?.ready) {
          void document.fonts.ready.then(() => ScrollTrigger.refresh());
        }

        return () => {
          stRef.current = null;
        };
      });
    },
    { scope: sectionRef, dependencies: [loading, Boolean(data)], revertOnUpdate: true },
  );

  return (
    <section ref={sectionRef} className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-16">
      {/* Section Header */}
      <div className="mx-auto mb-6 max-w-2xl space-y-2 text-center sm:mb-10">
        <span className="text-[11px] font-bold tracking-wider text-indigo-400 uppercase sm:text-xs">
          Interactive Live Preview
        </span>
        <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl md:text-4xl">
          What Slatex reveals
        </h2>
        <p className="text-xs leading-relaxed text-zinc-400 sm:text-sm">
          Live GitHub data rotating across active open-source engineers.
        </p>
      </div>

      {/* Tab Switcher + Live Rotate Control */}
      <div className="mb-5 flex flex-wrap items-center justify-center gap-3 sm:mb-8">
        <div className="relative inline-grid max-w-full grid-cols-3 overflow-x-auto rounded-xl border border-zinc-800 bg-[#0e111c] p-1 shadow-sm">
          <span
            data-tab-indicator
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 left-1 hidden w-[calc((100%-8px)/3)] rounded-lg bg-indigo-600 shadow-sm md:block"
          />
          <button
            type="button"
            onClick={() => handleTabClick("profile", 0)}
            className={`relative z-10 flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:px-4 ${
              activeTab === "profile"
                ? "bg-indigo-600 text-white shadow-sm md:bg-transparent md:shadow-none"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" suppressHydrationWarning />
            <span>Profile</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabClick("compare", 1)}
            className={`relative z-10 flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:px-4 ${
              activeTab === "compare"
                ? "bg-indigo-600 text-white shadow-sm md:bg-transparent md:shadow-none"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" suppressHydrationWarning />
            <span>Compare</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabClick("repo", 2)}
            className={`relative z-10 flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:px-4 ${
              activeTab === "repo"
                ? "bg-indigo-600 text-white shadow-sm md:bg-transparent md:shadow-none"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <FolderGit2 className="h-3.5 w-3.5" suppressHydrationWarning />
            <span>Repository</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleNextDeveloper}
          disabled={loading || switching}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-800 bg-[#0e111c] px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white disabled:opacity-50"
          title="Load another active GitHub developer"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 text-indigo-400 ${switching ? "animate-spin" : ""}`}
            suppressHydrationWarning
          />
          <span>Switch user</span>
        </button>
      </div>

      {/* Preview Container */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="rounded-2xl border border-zinc-800 bg-[#0e111c] p-4 shadow-xl sm:p-8"
      >
        {loading ? (
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 animate-pulse rounded-xl bg-zinc-800" />
                <div className="space-y-2">
                  <div className="h-4 w-36 animate-pulse rounded bg-zinc-800" />
                  <div className="h-3 w-24 animate-pulse rounded bg-zinc-800" />
                </div>
              </div>
              <div className="h-8 w-28 animate-pulse rounded-lg bg-zinc-800" />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[0, 1, 2, 3].map((k) => (
                <div key={k} className="h-24 animate-pulse rounded-xl bg-[#131626]" />
              ))}
            </div>
            <div className="h-20 animate-pulse rounded-xl bg-[#131626]" />
          </div>
        ) : error || !data ? (
          <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
            <p className="text-sm text-zinc-400">{error ?? "Live preview unavailable."}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                void loadDeveloper();
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <div className="md:grid md:grid-cols-1">
            {/* TAB 1: Profile Analytics */}
            <div
              data-showcase-panel="profile"
              className={`space-y-4 sm:space-y-6 md:col-start-1 md:row-start-1 ${
                activeTab === "profile" ? "block" : "hidden md:block"
              }`}
            >
              <div className="flex flex-col justify-between gap-3 border-b border-zinc-800/80 pb-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <Image
                    src={data.profile.avatarUrl}
                    alt={data.profile.name}
                    width={56}
                    height={56}
                    className="h-11 w-11 shrink-0 rounded-xl border border-indigo-500/40 object-cover sm:h-14 sm:w-14"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-white sm:text-xl">
                        {data.profile.name}
                      </h3>
                      <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                        Live GitHub Profile
                      </span>
                    </div>
                    <p className="font-mono text-xs text-zinc-400">@{data.profile.login}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (onSelectUser) onSelectUser(data.profile.login);
                    else
                      router.push(`/profiles?username=${encodeURIComponent(data.profile.login)}`);
                  }}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-indigo-500 sm:w-auto"
                >
                  <span>Inspect profile</span>
                  <ArrowRight className="h-3.5 w-3.5" suppressHydrationWarning />
                </button>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
                <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                  <span className="text-[11px] text-zinc-400">Public Repos</span>
                  <p className="mt-0.5 text-lg font-bold text-white tabular-nums sm:text-2xl">
                    {data.profile.publicRepos.toLocaleString()}
                  </p>
                  <span className="mt-0.5 flex items-center gap-1 text-[10px] text-emerald-400">
                    <TrendingUp className="h-3 w-3" suppressHydrationWarning />{" "}
                    {formatCompact(data.profile.followers)} followers
                  </span>
                </div>
                <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                  <span className="text-[11px] text-zinc-400">Annual Contributions</span>
                  <p className="mt-0.5 text-lg font-bold text-white tabular-nums sm:text-2xl">
                    {data.profile.annualContributions.toLocaleString()}
                  </p>
                  <span className="mt-0.5 block text-[10px] text-indigo-400">
                    {data.profile.consistencyPct}% Active Days
                  </span>
                </div>
                <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                  <span className="text-[11px] text-zinc-400">Total Stars</span>
                  <p className="mt-0.5 text-lg font-bold text-white tabular-nums sm:text-2xl">
                    {formatCompact(data.profile.totalStars)}
                  </p>
                  <span className="mt-0.5 flex items-center gap-1 text-[10px] text-amber-400">
                    <Star className="h-3 w-3 fill-amber-400" suppressHydrationWarning />{" "}
                    {data.profile.starredRepos} Starred Repos
                  </span>
                </div>
                <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                  <span className="text-[11px] text-zinc-400">Primary Stack</span>
                  <p className="mt-0.5 truncate text-base font-bold text-white sm:text-xl">
                    {data.profile.primaryLanguage}
                  </p>
                  <span className="mt-0.5 block text-[10px] text-purple-400">
                    {data.profile.primaryLanguagePercent}% of repositories
                  </span>
                </div>
              </div>

              {/* Language bar */}
              <div className="space-y-2.5 rounded-xl border border-zinc-800/80 bg-[#131626] p-3.5 sm:p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-zinc-300">
                    <Code2 className="h-3.5 w-3.5 text-indigo-400" suppressHydrationWarning />
                    Repository Language Share
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500">
                    {data.profile.publicRepos} repos
                  </span>
                </div>
                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
                  {data.profile.languages.map((lang) => (
                    <div
                      key={lang.name}
                      style={{ width: `${lang.percent}%`, backgroundColor: lang.color }}
                      className="h-full"
                      title={`${lang.name} ${lang.percent}%`}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-zinc-400">
                  {data.profile.languages.map((lang) => (
                    <span key={lang.name} className="flex items-center gap-1">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: lang.color }}
                      />
                      {lang.name} {lang.percent}%
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* TAB 2: Versus Compare */}
            <div
              data-showcase-panel="compare"
              className={`space-y-4 md:col-start-1 md:row-start-1 ${
                activeTab === "compare" ? "block" : "hidden md:block"
              }`}
            >
              <div className="flex flex-col justify-between gap-3 border-b border-zinc-800/80 pb-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-base font-bold text-white sm:text-xl">
                    Head-to-Head Compare
                  </h3>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Benchmark two active engineers across followers, stars, and languages.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/compare?user1=${encodeURIComponent(data.profile.login)}&user2=${encodeURIComponent(data.opponent.login)}`,
                    )
                  }
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-indigo-500 sm:w-auto"
                >
                  <span>Launch compare</span>
                  <ArrowRight className="h-3.5 w-3.5" suppressHydrationWarning />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  {
                    dev: data.profile,
                    borderClass: "border-indigo-500/30",
                    badgeClass: "border-amber-500/30 bg-amber-500/10 text-amber-400",
                    langClass: "text-blue-400",
                    repoClass: "text-indigo-300",
                  },
                  {
                    dev: data.opponent,
                    borderClass: "border-purple-500/30",
                    badgeClass: "border-purple-500/30 bg-purple-500/10 text-purple-400",
                    langClass: "text-purple-400",
                    repoClass: "text-purple-300",
                  },
                ].map(({ dev, borderClass, badgeClass, langClass, repoClass }) => (
                  <div
                    key={dev.login}
                    className={`space-y-2.5 rounded-xl border ${borderClass} bg-[#131626] p-4`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Image
                          src={dev.avatarUrl}
                          alt={dev.name}
                          width={36}
                          height={36}
                          className="h-9 w-9 shrink-0 rounded-lg border border-zinc-700 object-cover"
                        />
                        <div className="min-w-0">
                          <h4 className="truncate text-sm font-bold text-white">{dev.name}</h4>
                          <span className="font-mono text-[11px] text-zinc-400">@{dev.login}</span>
                        </div>
                      </div>
                      <span
                        className={`flex shrink-0 items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-semibold ${badgeClass}`}
                      >
                        <Award className="h-3 w-3" suppressHydrationWarning />
                        {formatCompact(dev.annualContributions)} contrib
                      </span>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between border-b border-zinc-800/80 py-1">
                        <span className="text-zinc-400">Followers</span>
                        <span className="font-semibold text-white tabular-nums">
                          {dev.followers.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-zinc-800/80 py-1">
                        <span className="text-zinc-400">Primary Language</span>
                        <span className={`font-semibold ${langClass}`}>
                          {dev.primaryLanguage} ({dev.primaryLanguagePercent}%)
                        </span>
                      </div>
                      <div className="flex justify-between gap-2 py-1">
                        <span className="shrink-0 text-zinc-400">Top Repository</span>
                        <span className={`truncate font-mono ${repoClass}`}>
                          {dev.topRepo
                            ? `${dev.topRepo.name} (${formatCompact(dev.topRepo.stars)} ★)`
                            : "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* TAB 3: Repo Deep Dive */}
            <div
              data-showcase-panel="repo"
              className={`space-y-4 md:col-start-1 md:row-start-1 ${
                activeTab === "repo" ? "block" : "hidden md:block"
              }`}
            >
              <div className="flex flex-col justify-between gap-3 border-b border-zinc-800/80 pb-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-500/40 bg-cyan-600/20 text-cyan-400">
                    <FolderGit2 className="h-5 w-5" suppressHydrationWarning />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold text-white sm:text-xl">
                      {data.repo.owner} / {data.repo.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-zinc-400">
                      {data.repo.description ?? "Public open-source repository."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/repo?owner=${encodeURIComponent(data.repo.owner)}&repo=${encodeURIComponent(data.repo.name)}`,
                    )
                  }
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-indigo-500 sm:w-auto"
                >
                  <span>Inspect repository</span>
                  <ArrowRight className="h-3.5 w-3.5" suppressHydrationWarning />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
                <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                  <span className="text-[11px] text-zinc-400">Stars</span>
                  <p className="mt-0.5 flex items-center gap-1 text-lg font-bold text-white tabular-nums sm:text-xl">
                    <Star
                      className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                      suppressHydrationWarning
                    />
                    {formatCompact(data.repo.stars)}
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                  <span className="text-[11px] text-zinc-400">Forks</span>
                  <p className="mt-0.5 flex items-center gap-1 text-lg font-bold text-white tabular-nums sm:text-xl">
                    <GitFork className="h-3.5 w-3.5 text-indigo-400" suppressHydrationWarning />
                    {formatCompact(data.repo.forks)}
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                  <span className="text-[11px] text-zinc-400">License</span>
                  <p className="mt-0.5 truncate text-base font-bold text-white sm:text-lg">
                    {data.repo.license}
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                  <span className="text-[11px] text-zinc-400">Branch</span>
                  <p className="mt-0.5 truncate font-mono text-base font-bold text-indigo-300 sm:text-lg">
                    {data.repo.defaultBranch}
                  </p>
                </div>
              </div>

              {/* Commit pulse preview */}
              <div className="space-y-2 rounded-xl border border-zinc-800/80 bg-[#131626] p-3.5 sm:p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-300">Weekly Commit Cadence</span>
                  <span className="text-[11px] font-medium text-emerald-400">
                    {data.repo.commitPulse.length > 0
                      ? `Last ${data.repo.commitPulse.length} weeks`
                      : "Live stats syncing"}
                  </span>
                </div>
                <div className="flex h-9 items-end gap-1 pt-1">
                  {(data.repo.commitPulse.length > 0
                    ? data.repo.commitPulse
                    : [20, 20, 20, 20, 20, 20, 20, 20]
                  ).map((val, i) => (
                    <div
                      key={i}
                      style={{ height: `${val}%` }}
                      className="flex-1 rounded-xs bg-indigo-500/70"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
