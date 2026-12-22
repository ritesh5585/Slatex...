"use client";

import React, { useState } from "react";
import { X, ArrowRight, GitCompare, Sparkles, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ComparisonResult } from "@/lib/api/github";

interface CompareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CompareModal({ isOpen, onClose }: CompareModalProps) {
  const router = useRouter();
  const [dev1, setDev1] = useState("");
  const [dev2, setDev2] = useState("");
  const [loading, setLoading] = useState(false);
  const [comparisonData, setComparisonData] = useState<
    (ComparisonResult & { verdict?: string }) | null
  >(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const clean1 = dev1.trim().replace(/^@/, "");
  const clean2 = dev2.trim().replace(/^@/, "");

  const handleCompareNow = () => {
    if (!clean1 || !clean2) return;
    onClose();
    router.push(`/compare?user1=${encodeURIComponent(clean1)}&user2=${encodeURIComponent(clean2)}`);
  };

  const handleFetchPreview = async () => {
    if (!clean1 || !clean2) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/github/compare?user1=${encodeURIComponent(clean1)}&user2=${encodeURIComponent(clean2)}`,
      );
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "Failed to compare users with GraphQL API");
      }

      setComparisonData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to compare users via GraphQL");
    } finally {
      setLoading(false);
    }
  };

  const presets = [
    { label: "ritesh5585 vs ateekshsoni", u1: "ritesh5585", u2: "ateekshsoni" },
    { label: "callmegautam vs ankurdotio", u1: "callmegautam", u2: "ankurdotio" },
    { label: "torvalds vs antirez", u1: "torvalds", u2: "antirez" },
  ];

  return (
    <div className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md duration-150 sm:p-4">
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-800 bg-[#0d0f17] p-4 text-left shadow-2xl sm:p-6">
        {/* Header - Flex row prevents ANY overlap between badge and close button */}
        <div className="flex items-start justify-between gap-3 border-b border-zinc-800/80 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-purple-500/20 bg-purple-500/10 text-purple-400">
              <GitCompare className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="text-base font-bold tracking-tight text-white sm:text-lg">
                  Compare developers
                </h3>
                <span className="rounded-full border border-purple-500/30 bg-purple-500/15 px-2 py-0.5 text-[10px] font-semibold text-purple-300">
                  GraphQL
                </span>
              </div>
              <p className="text-xs text-zinc-400">Compare two developers side by side.</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="shrink-0 cursor-pointer rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Comparison Inputs */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              Developer 1
            </label>
            <input
              type="text"
              value={dev1}
              onChange={(e) => setDev1(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && clean1 && clean2) handleCompareNow();
              }}
              placeholder="e.g. ritesh5585"
              className="w-full rounded-xl border border-zinc-800 bg-[#121522] px-3 py-2 text-xs text-white placeholder-zinc-500 transition-colors outline-none focus:border-indigo-500/60 sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              Developer 2
            </label>
            <input
              type="text"
              value={dev2}
              onChange={(e) => setDev2(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && clean1 && clean2) handleCompareNow();
              }}
              placeholder="e.g. ateekshsoni"
              className="w-full rounded-xl border border-zinc-800 bg-[#121522] px-3 py-2 text-xs text-white placeholder-zinc-500 transition-colors outline-none focus:border-indigo-500/60 sm:text-sm"
            />
          </div>
        </div>

        {/* Presets as clean pills */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 pt-2">
          <span className="text-[11px] font-medium text-zinc-500">Presets:</span>
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setDev1(p.u1);
                setDev2(p.u2);
                setError(null);
              }}
              className="cursor-pointer rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-zinc-300 transition-colors hover:border-zinc-700"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="mt-5 flex flex-col items-stretch justify-end gap-2 border-t border-zinc-800/80 pt-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleFetchPreview}
            disabled={loading || !clean1 || !clean2}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800/60 px-4 py-2 text-xs font-medium text-zinc-300 transition-all hover:bg-zinc-800 disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Querying...
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-purple-400" />
                Quick Preview
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCompareNow}
            disabled={!clean1 || !clean2}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-600/30 transition-all hover:bg-indigo-500 active:scale-95 disabled:opacity-50"
          >
            <GitCompare className="h-3.5 w-3.5" />
            <span>Compare Now</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 p-2.5 text-xs text-red-400">
            {error}
          </div>
        )}

        {/* Preview Results if loaded */}
        {comparisonData && (
          <div className="mt-4 space-y-2 rounded-xl border border-zinc-800 bg-zinc-900/80 p-3 text-xs">
            <div className="flex items-center justify-between font-bold text-white">
              <span>{comparisonData.user1?.login}</span>
              <span className="text-zinc-500">VS</span>
              <span>{comparisonData.user2?.login}</span>
            </div>
            {comparisonData.verdict && (
              <p className="text-[11px] leading-relaxed text-zinc-400">{comparisonData.verdict}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
