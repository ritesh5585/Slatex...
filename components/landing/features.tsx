"use client";

import React, { useRef } from "react";
import { Compass, GitCompare, FileText, GitFork, ArrowUpRight } from "lucide-react";
import { useReveal } from "@/lib/gsap";

interface FeaturesProps {
  onExploreClick?: () => void;
  onCompareClick?: () => void;
  onResumeClick?: () => void;
  onOpenSourceClick?: () => void;
}

interface FeatureItem {
  id: string;
  title: string;
  badge: "Live" | "Beta" | "Coming soon";
  description: string;
  tags: string[];
  icon: React.ReactNode;
  onClick?: () => void;
}

export function Features({
  onExploreClick,
  onCompareClick,
  onResumeClick,
  onOpenSourceClick,
}: FeaturesProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useReveal(sectionRef);
  const features: FeatureItem[] = [
    {
      id: "explore",
      title: "Explore developers",
      badge: "Live",
      description: "Profile stats, language breakdown, contribution history, and top repositories.",
      tags: ["Profile", "Repos", "Contributions"],
      icon: <Compass className="h-4 w-4 text-emerald-400" suppressHydrationWarning />,
      onClick: onExploreClick,
    },
    {
      id: "compare",
      title: "Compare developers",
      badge: "Live",
      description: "Put two profiles side by side: skills, activity, and top repositories.",
      tags: ["Skills", "Metrics", "Top repos"],
      icon: <GitCompare className="h-4 w-4 text-purple-400" suppressHydrationWarning />,
      onClick: onCompareClick,
    },
    {
      id: "opensource",
      title: "Find open source",
      badge: "Beta",
      description: "Beginner-friendly projects that match the skills and languages you use.",
      tags: ["Skill match", "Trending"],
      icon: <GitFork className="h-4 w-4 text-indigo-400" suppressHydrationWarning />,
      onClick: onOpenSourceClick,
    },
    {
      id: "resume-analyzer",
      title: "Resume analyzer",
      badge: "Coming soon",
      description: "Upload your resume to extract key details and get actionable ATS improvements.",
      tags: ["ATS insights", "Skill extraction"],
      icon: <FileText className="h-4 w-4 text-rose-400" suppressHydrationWarning />,
      onClick: onResumeClick,
    },
  ];

  const getBadgeStyle = (badge: FeatureItem["badge"]) => {
    switch (badge) {
      case "Live":
        return "border-emerald-500/30 bg-emerald-500/10 text-emerald-400";
      case "Beta":
        return "border-purple-500/30 bg-purple-500/10 text-purple-400";
      case "Coming soon":
      default:
        return "border-zinc-800 bg-zinc-800/60 text-zinc-400";
    }
  };

  return (
    <section
      ref={sectionRef}
      id="features"
      className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-12"
    >
      <div
        data-reveal
        className="mx-auto mb-5 max-w-2xl space-y-1.5 text-left sm:mb-8 sm:text-center"
      >
        <span className="text-[11px] font-bold tracking-wider text-indigo-400 uppercase sm:text-xs">
          Platform Suite
        </span>
        <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-3xl md:text-4xl">
          Everything starts with a search
        </h2>
        <p className="text-xs text-zinc-400 sm:text-sm">
          Live tools are ready to inspect today; the rest are actively expanding.
        </p>
      </div>

      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {features.map((feature) => (
          <div
            key={feature.id}
            data-reveal
            onClick={feature.onClick}
            className="group relative flex cursor-pointer flex-col justify-between rounded-xl border border-zinc-800 bg-[#0e111c] p-4 transition-all duration-200 hover:border-zinc-700 hover:bg-[#121524] sm:p-5"
          >
            <div>
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-1.5">
                  {feature.icon}
                </div>
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold ${getBadgeStyle(
                    feature.badge,
                  )}`}
                >
                  {feature.badge}
                </span>
              </div>

              <div className="flex items-center justify-between gap-1">
                <h3 className="text-sm font-semibold text-white transition-colors group-hover:text-indigo-300 sm:text-base">
                  {feature.title}
                </h3>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 text-zinc-500 transition-colors group-hover:text-indigo-400"
                  suppressHydrationWarning
                />
              </div>

              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{feature.description}</p>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-1 border-t border-zinc-800/60 pt-2.5">
              {feature.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-zinc-800 bg-zinc-900 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
