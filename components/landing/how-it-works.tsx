"use client";

import React from "react";
import { Search, Cpu, BarChart3, ArrowRight } from "lucide-react";
import { ScrollReveal } from "@/components/shared/scroll-reveal";

export function HowItWorks() {
  const steps = [
    {
      num: "1",
      title: "Search Target",
      desc: "Enter any developer username or repository link. Zero signup needed.",
      icon: <Search className="h-4 w-4 text-indigo-400" suppressHydrationWarning />,
    },
    {
      num: "2",
      title: "GraphQL Fetch",
      desc: "Consolidates multi-branch commits, language bytes, and Redis caches.",
      icon: <Cpu className="h-4 w-4 text-purple-400" suppressHydrationWarning />,
    },
    {
      num: "3",
      title: "Instant Intel",
      desc: "Get language percentages, streak metrics, or side-by-side comparison.",
      icon: <BarChart3 className="h-4 w-4 text-emerald-400" suppressHydrationWarning />,
    },
  ];

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-14">
      {/* Header */}
      <div className="mx-auto mb-8 max-w-xl space-y-1 text-center sm:mb-12">
        <span className="text-[11px] font-bold tracking-widest text-indigo-400 uppercase">
          How It Works
        </span>
        <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl md:text-3xl">
          Three simple steps to developer intelligence
        </h2>
      </div>

      {/* Modern Pipeline Stepper - No Bulky Cards */}
      <div className="relative">
        {/* Desktop Connecting Line */}
        <div className="absolute top-7 right-16 left-16 -z-0 hidden h-0.5 bg-gradient-to-r from-indigo-500/40 via-purple-500/40 to-emerald-500/40 md:block" />

        <ScrollReveal className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
          {steps.map((step, idx) => (
            <div
              key={step.num}
              data-reveal
              className="group flex items-start gap-4 text-left md:flex-col md:items-center md:gap-3 md:text-center"
            >
              {/* Stepper Node */}
              <div className="relative shrink-0">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-zinc-800 bg-[#0e111c] shadow-md transition-all group-hover:border-indigo-500/60 group-hover:shadow-indigo-500/20 sm:h-14 sm:w-14">
                  {step.icon}
                </div>
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white shadow-sm">
                  {step.num}
                </span>
              </div>

              {/* Text content */}
              <div className="flex-1">
                <div className="flex items-center gap-1.5 md:justify-center">
                  <h3 className="text-sm font-bold text-white transition-colors group-hover:text-indigo-300 sm:text-base">
                    {step.title}
                  </h3>
                  {idx < steps.length - 1 && (
                    <ArrowRight
                      className="hidden h-3.5 w-3.5 text-zinc-600 transition-all group-hover:translate-x-0.5 group-hover:text-indigo-400 md:inline-block"
                      suppressHydrationWarning
                    />
                  )}
                </div>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-zinc-400 sm:text-sm md:mx-auto">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
