"use client";

import React, { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useReveal } from "@/lib/gsap";

export function Faq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const sectionRef = useRef<HTMLElement>(null);
  useReveal(sectionRef);

  const faqs = [
    {
      q: "Do I need a GitHub account or API key to use Slatex?",
      a: "No. Slatex requires zero logins, tokens, or configuration. It directly queries public GitHub GraphQL endpoints so you can look up any developer or public repository immediately.",
    },
    {
      q: "How are language percentages calculated?",
      a: "Rather than simply counting repositories, Slatex aggregates the byte volume of source code in each language across public repositories for true polyglot analysis.",
    },
    {
      q: "How does the developer comparison work?",
      a: "The comparison tool fetches two GitHub handles simultaneously, evaluating commit frequency, repository impact, and language overlap side by side with highlighted metric advantages.",
    },
    {
      q: "Can I inspect repositories as well as developer profiles?",
      a: "Yes. Enter either a username (e.g. 'shadcn') or a repository format (e.g. 'facebook/react' or full github.com URL). Slatex automatically routes to the appropriate view.",
    },
    {
      q: "Why is Slatex faster than browsing GitHub directly?",
      a: "Slatex utilizes Upstash Redis caching to store GraphQL responses. Repeat lookups return in sub-milliseconds without hitting GitHub rate limits or reloading heavy web pages.",
    },
  ];

  return (
    <section ref={sectionRef} className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-14">
      <div data-reveal className="mb-6 space-y-1.5 text-left sm:mb-10 sm:text-center">
        <span className="text-[11px] font-bold tracking-wider text-indigo-400 uppercase sm:text-xs">
          FAQ
        </span>
        <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-3xl">
          Frequently asked questions
        </h2>
        <p className="text-xs text-zinc-400 sm:text-sm">
          Everything you need to know about Slatex data and performance.
        </p>
      </div>

      <div className="space-y-2.5">
        {faqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={faq.q}
              data-reveal
              className={`rounded-xl border transition-all ${
                isOpen
                  ? "border-zinc-700 bg-[#0e111c]"
                  : "border-zinc-800/80 bg-[#0c0e17] hover:border-zinc-700"
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left sm:px-5"
              >
                <span className="text-xs font-semibold text-white sm:text-sm">{faq.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
                    isOpen ? "rotate-180 text-indigo-400" : ""
                  }`}
                  suppressHydrationWarning
                />
              </button>
              {isOpen && (
                <div className="border-t border-zinc-800/40 px-4 pt-1 pb-4 text-xs leading-relaxed text-zinc-300 sm:px-5">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
