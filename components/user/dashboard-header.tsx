"use client";

import { useEffect, useState } from "react";
import type { Route } from "next";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  ExternalLink,
  X,
  LayoutDashboard,
  BookOpen,
  BarChart2,
  GitFork,
} from "lucide-react";
import { DashboardSidebar } from "./dashboard-sidebar";

interface DashboardHeaderProps {
  username?: string;
  userUrl?: string;
  activeTab?: string;
  recentlyViewed?: { label: string; href: string }[];
}

function SearchBox({
  initial,
  onFocusChange,
}: {
  initial: string;
  onFocusChange: (focused: boolean) => void;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initial);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = value.trim().replace(/^@/, "");
    if (query) router.push(`/profiles?username=${encodeURIComponent(query)}`);
  };

  return (
    <form
      onSubmit={handleSearch}
      className="min-w-0 flex-1 transition-all duration-200 ease-out sm:max-w-sm"
    >
      <div className="relative w-full">
        <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          placeholder="Search user or repo..."
          value={value}
          onFocus={() => onFocusChange(true)}
          onBlur={() => onFocusChange(false)}
          onChange={(e) => setValue(e.target.value)}
          className="w-full rounded-lg border border-zinc-800/80 bg-zinc-900/80 py-1.5 pr-8 pl-8 text-xs text-zinc-200 transition-all outline-none placeholder:text-zinc-600 focus:outline-none"
        />
        {value && (
          <button
            type="submit"
            onMouseDown={(e) => e.preventDefault()}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[10px] font-medium text-indigo-400 hover:text-indigo-300"
          >
            ↵
          </button>
        )}
      </div>
    </form>
  );
}

export function DashboardHeader({
  username = "",
  userUrl,
  activeTab,
  recentlyViewed = [],
}: DashboardHeaderProps) {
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

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const mobileNavItems = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
      href: `/profiles?username=${encodeURIComponent(cleanUser)}`,
    },
    {
      id: "repos",
      label: "Repositories",
      icon: BookOpen,
      href: `/profiles/repositories?username=${encodeURIComponent(cleanUser)}`,
    },
    {
      id: "commits",
      label: "Commits",
      icon: BarChart2,
      href: `/profiles/commits?username=${encodeURIComponent(cleanUser)}`,
    },
    {
      id: "find",
      label: "Find projects",
      icon: GitFork,
      href: cleanUser ? `/find/${encodeURIComponent(cleanUser)}` : "/find",
    },
  ];

  return (
    <>
      <header className="relative z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-zinc-800/60 bg-[#0d0e17] px-3 sm:gap-3 sm:px-6">
        {/* Mobile Hamburger & Logo */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Image
                src="/icons/slatex-menu.svg"
                alt=""
                width={20}
                height={20}
                className="h-5 w-5"
              />
            )}
          </button>
        </div>

        {/* Search input form */}
        <SearchBox key={cleanUser} initial={cleanUser} onFocusChange={setSearchFocused} />

        {/* Right side actions */}
        <div
          className={`flex shrink-0 items-center gap-2 transition-all duration-200 ease-out ${
            searchFocused
              ? "max-sm:pointer-events-none max-sm:max-w-0 max-sm:overflow-hidden max-sm:opacity-0"
              : "max-sm:max-w-[140px] max-sm:opacity-100"
          }`}
        >
          {userUrl && (
            <a
              href={userUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-white shadow-md shadow-indigo-700/20 transition-all hover:bg-indigo-500 active:scale-95 sm:px-3"
            >
              <ExternalLink className="h-3 w-3" />
              <span className="hidden sm:inline">View on GitHub</span>
              <span className="sm:hidden">GitHub</span>
            </a>
          )}
        </div>
      </header>

      {/* Mobile Quick Navigation Tabs */}
      <div className="z-10 flex scrollbar-none items-center gap-1.5 overflow-x-auto border-b border-zinc-800/60 bg-[#0d0e17]/95 px-3 py-2 backdrop-blur-sm md:hidden">
        {mobileNavItems.map(({ id, label, icon: Icon, href }) => {
          const isActive = currentTab === id;
          return (
            <Link
              key={id}
              href={href as Route}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap transition-all ${
                isActive
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                  : "border border-zinc-800/60 bg-zinc-900/80 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              }`}
            >
              <Icon className="h-3 w-3" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>

      {/* Mobile Drawer Overlay */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`fixed inset-0 z-50 flex transition-opacity duration-300 md:hidden ${
          mobileMenuOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div
          className={`fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${
            mobileMenuOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setMobileMenuOpen(false)}
        />
        <div
          className={`relative z-10 flex h-full w-64 max-w-[80vw] flex-col bg-[#0d0e17] shadow-2xl transition-transform duration-300 ease-out ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <DashboardSidebar
            username={cleanUser}
            activeTab={currentTab}
            recentlyViewed={recentlyViewed}
            isOpen={mobileMenuOpen}
            onItemClick={() => setMobileMenuOpen(false)}
          />
        </div>
      </div>
    </>
  );
}
