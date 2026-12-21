"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ArrowRight, Search } from "lucide-react";

interface HeroProps {
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
}

export function Hero({ searchInputRef }: HeroProps) {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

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
    <section className="relative mx-auto flex w-full max-w-4xl flex-col items-center justify-center px-4 pt-10 pb-12 text-center sm:pt-16 sm:pb-16">
      {/* Ambient background glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[250px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/10 blur-[100px] sm:w-[500px]" />

      {/* Headline */}
      <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">
        Understand any developer in <span className="text-indigo-400">one search.</span>
      </h1>

      {/* Subtitle */}
      <p className="mt-3 max-w-xl text-sm leading-relaxed font-normal text-zinc-400 sm:mt-4 sm:text-base md:text-lg">
        Look up a GitHub profile or repository to see languages, activity, and top projects. Compare
        two developers side by side.
      </p>

      {/* Search Box - Fast, mobile-first responsive */}
      <form
        onSubmit={handleSubmit}
        className="mt-6 w-full max-w-2xl rounded-xl border border-zinc-700/80 bg-[#0e111c] p-1.5 shadow-lg transition-all focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 sm:mt-8"
      >
        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center px-3 py-1">
            <Search className="mr-2 h-4 w-4 shrink-0 text-zinc-400" suppressHydrationWarning />
            <input
              ref={searchInputRef as React.RefObject<HTMLInputElement>}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter GitHub username or repo (e.g. facebook/react)"
              className="landing-search-input w-full bg-transparent py-1 text-sm font-medium text-white placeholder-zinc-500 outline-none sm:text-base"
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
