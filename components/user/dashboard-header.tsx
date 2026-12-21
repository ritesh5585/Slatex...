"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import {
  Search,
  ExternalLink,
  Menu,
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

export function DashboardHeader({
  username = "",
  userUrl,
  activeTab,
  recentlyViewed = [],
}: DashboardHeaderProps) {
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

  const [searchValue, setSearchValue] = useState(cleanUser);

  useEffect(() => {
    if (cleanUser) {
      setSearchValue(cleanUser);
    }
  }, [cleanUser]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchValue.trim().replace(/^@/, "");
    if (query) {
      router.push(`/profiles?username=${encodeURIComponent(query)}`);
    }
  };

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
      <header className="z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-zinc-800/60 bg-[#0d0e17] px-3 sm:px-6">
        {/* Mobile Hamburger & Logo */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Search input form */}
        <form onSubmit={handleSearch} className="max-w-sm flex-1">
          <div className="relative">
            <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search user or repository..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="w-full rounded-lg border border-zinc-800/80 bg-zinc-900/80 py-1.5 pr-8 pl-8 text-xs text-zinc-200 transition-all placeholder:text-zinc-600 focus:border-indigo-500/70 focus:ring-1 focus:ring-indigo-500/30 focus:outline-none"
            />
            {searchValue && (
              <button
                type="submit"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[10px] font-medium text-indigo-400 hover:text-indigo-300"
              >
                ↵
              </button>
            )}
          </div>
        </form>

        {/* Right side actions */}
        <div className="flex items-center gap-2">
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
      <div className="no-scrollbar z-10 flex items-center gap-1.5 overflow-x-auto border-b border-zinc-800/60 bg-[#0d0e17]/95 px-3 py-2 backdrop-blur-sm md:hidden">
        {mobileNavItems.map(({ id, label, icon: Icon, href }) => {
          const isActive = currentTab === id;
          return (
            <Link
              key={id}
              href={href as any}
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
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-64 max-w-[80vw] flex-col bg-[#0d0e17] shadow-2xl">
            <DashboardSidebar
              username={cleanUser}
              activeTab={currentTab}
              recentlyViewed={recentlyViewed}
              onItemClick={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
