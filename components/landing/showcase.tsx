"use client";

import React, { useState } from "react";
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
} from "lucide-react";

interface ShowcaseProps {
  onSelectUser?: (username: string) => void;
}

export function Showcase({ onSelectUser }: ShowcaseProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"profile" | "compare" | "repo">("profile");

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-16">
      {/* Section Header */}
      <div className="mx-auto mb-6 max-w-2xl space-y-2 text-center sm:mb-10">
        <span className="text-[11px] font-bold tracking-wider text-indigo-400 uppercase sm:text-xs">
          Interactive Live Preview
        </span>
        <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl md:text-4xl">
          What Slatex reveals
        </h2>
        <p className="text-xs leading-relaxed text-zinc-400 sm:text-sm">
          Switch tabs to see real profile insights, head-to-head comparisons, and repo metrics.
        </p>
      </div>

      {/* Tab Switcher - Responsive on all screen sizes */}
      <div className="mb-5 flex justify-center sm:mb-8">
        <div className="inline-flex max-w-full overflow-x-auto rounded-xl border border-zinc-800 bg-[#0e111c] p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all sm:px-4 ${
              activeTab === "profile"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" suppressHydrationWarning />
            <span>Profile</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("compare")}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all sm:px-4 ${
              activeTab === "compare"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <GitCompare className="h-3.5 w-3.5" suppressHydrationWarning />
            <span>Compare</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("repo")}
            className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all sm:px-4 ${
              activeTab === "repo"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <FolderGit2 className="h-3.5 w-3.5" suppressHydrationWarning />
            <span>Repository</span>
          </button>
        </div>
      </div>

      {/* Preview Container */}
      <div className="rounded-2xl border border-zinc-800 bg-[#0e111c] p-4 shadow-xl sm:p-8">
        {/* TAB 1: Profile Analytics */}
        {activeTab === "profile" && (
          <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col justify-between gap-3 border-b border-zinc-800/80 pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-indigo-500/40 bg-indigo-600/30 text-base font-bold text-white sm:h-14 sm:w-14 sm:text-xl">
                  RV
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white sm:text-xl">Ritesh V</h3>
                    <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                      Active Contributor
                    </span>
                  </div>
                  <p className="font-mono text-xs text-zinc-400">@ritesh5585</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (onSelectUser) onSelectUser("ritesh5585");
                  else router.push("/profiles?username=ritesh5585");
                }}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-indigo-500 sm:w-auto"
              >
                <span>Inspect profile</span>
                <ArrowRight className="h-3.5 w-3.5" suppressHydrationWarning />
              </button>
            </div>

            {/* Metrics Grid: 2 columns on mobile, 4 on desktop */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
              <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                <span className="text-[11px] text-zinc-400">Public Repos</span>
                <p className="mt-0.5 text-lg font-bold text-white tabular-nums sm:text-2xl">48</p>
                <span className="mt-0.5 flex items-center gap-1 text-[10px] text-emerald-400">
                  <TrendingUp className="h-3 w-3" suppressHydrationWarning /> +12 this year
                </span>
              </div>
              <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                <span className="text-[11px] text-zinc-400">Annual Commits</span>
                <p className="mt-0.5 text-lg font-bold text-white tabular-nums sm:text-2xl">
                  1,482
                </p>
                <span className="mt-0.5 block text-[10px] text-indigo-400">94% Consistency</span>
              </div>
              <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                <span className="text-[11px] text-zinc-400">Total Stars</span>
                <p className="mt-0.5 text-lg font-bold text-white tabular-nums sm:text-2xl">840+</p>
                <span className="mt-0.5 flex items-center gap-1 text-[10px] text-amber-400">
                  <Star className="h-3 w-3 fill-amber-400" suppressHydrationWarning /> 15 Repos
                </span>
              </div>
              <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                <span className="text-[11px] text-zinc-400">Primary Stack</span>
                <p className="mt-0.5 text-base font-bold text-white sm:text-xl">TypeScript</p>
                <span className="mt-0.5 block text-[10px] text-purple-400">Polyglot Verified</span>
              </div>
            </div>

            {/* Language bar */}
            <div className="space-y-2.5 rounded-xl border border-zinc-800/80 bg-[#131626] p-3.5 sm:p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold text-zinc-300">
                  <Code2 className="h-3.5 w-3.5 text-indigo-400" suppressHydrationWarning />
                  Byte-Weighted Language Share
                </span>
                <span className="font-mono text-[11px] text-zinc-500">48 repos</span>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  style={{ width: "56%" }}
                  className="h-full bg-blue-500"
                  title="TypeScript 56%"
                />
                <div
                  style={{ width: "24%" }}
                  className="h-full bg-amber-400"
                  title="JavaScript 24%"
                />
                <div style={{ width: "12%" }} className="h-full bg-cyan-400" title="Python 12%" />
                <div style={{ width: "8%" }} className="h-full bg-purple-500" title="Rust 8%" />
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-zinc-400">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-blue-500" /> TypeScript 56%
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-amber-400" /> JavaScript 24%
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-cyan-400" /> Python 12%
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-purple-500" /> Rust 8%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Versus Compare */}
        {activeTab === "compare" && (
          <div className="space-y-4">
            <div className="flex flex-col justify-between gap-3 border-b border-zinc-800/80 pb-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-bold text-white sm:text-xl">Head-to-Head Compare</h3>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Benchmark two engineers across contributions, stars, and languages.
                </p>
              </div>
              <button
                type="button"
                onClick={() => router.push("/compare?user1=torvalds&user2=antirez")}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-indigo-500 sm:w-auto"
              >
                <span>Launch compare</span>
                <ArrowRight className="h-3.5 w-3.5" suppressHydrationWarning />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-2.5 rounded-xl border border-indigo-500/30 bg-[#131626] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-indigo-500/40 bg-indigo-600/30 text-sm font-bold text-white">
                      LT
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Linus Torvalds</h4>
                      <span className="font-mono text-[11px] text-zinc-400">@torvalds</span>
                    </div>
                  </div>
                  <span className="flex items-center gap-1 rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-400">
                    <Award className="h-3 w-3" suppressHydrationWarning /> Kernel
                  </span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between border-b border-zinc-800/80 py-1">
                    <span className="text-zinc-400">Followers</span>
                    <span className="font-semibold text-white tabular-nums">220,000+</span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-800/80 py-1">
                    <span className="text-zinc-400">Primary Language</span>
                    <span className="font-semibold text-blue-400">C (94%)</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-zinc-400">Top Repository</span>
                    <span className="font-mono text-indigo-300">linux (180k+ ★)</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 rounded-xl border border-purple-500/30 bg-[#131626] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-purple-500/40 bg-purple-600/30 text-sm font-bold text-white">
                      SS
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Salvatore Sanfilippo</h4>
                      <span className="font-mono text-[11px] text-zinc-400">@antirez</span>
                    </div>
                  </div>
                  <span className="flex items-center gap-1 rounded border border-purple-500/30 bg-purple-500/10 px-2 py-0.5 text-[10px] font-semibold text-purple-400">
                    <Award className="h-3 w-3" suppressHydrationWarning /> Redis
                  </span>
                </div>
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between border-b border-zinc-800/80 py-1">
                    <span className="text-zinc-400">Followers</span>
                    <span className="font-semibold text-white tabular-nums">38,000+</span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-800/80 py-1">
                    <span className="text-zinc-400">Primary Language</span>
                    <span className="font-semibold text-purple-400">C / Tcl (88%)</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-zinc-400">Top Repository</span>
                    <span className="font-mono text-purple-300">redis (68k+ ★)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Repo Deep Dive */}
        {activeTab === "repo" && (
          <div className="space-y-4">
            <div className="flex flex-col justify-between gap-3 border-b border-zinc-800/80 pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-500/40 bg-cyan-600/20 text-cyan-400">
                  <FolderGit2 className="h-5 w-5" suppressHydrationWarning />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white sm:text-xl">facebook / react</h3>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    The library for web and native user interfaces.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => router.push("/repo?owner=facebook&repo=react")}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-indigo-500 sm:w-auto"
              >
                <span>Inspect repository</span>
                <ArrowRight className="h-3.5 w-3.5" suppressHydrationWarning />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
              <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                <span className="text-[11px] text-zinc-400">Stars</span>
                <p className="mt-0.5 flex items-center gap-1 text-lg font-bold text-white sm:text-xl">
                  <Star
                    className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                    suppressHydrationWarning
                  />{" "}
                  228k
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                <span className="text-[11px] text-zinc-400">Forks</span>
                <p className="mt-0.5 flex items-center gap-1 text-lg font-bold text-white sm:text-xl">
                  <GitFork className="h-3.5 w-3.5 text-indigo-400" suppressHydrationWarning /> 46.2k
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                <span className="text-[11px] text-zinc-400">License</span>
                <p className="mt-0.5 text-base font-bold text-white sm:text-lg">MIT</p>
              </div>
              <div className="rounded-xl border border-zinc-800/80 bg-[#131626] p-3 sm:p-4">
                <span className="text-[11px] text-zinc-400">Branch</span>
                <p className="mt-0.5 font-mono text-base font-bold text-indigo-300 sm:text-lg">
                  main
                </p>
              </div>
            </div>

            {/* Commit pulse preview */}
            <div className="space-y-2 rounded-xl border border-zinc-800/80 bg-[#131626] p-3.5 sm:p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-300">Commit Cadence</span>
                <span className="text-[11px] font-medium text-emerald-400">Active Development</span>
              </div>
              <div className="flex h-9 items-end gap-1 pt-1">
                {[40, 65, 30, 85, 50, 95, 70, 80, 45, 90, 60, 75, 55, 85, 90, 100].map((val, i) => (
                  <div
                    key={i}
                    style={{ height: `${val}%` }}
                    className="flex-1 rounded-xs bg-indigo-500/70"
                  />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
