"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search } from "lucide-react";
import { gsap, useGSAP } from "@/lib/shared/gsap";
import { BOUNCE_APPEAR } from "@/lib/shared/motion";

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
        tl.from(
          "[data-hero-search]",
          {
            y: BOUNCE_APPEAR.y,
            scale: BOUNCE_APPEAR.scale,
            duration: BOUNCE_APPEAR.duration,
            ease: BOUNCE_APPEAR.ease,
            clearProps: "transform",
          },
          0,
        )
          .from(
            "[data-hero-terminal]",
            {
              y: BOUNCE_APPEAR.y,
              scale: BOUNCE_APPEAR.scale,
              duration: BOUNCE_APPEAR.duration,
              ease: BOUNCE_APPEAR.ease,
              clearProps: "transform",
            },
            0,
          )
          .from(
            "[data-matrix-cell]",
            {
              scale: 0.4,
              opacity: 0,
              duration: 0.35,
              stagger: { amount: 0.65, from: "start" },
              ease: "power2.out",
              clearProps: "transform,opacity",
            },
            0,
          )
          .fromTo(
            "[data-hero-char]",
            { opacity: 0, y: 14, scale: 0.75 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.35,
              stagger: 0.028,
              ease: "back.out(1.8)",
              clearProps: "transform",
            },
            0,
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

  const matrixLevels = [
    [0, 1, 2, 0, 1, 3, 2, 1, 0, 2, 3, 1, 0, 1, 2, 1],
    [1, 2, 3, 1, 0, 2, 1, 2, 3, 1, 2, 0, 1, 3, 2, 0],
    [0, 0, 2, 3, 2, 1, 0, 1, 2, 3, 1, 2, 2, 1, 0, 1],
    [1, 2, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 2, 2],
    [0, 1, 0, 1, 2, 3, 2, 2, 1, 0, 1, 2, 3, 2, 1, 0],
  ];

  const cellColors = [
    "bg-zinc-900/80",
    "bg-emerald-950/70",
    "bg-emerald-800/45",
    "bg-emerald-500/45",
  ];

  return (
    <section
      ref={sectionRef}
      className="relative mx-auto flex w-full max-w-4xl flex-col items-center justify-between gap-5 px-4 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center max-sm:min-h-[calc(100dvh-3.5rem)] sm:justify-center sm:gap-0 sm:px-6 sm:pt-16 sm:pb-16"
    >
      <div className="w-full">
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
      </div>

      {/* Subtle dark-faded developer terminal & commit matrix (mobile + desktop) */}
      <div
        data-hero-terminal
        aria-hidden="true"
        className="w-full max-w-sm overflow-hidden rounded-xl border border-zinc-800/60 bg-[#0b0d15]/90 p-3.5 text-left sm:mt-7 sm:max-w-md sm:p-4"
        style={{
          maskImage: "linear-gradient(to bottom, black 65%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 65%, transparent 100%)",
        }}
      >
        <div className="mb-2.5 flex items-center justify-between border-b border-zinc-800/60 pb-2 font-mono text-[10px] text-zinc-500">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/70" />
            ~/slatex/inspect
          </span>
          <span>github.graphql</span>
        </div>

        <div className="space-y-1 font-mono text-[11px] leading-relaxed">
          <div className="text-zinc-300">
            <span className="text-indigo-400">$</span> slatex analyze @developer
          </div>
          <div className="text-zinc-500">
            → commits: <span className="text-zinc-300">1,482</span> · streak:{" "}
            <span className="text-emerald-400/90">30d</span>
          </div>
          <div className="text-zinc-500">
            → stack: <span className="text-zinc-300">TypeScript</span> ·{" "}
            <span className="text-zinc-400">Rust</span>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-16 gap-1">
          {matrixLevels.flatMap((row, rIdx) =>
            row.map((lvl, cIdx) => (
              <span
                key={`${rIdx}-${cIdx}`}
                data-matrix-cell
                className={`aspect-square rounded-[2px] ${cellColors[lvl]}`}
              />
            )),
          )}
        </div>
      </div>

      <div className="w-full sm:mt-8">
        {/* Search Box - Fast, mobile-first responsive */}
        <form
          data-hero-search
          onSubmit={handleSubmit}
          className="mx-auto w-full max-w-2xl rounded-xl border border-zinc-700/80 bg-[#0e111c] p-1.5 shadow-lg transition-all"
        >
          <div className="flex items-center gap-2 pl-3">
            <input
              ref={searchInputRef as React.RefObject<HTMLInputElement>}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="GitHub username or owner/repo"
              aria-label="GitHub username or repository"
              className="landing-search-input min-h-[44px] w-full bg-transparent py-1 text-sm font-medium text-white placeholder-zinc-500 outline-none sm:text-base"
              disabled={isLoading}
            />
            <button
              type="submit"
              aria-label="Search GitHub"
              disabled={isLoading || !query.trim()}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg bg-indigo-600 text-white transition-all hover:bg-indigo-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" suppressHydrationWarning />
              ) : (
                <Search className="h-4 w-4" suppressHydrationWarning />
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
            className="min-h-[36px] cursor-pointer rounded-md border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 font-mono text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            ritesh5585
          </button>
          <button
            type="button"
            onClick={() => handleChipClick("callmegautam")}
            className="min-h-[36px] cursor-pointer rounded-md border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 font-mono text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            callmegautam
          </button>
          <button
            type="button"
            onClick={() => handleChipClick("alex/what-happens-when")}
            className="min-h-[36px] cursor-pointer rounded-md border border-zinc-800 bg-zinc-900/80 px-2.5 py-1 font-mono text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            alex/what-happens-when
          </button>
        </div>
      </div>
    </section>
  );
}
