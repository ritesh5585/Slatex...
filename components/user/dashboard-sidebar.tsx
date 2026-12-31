"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  BarChart2,
  GitCompare,
  GitFork,
  Search,
  X,
  ArrowRight,
  Sparkles,
  Home,
} from "lucide-react";

interface SidebarProps {
  username?: string;
  activeTab?: string;
  recentlyViewed?: { label: string; href: string }[];
  onItemClick?: () => void;
  isOpen?: boolean;
}

export function DashboardSidebar({
  username = "",
  activeTab,
  recentlyViewed = [],
  onItemClick,
  isOpen = true,
}: SidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const urlUser = searchParams?.get("username") || "";
  const cleanUser = (username || urlUser).trim().replace(/^@/, "");

  const currentTab =
    activeTab ||
    (pathname?.startsWith("/find")
      ? "find"
      : pathname?.includes("/repositories")
        ? "repos"
        : pathname?.includes("/commits")
          ? "commits"
          : "overview");
  const [showPromptModal, setShowPromptModal] = useState(false);
  const [secondUser, setSecondUser] = useState("");
  const [inputError, setInputError] = useState("");

  const handleCompareClick = (e: React.MouseEvent) => {
    if (cleanUser) {
      e.preventDefault();
      setShowPromptModal(true);
    } else {
      onItemClick?.();
    }
  };

  const handleStartComparison = (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean2 = secondUser.trim().replace(/^@/, "");
    if (!clean2) {
      setInputError("Please enter a second GitHub username");
      return;
    }
    if (clean2.toLowerCase() === cleanUser.toLowerCase()) {
      setInputError("Please enter a different developer to compare with");
      return;
    }
    setShowPromptModal(false);
    onItemClick?.();
    router.push(
      `/compare?user1=${encodeURIComponent(cleanUser)}&user2=${encodeURIComponent(clean2)}`,
    );
  };

  const navItems = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      href: cleanUser ? `/profiles?username=${encodeURIComponent(cleanUser)}` : "/profiles",
    },
    {
      id: "repos",
      label: "Repositories",
      icon: BookOpen,
      href: cleanUser
        ? `/profiles/repositories?username=${encodeURIComponent(cleanUser)}`
        : "/profiles",
    },
    {
      id: "commits",
      label: "Commits",
      icon: BarChart2,
      href: cleanUser ? `/profiles/commits?username=${encodeURIComponent(cleanUser)}` : "/profiles",
    },
    {
      id: "compare",
      label: "Compare",
      icon: GitCompare,
      badge: "Live",
      href: cleanUser ? `/compare?user1=${encodeURIComponent(cleanUser)}` : "/compare",
      isCompare: true,
    },
    {
      id: "find",
      label: "Find projects",
      icon: GitFork,
      badge: "beta",
      href: cleanUser ? `/find/${encodeURIComponent(cleanUser)}` : "/find",
    },
  ];

  return (
    <>
      <aside className="flex h-full w-full flex-col border-r border-zinc-800/60 bg-[#0d0e17] px-2 py-5 select-none">
        {/* Logo */}
        <Link
          href="/"
          className="group mb-7 flex cursor-pointer items-center gap-2.5 px-3 transition-opacity hover:opacity-90"
          onClick={onItemClick}
        >
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-500/30 transition-all delay-75 duration-300 group-hover:scale-105 ${
              isOpen ? "scale-100 rotate-0 opacity-100" : "scale-75 -rotate-12 opacity-0"
            }`}
          >
            <Home className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
          </div>
          <div className="flex flex-col">
            <span className="text-[15px] leading-none font-bold tracking-tight text-white">
              Slatex...
            </span>
          </div>
        </Link>

        {/* Nav Items */}
        <nav className="flex flex-col gap-1">
          {navItems.map(({ id, label, icon: Icon, badge, href, isCompare }) => {
            const isActive = currentTab === id;
            return (
              <Link
                key={id}
                href={href as Route}
                onClick={(e) => {
                  if (isCompare && cleanUser) {
                    handleCompareClick(e);
                  } else {
                    onItemClick?.();
                  }
                }}
                className={`group flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md ring-1 shadow-indigo-700/25 ring-indigo-400/30"
                    : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    isActive ? "text-white" : "text-zinc-500 group-hover:text-zinc-300"
                  }`}
                />
                <span className="flex-1 truncate text-left">{label}</span>
                {badge && (
                  <span
                    className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] leading-none font-semibold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "border border-indigo-500/30 bg-indigo-500/20 text-indigo-400"
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Recently viewed */}
        {recentlyViewed.length > 0 && (
          <div className="mt-7">
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
              Recently viewed
            </p>
            <div className="flex flex-col gap-0.5">
              {recentlyViewed.map(({ label, href }) => (
                <Link
                  key={label}
                  href={href as Route}
                  onClick={onItemClick}
                  className="group flex items-center gap-1.5 truncate rounded-lg px-3 py-1.5 text-xs text-zinc-400 transition-all duration-150 hover:bg-zinc-800/50 hover:text-zinc-200"
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-600 transition-colors group-hover:bg-indigo-400" />
                  <span className="truncate">{label}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Bottom Actions */}
        <div className="mt-auto flex flex-col gap-2 px-1 pt-6">
          <Link
            href="/"
            onClick={onItemClick}
            className="flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-indigo-500"
          >
            Get started
          </Link>
          <Link
            href="/"
            onClick={onItemClick}
            className="flex items-center gap-2 rounded-lg border border-transparent px-2.5 py-2 text-xs font-medium text-zinc-400 transition-all hover:border-zinc-800 hover:bg-zinc-800/40 hover:text-zinc-200"
          >
            <Search className="h-3.5 w-3.5 text-zinc-500" />
            <span>New Search</span>
          </Link>
        </div>
      </aside>

      {/* Compare Second User Prompt Modal */}
      {showPromptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-2xl border border-zinc-800 bg-[#0d0f17] p-6 text-left shadow-2xl ring-1 ring-white/10">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => {
                setShowPromptModal(false);
                setInputError("");
              }}
              className="absolute top-4 right-4 cursor-pointer rounded-lg p-1 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Header */}
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                <GitCompare className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold tracking-tight text-white">Compare developer</h3>
                <p className="text-xs text-zinc-400">
                  Select a second developer to compare against @{cleanUser}
                </p>
              </div>
            </div>

            {/* Current Developer Chip */}
            <div className="mb-4 flex items-center justify-between rounded-xl border border-zinc-800 bg-[#121522] p-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-full border border-indigo-500/30 bg-indigo-600/20 text-xs font-bold text-indigo-400">
                  {cleanUser[0]?.toUpperCase() || "U"}
                </div>
                <div>
                  <div className="text-xs font-medium text-zinc-500">Developer 1</div>
                  <div className="text-sm font-semibold text-white">@{cleanUser}</div>
                </div>
              </div>
              <span className="rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 text-[11px] text-indigo-400">
                Selected
              </span>
            </div>

            {/* Second Developer Form */}
            <form onSubmit={handleStartComparison} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                  Developer 2 (Username)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    autoFocus
                    value={secondUser}
                    onChange={(e) => {
                      setSecondUser(e.target.value);
                      setInputError("");
                    }}
                    placeholder="e.g. Gautam"
                    className="w-full rounded-xl border border-zinc-800 bg-[#121522] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition-colors outline-none"
                  />
                </div>
                {inputError && <p className="mt-1.5 text-xs text-rose-400">{inputError}</p>}
              </div>

              {/* Quick Presets */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs text-zinc-500">
                <span className="text-zinc-500">Quick picks:</span>
                {["callmegautam", "gourijadhav08"].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setSecondUser(p);
                      setInputError("");
                    }}
                    className="cursor-pointer rounded-md bg-zinc-800/70 px-2 py-0.5 text-xs text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-white"
                  >
                    {p}
                  </button>
                ))}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowPromptModal(false);
                    setInputError("");
                  }}
                  className="cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-600/30 transition-all hover:from-indigo-500 hover:to-purple-500"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Compare Now</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
