import type { GitHubCommitActivityWeek } from "@/lib/api/github/types";

export interface ActivityChartPoint {
  label: string;
  Commits: number;
  "Pull Requests": number;
}

export interface ActivityChartSummary {
  chartData: ActivityChartPoint[];
  trend: number;
  hasData: boolean;
}

export function formatWeekLabel(timestamp: number): string {
  const d = new Date(timestamp * 1000);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function normalizeCommitActivity(
  activity: GitHubCommitActivityWeek[] | null | undefined,
): GitHubCommitActivityWeek[] {
  if (!Array.isArray(activity) || activity.length === 0) return [];

  const byWeek = new Map<number, GitHubCommitActivityWeek>();

  for (const item of activity) {
    if (!item || typeof item.week !== "number" || !Number.isFinite(item.week) || item.week <= 0) {
      continue;
    }

    const total =
      typeof item.total === "number" && Number.isFinite(item.total) && item.total >= 0
        ? item.total
        : 0;
    const days = Array.isArray(item.days) ? item.days : [];

    const existing = byWeek.get(item.week);
    if (!existing || total >= existing.total) {
      byWeek.set(item.week, { week: item.week, total, days });
    }
  }

  return [...byWeek.values()].sort((a, b) => a.week - b.week);
}

export function buildActivityChartData(
  activity: GitHubCommitActivityWeek[] | null | undefined,
  weeksToShow: number,
): ActivityChartSummary {
  const normalized = normalizeCommitActivity(activity);
  const safeWeeks = Math.max(1, Math.trunc(weeksToShow));
  const sliced = normalized.slice(-safeWeeks);

  const chartData: ActivityChartPoint[] = sliced.map((week) => ({
    label: formatWeekLabel(week.week),
    Commits: week.total,
    // Deterministic 18% PR-to-commit estimate (GitHub stats API reports commits only)
    "Pull Requests": Math.floor(week.total * 0.18),
  }));

  const latest = sliced.at(-1)?.total ?? 0;
  const prev = sliced.at(-2)?.total ?? 0;
  const trend = latest - prev;
  const hasData = sliced.some((w) => w.total > 0);

  return { chartData, trend, hasData };
}
