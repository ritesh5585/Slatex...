import { DashboardHeader } from "@/components/user/dashboard-header";
import { DashboardSidebar } from "@/components/user/dashboard-sidebar";
import { Skeleton } from "@/components/ui/skeleton";

export default function CommitsLoading() {
  return (
    <main className="flex h-screen overflow-hidden bg-[#08090f] text-zinc-100 antialiased">
      <div className="hidden h-full w-52 shrink-0 flex-col md:flex">
        <DashboardSidebar activeTab="commits" />
      </div>

      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <div className="hero-glow" />
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-[0.06]" />
        <DashboardHeader activeTab="commits" />

        <div className="relative z-10 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
            <Skeleton className="h-24 w-full rounded-2xl bg-zinc-900/60" />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-20 rounded-xl bg-zinc-900/60" />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-40 rounded-2xl bg-zinc-900/60" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
