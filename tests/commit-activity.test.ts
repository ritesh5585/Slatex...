import { describe, expect, it } from "vitest";
import { buildActivityChartData, normalizeCommitActivity } from "@/lib/shared/commit-activity";
import type { GitHubCommitActivityWeek } from "@/lib/github/types";

describe("normalizeCommitActivity", () => {
  it("filters invalid weeks, deduplicates, and sorts ascending by week", () => {
    const raw: GitHubCommitActivityWeek[] = [
      { week: 1700611200, total: 10, days: [1, 2, 3, 4, 0, 0, 0] },
      { week: NaN, total: 5, days: [] },
      { week: -10, total: 5, days: [] },
      { week: 1700006400, total: 4, days: [1, 1, 1, 1, 0, 0, 0] },
      { week: 1700611200, total: 14, days: [2, 2, 3, 3, 4, 0, 0] },
    ];

    const normalized = normalizeCommitActivity(raw);
    expect(normalized).toHaveLength(2);
    expect(normalized[0].week).toBe(1700006400);
    expect(normalized[1].week).toBe(1700611200);
    expect(normalized[1].total).toBe(14);
  });

  it("handles empty or nullish input", () => {
    expect(normalizeCommitActivity([])).toEqual([]);
    expect(normalizeCommitActivity(null)).toEqual([]);
    expect(normalizeCommitActivity(undefined)).toEqual([]);
  });
});

describe("buildActivityChartData", () => {
  const sample: GitHubCommitActivityWeek[] = Array.from({ length: 60 }, (_, idx) => ({
    week: 1700006400 + idx * 604800,
    total: idx + 1,
    days: [0, 0, 0, 0, 0, 0, idx + 1],
  }));

  it("slices 1Y to at most 52 weeks and computes deterministic PR estimates & trend", () => {
    const res = buildActivityChartData(sample, 52);
    expect(res.chartData).toHaveLength(52);
    expect(res.hasData).toBe(true);
    expect(res.trend).toBe(1);
    expect(res.chartData[51].Commits).toBe(60);
    expect(res.chartData[51]["Pull Requests"]).toBe(Math.floor(60 * 0.18));
  });

  it("handles single week (7D) slice and zero-activity empty state", () => {
    const single = buildActivityChartData(sample, 1);
    expect(single.chartData).toHaveLength(1);
    expect(single.hasData).toBe(true);
    expect(single.trend).toBe(60);

    const zero = buildActivityChartData([{ week: 1700006400, total: 0, days: [] }], 1);
    expect(zero.hasData).toBe(false);
  });
});
