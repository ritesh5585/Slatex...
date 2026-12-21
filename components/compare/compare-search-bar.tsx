"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, Loader2, Sparkles } from "lucide-react";

interface CompareSearchBarProps {
  initialU1?: string;
  initialU2?: string;
}

export function CompareSearchBar({ initialU1 = "", initialU2 = "" }: CompareSearchBarProps) {
  const router = useRouter();
  const [u1, setU1] = useState(initialU1);
  const [u2, setU2] = useState(initialU2);
  const [loading, setLoading] = useState(false);

  const handleCompare = (e?: React.FormEvent) => {
    e?.preventDefault();
    const c1 = u1.trim().replace(/^@/, "");
    const c2 = u2.trim().replace(/^@/, "");
    if (!c1 || !c2) return;
    setLoading(true);
    router.push(`/compare?user1=${encodeURIComponent(c1)}&user2=${encodeURIComponent(c2)}`);
  };

  const handleSwap = () => {
    const next1 = u2;
    const next2 = u1;
    setU1(next1);
    setU2(next2);
    if (next1 && next2) {
      setLoading(true);
      router.push(`/compare?user1=${encodeURIComponent(next1)}&user2=${encodeURIComponent(next2)}`);
    }
  };

  const handlePreset = (p1: string, p2: string) => {
    setU1(p1);
    setU2(p2);
    setLoading(true);
    router.push(`/compare?user1=${encodeURIComponent(p1)}&user2=${encodeURIComponent(p2)}`);
  };

  return (
    <div className="w-full space-y-2.5">
      <form
        onSubmit={handleCompare}
        className="flex w-full flex-col items-center gap-2.5 sm:flex-row"
      >
        <div className="flex w-full flex-1 items-center gap-2 rounded-xl border border-zinc-800 bg-[#0e111c] px-3 py-1.5 transition-colors focus-within:border-zinc-700">
          {/* User 1 */}
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-500 shadow-sm shadow-blue-500/50" />
            <input
              type="text"
              value={u1}
              onChange={(e) => setU1(e.target.value)}
              placeholder="Developer 1 (e.g. ritesh5585)"
              className="w-full truncate bg-transparent text-sm font-medium text-white placeholder-zinc-500 outline-none"
            />
          </div>

          {/* Swap */}
          <button
            type="button"
            onClick={handleSwap}
            title="Swap developers"
            className="shrink-0 cursor-pointer rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800/80 hover:text-white"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>

          {/* User 2 */}
          <div className="flex min-w-0 flex-1 items-center gap-2 border-l border-zinc-800 pl-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50" />
            <input
              type="text"
              value={u2}
              onChange={(e) => setU2(e.target.value)}
              placeholder="Developer 2 (e.g. softwaredeveloper111)"
              className="w-full truncate bg-transparent text-sm font-medium text-white placeholder-zinc-500 outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !u1.trim() || !u2.trim()}
          className="flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-6 py-2.5 text-sm font-bold text-zinc-950 shadow-md transition-all hover:bg-zinc-200 active:scale-95 disabled:opacity-50 sm:w-auto"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-zinc-950" />
              <span>Comparing...</span>
            </>
          ) : (
            <span>Compare</span>
          )}
        </button>
      </form>

      {/* Presets */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
        <span>Presets:</span>
        {[["torvalds", "antirez"]].map(([p1, p2]) => (
          <button
            key={`${p1}-${p2}`}
            type="button"
            onClick={() => handlePreset(p1, p2)}
            className="cursor-pointer text-zinc-400 hover:text-white hover:underline"
          >
            {p1} vs {p2}
          </button>
        ))}
      </div>
    </div>
  );
}
