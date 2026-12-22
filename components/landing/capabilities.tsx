"use client";

import React, { useRef } from "react";
import { Zap, Layers, GitCompare, Activity, FileCode2, ShieldCheck } from "lucide-react";
import { useReveal } from "@/lib/gsap";

export function Capabilities() {
  const sectionRef = useRef<HTMLElement>(null);
  useReveal(sectionRef);
  const capabilities = [
    {
      icon: <Zap className="h-3.5 w-3.5 text-amber-400" suppressHydrationWarning />,
      title: "Real-Time GraphQL",
      subtitle: "Zero stale scrapers; direct GitHub v4 API queries.",
      tag: "Live API",
    },
    {
      icon: <Layers className="h-3.5 w-3.5 text-blue-400" suppressHydrationWarning />,
      title: "Polyglot Byte Share",
      subtitle: "Accurate code byte weight across all public repos.",
      tag: "Byte-Accurate",
    },
    {
      icon: <GitCompare className="h-3.5 w-3.5 text-purple-400" suppressHydrationWarning />,
      title: "Side-by-Side Versus",
      subtitle: "Direct head-to-head metric comparison & verdict.",
      tag: "Compare",
    },
    {
      icon: <Activity className="h-3.5 w-3.5 text-rose-400" suppressHydrationWarning />,
      title: "Commit Heatmaps",
      subtitle: "Annual streak tracking & engineering velocity.",
      tag: "12 Months",
    },
    {
      icon: <FileCode2 className="h-3.5 w-3.5 text-emerald-400" suppressHydrationWarning />,
      title: "Repo Intelligence",
      subtitle: "Tech stack, stars, forks & README TOC viewer.",
      tag: "Deep Scan",
    },
    {
      icon: <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" suppressHydrationWarning />,
      title: "Redis Edge Shield",
      subtitle: "Sub-millisecond repeat hits, zero rate limits.",
      tag: "Cached",
    },
  ];

  return (
    <section ref={sectionRef} className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-12">
      {/* Header */}
      <div data-reveal className="mx-auto mb-5 max-w-xl space-y-1 text-left sm:mb-8 sm:text-center">
        <span className="text-[11px] font-bold tracking-widest text-indigo-400 uppercase">
          Core Capabilities
        </span>
        <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl md:text-3xl">
          Engineered for developer clarity
        </h2>
      </div>

      {/* 2 Cards per row on Mobile, 3 on Desktop, reduced height */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 lg:grid-cols-3">
        {capabilities.map((cap) => (
          <div
            key={cap.title}
            data-reveal
            className="group relative flex flex-col justify-between rounded-xl border border-zinc-800/90 bg-[#0e111c]/90 p-3 shadow-sm transition-all duration-150 hover:border-zinc-700 hover:bg-[#121524] sm:p-4"
          >
            <div>
              <div className="mb-2 flex items-center justify-between gap-1">
                <div className="shrink-0 rounded-md border border-zinc-800 bg-zinc-900 p-1.5">
                  {cap.icon}
                </div>
                <span className="shrink-0 rounded border border-zinc-800 bg-zinc-900/80 px-1.5 py-0.5 text-[9px] font-semibold text-zinc-400 sm:text-[10px]">
                  {cap.tag}
                </span>
              </div>

              <h3 className="text-xs leading-tight font-bold text-white transition-colors group-hover:text-indigo-300 sm:text-sm">
                {cap.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-zinc-400 sm:text-xs">
                {cap.subtitle}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
