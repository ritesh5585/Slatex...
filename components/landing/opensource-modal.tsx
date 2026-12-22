"use client";

import React, { useState } from "react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { X, GitFork, ArrowRight } from "lucide-react";

interface OpenSourceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function OpenSourceModal({ isOpen, onClose }: OpenSourceModalProps) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleMatchProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = username.trim().replace(/^@/, "");
    if (!clean) return;
    setLoading(true);
    onClose();
    router.push(`/find/${encodeURIComponent(clean)}` as Route);
  };

  return (
    <div className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md duration-150 sm:p-4">
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-zinc-800 bg-[#0d0f17] p-4 text-left shadow-2xl sm:p-6">
        {/* Collision-free flex header */}
        <div className="flex items-start justify-between gap-3 border-b border-zinc-800/80 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <GitFork className="h-4 w-4" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="text-base font-bold tracking-tight text-white sm:text-lg">
                  Find Open Source
                </h3>
                <span className="rounded-full border border-indigo-500/30 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
                  Live Explorer
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Discover beginner-friendly projects tailored to your tech stack.
              </p>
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

        {/* Input */}
        <form onSubmit={handleMatchProfile} className="mt-4 space-y-3">
          <label className="block text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
            Match by GitHub profile
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. ritesh5585"
              className="flex-1 rounded-xl border border-zinc-800 bg-[#121522] px-3 py-2 text-xs text-white placeholder-zinc-500 outline-none focus:border-indigo-500/60 sm:text-sm"
              aria-label="GitHub username"
            />
            <button
              type="submit"
              disabled={loading || !username.trim()}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              <span>Find projects</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
