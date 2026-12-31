"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowRight, Search } from "lucide-react";
import { gsap, useGSAP } from "@/lib/shared/gsap";

const HEADLINE_LEAD = "Understand any developer in ";
const HEADLINE_ACCENT = "one search.";

function renderAnimatedWords(text: string, prefix: string, trailing?: React.ReactNode) {
  const tokens = text.split(/(\s+)/);
  return tokens.map((token, tIdx) => {
    if (/^\s+$/.test(token)) {
      return <React.Fragment key={`${prefix}-sp-${tIdx}`}> </React.Fragment>;
    }
    const isLast = tIdx === tokens.length - 1;
    return (
      <span key={`${prefix}-w-${tIdx}`} className="inline-block whitespace-nowrap">
        {token.split("").map((char, cIdx) => (
          <span
            key={`${prefix}-${tIdx}-${cIdx}`}
            data-hero-char
            aria-hidden="true"
            className="inline-block"
          >
            {char}
          </span>
        ))}
        {isLast ? trailing : null}
      </span>
    );
  });
}

interface HeroProps {
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
}

export function Hero({ searchInputRef }: HeroProps) {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const router = useRouter();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-hero-caret]", { opacity: 0 });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set("[data-hero-caret]", { opacity: 1 });

        const caretBlink = gsap.to("[data-hero-caret]", {
          opacity: 0,
          duration: 0.4,
          repeat: -1,
          yoyo: true,
          ease: "steps(1)",
        });

        const tl = gsap.timeline();
        tl.fromTo(
          "[data-hero-char]",
          { opacity: 0, y: 14, scale: 0.75 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.38,
            stagger: 0.032,
            ease: "back.out(1.8)",
            clearProps: "transform",
          },
        )
          .add(() => {
            caretBlink.kill();
          })
          .set("[data-hero-caret]", { opacity: 0 });
      });
    },
    { scope: sectionRef },
  );

  const handleSearch = (searchVal: string) => {
    const term = searchVal.trim();
    if (!term) return;

    setIsLoading(true);

    if (term.includes("github.com/")) {
      const parts = term
        .replace(/\.git$/, "")
        .split("github.com/")[1]
        .split("/")
        .filter(Boolean);

      if (parts.length >= 2) {
        router.push(
          `/repo?owner=${encodeURIComponent(parts[0])}&repo=${encodeURIComponent(parts[1])}`,
        );
        return;
      } else if (parts.length === 1) {
        router.push(`/profiles?username=${encodeURIComponent(parts[0])}`);
        return;
      }
    }

    if (term.includes("/") && !term.startsWith("http")) {
      const [owner, repoName] = term.split("/").map((s) => s.trim());
      if (owner && repoName) {
        router.push(
          `/repo?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repoName.replace(/\.git$/, ""))}`,
        );
        return;
      }
    }

    const cleanUser = term.replace(/^@/, "");
    router.push(`/profiles?username=${encodeURIComponent(cleanUser)}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  const handleChipClick = (sample: string) => {
    setQuery(sample);
    handleSearch(sample);
  };

  return (
    <section
      ref={sectionRef}
      className="relative mx-auto flex w-full max-w-4xl flex-col items-center justify-center px-4 pt-8 pb-10 text-center sm:px-6 sm:pt-16 sm:pb-16"
    >
      {/* Headline */}
      <h1
        aria-label={`${HEADLINE_LEAD}${HEADLINE_ACCENT}`}
        className="text-[28px] leading-[1.15] font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl"
      >
        {renderAnimatedWords(HEADLINE_LEAD, "lead")}
        <span className="text-indigo-400">
          {renderAnimatedWords(
            HEADLINE_ACCENT,
            "acc",
            <span
              data-hero-caret
              aria-hidden="true"
              className="ml-0.5 inline-block h-[0.85em] w-[2px] translate-y-[0.08em] bg-indigo-400 align-baseline opacity-0"
            />,
          )}
        </span>
      </h1>

      {/* Subtitle */}
      <p className="mt-3 max-w-md text-[13px] leading-relaxed font-normal text-zinc-400 sm:mt-4 sm:max-w-xl sm:text-base md:text-lg">
        Look up a GitHub profile or repository to see languages, activity, and top projects. Compare
        two developers side by side.
      </p>

      {/* Search Box - Fast, mobile-first responsive */}
      <form
        onSubmit={handleSubmit}
        className="mt-5 w-full max-w-2xl rounded-xl border border-zinc-700/80 bg-[#0e111c] p-1.5 shadow-lg transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 sm:mt-8"
      >
        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center px-3 py-1.5 sm:py-1">
            <Search className="mr-2 h-4 w-4 shrink-0 text-zinc-400" suppressHydrationWarning />
            <input
              ref={searchInputRef as React.RefObject<HTMLInputElement>}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="GitHub username or owner/repo"
              className="landing-search-input w-full bg-transparent py-0.5 text-sm font-medium text-white placeholder-zinc-500 outline-none sm:py-1 sm:text-base"
              disabled={isLoading}
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-indigo-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" suppressHydrationWarning />
                <span>Searching...</span>
              </>
            ) : (
              <>
                <span>Analyze</span>
                <ArrowRight className="hidden h-4 w-4 sm:inline-block" suppressHydrationWarning />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Try Chips */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-400 sm:mt-5">
        <span className="font-medium text-zinc-500">Try:</span>
        <button
          type="button"
          onClick={() => handleChipClick("ritesh5585")}
          className="cursor-pointer rounded-md border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 font-mono text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
        >
          ritesh5585
        </button>
        <button
          type="button"
          onClick={() => handleChipClick("callmegautam")}
          className="cursor-pointer rounded-md border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 font-mono text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
        >
          callmegautam
        </button>
        <button
          type="button"
          onClick={() => handleChipClick("alex/what-happens-when")}
          className="cursor-pointer rounded-md border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 font-mono text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
        >
          alex/what-happens-when
        </button>
      </div>
    </section>
  );
}
