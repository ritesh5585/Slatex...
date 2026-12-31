"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  Activity,
  GitCommit,
  Users,
  Tag,
  BookOpen,
  ExternalLink,
  Calendar,
  Scale,
  GitBranch,
  Share2,
  Home,
} from "lucide-react";

interface RepoSidebarProps {
  owner: string;
  repoName: string;
  repoUrl: string;
  homepage?: string | null;
  description?: string | null;
  license?: string | null;
  createdAt?: string | null;
  pushedAt?: string | null;
  defaultBranch?: string | null;
  activeSection?: string;
  onSectionChange?: (section: string) => void;
  isOpen?: boolean;
}

const navItems = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "activity", label: "Activity", icon: Activity },
  { id: "commits", label: "Commits", icon: GitCommit },
  { id: "people", label: "Contributors", icon: Users },
  { id: "releases", label: "Releases", icon: Tag },
  { id: "readme", label: "README", icon: BookOpen },
];

function formatDate(dateStr: string | null | undefined) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function RepoSidebar({
  owner,
  repoName,
  repoUrl,
  homepage,
  description,
  license,
  createdAt,
  pushedAt,
  defaultBranch,
  activeSection = "overview",
  onSectionChange,
  isOpen = true,
}: RepoSidebarProps) {
  return (
    <aside className="flex h-full w-full flex-col overflow-y-auto border-r border-zinc-800/60 bg-[#0d0e17] px-2 py-5 select-none">
      {/* Logo */}
      <Link
        href="/"
        className="group mb-7 flex cursor-pointer items-center gap-2.5 px-3 transition-opacity hover:opacity-90"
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

      {/* Nav */}
      <nav className="flex flex-col gap-1">
        {navItems.map(({ id, label, icon: Icon }) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSectionChange?.(id)}
              className={`group flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-all duration-200 ${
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
            </button>
          );
        })}
      </nav>

      {/* About */}
      <div className="mt-7 px-2">
        <p className="mb-3 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
          About
        </p>
        {description && <p className="mb-3 text-xs leading-relaxed text-zinc-400">{description}</p>}
        {homepage && (
          <a
            href={homepage}
            target="_blank"
            rel="noreferrer"
            className="mb-1.5 flex items-center gap-1.5 truncate text-xs text-indigo-400 hover:text-indigo-300"
          >
            <ExternalLink className="h-3 w-3 shrink-0" />
            <span className="truncate">{homepage.replace(/^https?:\/\//, "")}</span>
          </a>
        )}
        <a
          href={repoUrl}
          target="_blank"
          rel="noreferrer"
          className="mb-4 flex items-center gap-1.5 truncate text-xs text-indigo-400 hover:text-indigo-300"
        >
          <ExternalLink className="h-3 w-3 shrink-0" />
          <span className="truncate">
            github.com/{owner}/{repoName}
          </span>
        </a>

        <div className="space-y-2.5 text-xs">
          {license && (
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-zinc-500">
                <Scale className="h-3 w-3" /> License
              </span>
              <span className="font-medium text-zinc-300">{license}</span>
            </div>
          )}
          {createdAt && (
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-zinc-500">
                <Calendar className="h-3 w-3" /> Created
              </span>
              <span className="font-medium text-zinc-300">{formatDate(createdAt)}</span>
            </div>
          )}
          {pushedAt && (
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-zinc-500">
                <Activity className="h-3 w-3" /> Last pushed
              </span>
              <span className="font-medium text-zinc-300">{formatDate(pushedAt)}</span>
            </div>
          )}
          {defaultBranch && (
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-zinc-500">
                <GitBranch className="h-3 w-3" /> Default branch
              </span>
              <span className="font-mono text-[10px] font-medium text-zinc-300">
                {defaultBranch}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom share */}
      <div className="mt-auto flex flex-col gap-2 px-1 pt-6">
        <Link
          href="/"
          className="flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-indigo-500"
        >
          Get started
        </Link>
        <a
          href={repoUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 rounded-lg border border-transparent px-2.5 py-2 text-xs font-medium text-zinc-400 transition-all hover:border-zinc-800 hover:bg-zinc-800/40 hover:text-zinc-200"
        >
          <Share2 className="h-3.5 w-3.5 text-zinc-500" />
          <span>View on GitHub</span>
        </a>
      </div>
    </aside>
  );
}
