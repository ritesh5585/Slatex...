"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { X, Sparkles, ArrowRight, User } from "lucide-react";

interface ProfilePromptModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfilePromptModal({ isOpen, onClose }: ProfilePromptModalProps) {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = username.trim().replace(/^@/, "");
    if (!cleanUser) return;
    setLoading(true);
    onClose();
    router.push(`/profiles?username=${encodeURIComponent(cleanUser)}`);
  };

  return (
    <div className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md duration-150 sm:p-4">
      <div className="relative w-full max-w-md rounded-2xl border border-zinc-800 bg-[#0d0f17] p-4 text-left shadow-2xl sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-zinc-800/80 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold tracking-tight text-white sm:text-lg">
                Analyze your GitHub story
              </h3>
              <p className="text-xs text-zinc-400">
                Enter your username to generate your developer report.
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

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              GitHub Username
            </label>
            <div className="relative flex items-center">
              <User className="absolute left-3 h-4 w-4 text-zinc-500" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. ritesh5585"
                autoFocus
                className="w-full rounded-xl border border-zinc-800 bg-[#121522] py-2 pr-3 pl-9 text-xs text-white placeholder-zinc-500 outline-none focus:border-indigo-500/60 sm:text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !username.trim()}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/30 transition-all hover:bg-indigo-500 disabled:opacity-50 sm:text-sm"
          >
            <span>Generate Report</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
