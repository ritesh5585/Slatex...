import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardSidebar } from "@/components/user/dashboard-sidebar";
import { DashboardHeader } from "@/components/user/dashboard-header";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Find projects — Slatex",
  description: "Enter a GitHub username and get personalized open source project recommendations.",
};

export default function FindLayout({ children }: { children: React.ReactNode }) {
  return (
    <main
      className="flex h-screen overflow-hidden antialiased"
      style={{ background: "var(--bg)", color: "var(--text-primary)" }}
    >
      {/* ── Left Sidebar ─────────────────────────────────────────────────── */}
      <div className="hidden h-full w-52 shrink-0 flex-col md:flex">
        <Suspense fallback={<div className="h-full w-52" />}>
          <DashboardSidebar activeTab="find" />
        </Suspense>
      </div>

      {/* ── Main Content Area ─────────────────────────────────────────────── */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <Suspense fallback={<div className="h-14 w-full" />}>
          <DashboardHeader activeTab="find" />
        </Suspense>

        {/* Scrollable */}
        <div className="relative flex-1 overflow-y-auto">
          <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">{children}</div>
        </div>
      </div>
    </main>
  );
}
