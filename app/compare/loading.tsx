const WIDTHS = [45, 70, 55, 80, 40, 65];

export default function CompareLoading() {
  return (
    <div className="flex h-screen overflow-hidden bg-[#08090f] text-zinc-100 antialiased">
      {/* Desktop Sidebar Skeleton */}
      <div className="hidden h-full w-56 shrink-0 flex-col border-r border-zinc-800/60 bg-[#0d0e17] px-2 py-5 md:flex">
        {/* Logo */}
        <div className="mb-7 flex items-center gap-2.5 px-3">
          <div className="h-8 w-8 animate-pulse rounded-lg bg-zinc-800" />
          <div className="h-4 w-20 animate-pulse rounded bg-zinc-800" />
        </div>
        {/* Nav Items */}
        <div className="flex flex-col gap-1">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 ${
                i === 4 ? "bg-indigo-600/30" : ""
              }`}
            >
              <div className="h-4 w-4 shrink-0 animate-pulse rounded bg-zinc-800" />
              <div
                className="h-3 animate-pulse rounded bg-zinc-800"
                style={{ width: `${50 + i * 10}px` }}
              />
            </div>
          ))}
        </div>
        {/* Recently viewed */}
        <div className="mt-7">
          <div className="mb-3 ml-3 h-2.5 w-24 animate-pulse rounded bg-zinc-800/70 px-3" />
          <div className="flex flex-col gap-1.5 px-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-1.5">
                <div className="h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-700" />
                <div className="h-2.5 w-28 animate-pulse rounded bg-zinc-800" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main Content Area ────────────────────────────────────────────── */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-[#08090f]">
        {/* Subtle background glow */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-indigo-900/10 via-transparent to-purple-900/5" />

        <div className="relative z-10 mx-auto w-full max-w-5xl flex-1 space-y-7 overflow-y-auto px-4 py-6 sm:px-8">
          {/* Page Title */}
          <div className="space-y-2">
            <div className="h-8 w-56 animate-pulse rounded-xl bg-zinc-800" />
            <div className="h-4 w-80 animate-pulse rounded bg-zinc-800/70" />
          </div>

          {/* Search Bar Skeleton */}
          <div className="flex w-full flex-col items-center gap-2.5 sm:flex-row">
            <div className="h-12 w-full flex-1 animate-pulse rounded-xl border border-zinc-800 bg-[#0e111c]" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-zinc-700/50 sm:w-28" />
          </div>

          {/* Preset Links Skeleton */}
          <div className="flex items-center gap-3">
            <div className="h-3 w-10 animate-pulse rounded bg-zinc-800" />
            {[80, 95, 75].map((w, i) => (
              <div
                key={i}
                className={`h-3 animate-pulse rounded bg-zinc-800`}
                style={{ width: `${w}px` }}
              />
            ))}
          </div>

          {/* Profile Identity Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {["blue", "amber"].map((accent) => (
              <div
                key={accent}
                className="flex items-center gap-4 rounded-2xl border border-zinc-800/80 bg-[#0e111c]/60 p-4"
              >
                {/* Avatar */}
                <div
                  className={`h-14 w-14 shrink-0 animate-pulse rounded-full ${
                    accent === "blue" ? "bg-blue-900/40" : "bg-amber-900/40"
                  }`}
                />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-36 animate-pulse rounded bg-zinc-700" />
                  <div className="h-3 w-24 animate-pulse rounded bg-zinc-800" />
                  <div className="h-3 w-32 animate-pulse rounded bg-zinc-800" />
                </div>
              </div>
            ))}
          </div>

          {/* Verdict Line Skeleton */}
          <div className="h-4 w-full max-w-2xl animate-pulse rounded bg-zinc-800" />

          {/* Head-to-Head Analysis Section */}
          <div className="space-y-4 pt-1">
            <div className="flex items-center justify-between">
              <div className="h-5 w-64 animate-pulse rounded bg-zinc-800" />
              <div className="h-6 w-36 animate-pulse rounded-full bg-indigo-900/40" />
            </div>

            {/* 3 Domain Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="space-y-2 rounded-xl border border-zinc-800 bg-[#0e111c]/70 p-4"
                >
                  <div className="h-3 w-20 animate-pulse rounded bg-zinc-800" />
                  <div className="h-4 w-28 animate-pulse rounded bg-zinc-700" />
                  <div className="h-3 w-36 animate-pulse rounded bg-zinc-800/70" />
                </div>
              ))}
            </div>

            {/* Language Summary Card */}
            <div className="space-y-2 rounded-xl border border-zinc-800 bg-[#0e111c]/70 p-4">
              <div className="h-3 w-44 animate-pulse rounded bg-zinc-800" />
              <div className="h-3 w-full max-w-xl animate-pulse rounded bg-zinc-800/70" />
              <div className="h-3 w-4/5 animate-pulse rounded bg-zinc-800/50" />
              <div className="flex gap-2 pt-1">
                <div className="h-5 w-40 animate-pulse rounded-full bg-blue-900/30" />
                <div className="h-5 w-40 animate-pulse rounded-full bg-amber-900/30" />
              </div>
            </div>

            {/* Strengths Side-by-Side */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {["blue", "amber"].map((accent) => (
                <div
                  key={accent}
                  className={`rounded-xl border p-3.5 ${
                    accent === "blue" ? "border-blue-900/30" : "border-amber-900/30"
                  } space-y-2 bg-[#0e111c]/60`}
                >
                  <div
                    className={`h-3 w-32 animate-pulse rounded ${accent === "blue" ? "bg-blue-900/50" : "bg-amber-900/50"}`}
                  />
                  {[1, 2].map((j) => (
                    <div key={j} className="flex items-start gap-1.5">
                      <div
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 animate-pulse rounded-full ${accent === "blue" ? "bg-blue-900/60" : "bg-amber-900/60"}`}
                      />
                      <div className="h-3 w-full animate-pulse rounded bg-zinc-800" />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Numbers Section */}
          <div className="space-y-3">
            <div className="h-5 w-24 animate-pulse rounded bg-zinc-800" />
            <div className="space-y-3 rounded-2xl border border-zinc-800/80 bg-[#0e111c]/60 p-4 sm:p-5">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="grid grid-cols-[60px_1fr_auto_1fr_60px] items-center gap-2 py-1.5 sm:grid-cols-[80px_1fr_130px_1fr_80px] sm:gap-3"
                >
                  {/* Left value */}
                  <div className="ml-auto h-3.5 w-10 animate-pulse rounded bg-zinc-700" />
                  {/* Left bar */}
                  <div className="flex justify-end">
                    <div
                      className="h-2 animate-pulse rounded-full bg-blue-700/40"
                      style={{ width: `${WIDTHS[i % WIDTHS.length]}%` }}
                    />
                  </div>
                  {/* Label */}
                  <div
                    className="mx-auto h-3 animate-pulse rounded bg-zinc-800"
                    style={{ width: "80px" }}
                  />
                  {/* Right bar */}
                  <div className="flex justify-start">
                    <div
                      className="h-2 animate-pulse rounded-full bg-amber-700/40"
                      style={{ width: `${WIDTHS[i % WIDTHS.length]}%` }}
                    />
                  </div>
                  {/* Right value */}
                  <div className="h-3.5 w-10 animate-pulse rounded bg-zinc-700" />
                </div>
              ))}
            </div>
          </div>

          {/* Contributions Per Month Chart */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="h-5 w-52 animate-pulse rounded bg-zinc-800" />
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 animate-pulse rounded-sm bg-blue-700/50" />
                  <div className="h-3 w-16 animate-pulse rounded bg-zinc-800" />
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="h-2.5 w-2.5 animate-pulse rounded-sm bg-amber-700/50" />
                  <div className="h-3 w-16 animate-pulse rounded bg-zinc-800" />
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-zinc-800/80 bg-[#0e111c]/60 p-4 sm:p-5">
              {/* Bar Chart Skeleton */}
              <div className="flex h-60 w-full items-end gap-1.5 px-2 pb-4 sm:h-64">
                {[45, 70, 55, 80, 40, 90, 60, 75, 50, 85, 65, 55].map((h, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1">
                    <div className="flex w-full items-end gap-0.5">
                      <div
                        className="flex-1 animate-pulse rounded-t bg-blue-700/30"
                        style={{ height: `${h * 0.6}px` }}
                      />
                      <div
                        className="flex-1 animate-pulse rounded-t bg-amber-700/30"
                        style={{ height: `${h}px` }}
                      />
                    </div>
                    <div className="h-2 w-4 animate-pulse rounded bg-zinc-800" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Languages Section */}
          <div className="space-y-3">
            <div className="h-5 w-24 animate-pulse rounded bg-zinc-800" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {["blue", "amber"].map((accent) => (
                <div
                  key={accent}
                  className="space-y-3 rounded-2xl border border-zinc-800/80 bg-[#0e111c]/60 p-4 sm:p-5"
                >
                  <div className="h-3 w-40 animate-pulse rounded bg-zinc-800" />
                  {/* Segmented bar */}
                  <div className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full">
                    {[57, 19, 10, 14].map((w, i) => (
                      <div
                        key={i}
                        className="h-full animate-pulse rounded-full"
                        style={{
                          width: `${w}%`,
                          backgroundColor: ["#1e3a5f", "#3f2d1a", "#1a2a3a", "#2a2a2a"][i],
                        }}
                      />
                    ))}
                  </div>
                  {/* Language List */}
                  <div className="space-y-2 pt-1">
                    {[1, 2, 3, 4].map((j) => (
                      <div key={j} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="h-2.5 w-2.5 animate-pulse rounded-full bg-zinc-700" />
                          <div className="h-3 w-20 animate-pulse rounded bg-zinc-800" />
                        </div>
                        <div className="h-3 w-12 animate-pulse rounded bg-zinc-800" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Most Starred Repos */}
          <div className="space-y-3 pb-8">
            <div className="h-5 w-48 animate-pulse rounded bg-zinc-800" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {[0, 1].map((col) => (
                <div key={col} className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800/80 bg-[#0e111c]/60 p-3.5"
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="h-3.5 w-36 animate-pulse rounded bg-zinc-700" />
                        <div className="flex items-center gap-1.5">
                          <div className="h-2 w-2 animate-pulse rounded-full bg-zinc-700" />
                          <div className="h-2.5 w-16 animate-pulse rounded bg-zinc-800" />
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <div className="h-3.5 w-3.5 animate-pulse rounded bg-amber-900/40" />
                        <div className="h-3 w-14 animate-pulse rounded bg-zinc-800" />
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
