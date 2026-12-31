"use client";

import { Card } from "@/components/ui/card";
import { Code2 } from "lucide-react";
import { getLanguageColor as getLangColor } from "@/lib/shared/language-colors";
import { AnimateMetrics } from "@/components/shared/animate-metrics";

interface Props {
  languages: Record<string, number>;
}

export function LanguagePie({ languages }: Props) {
  const entries = Object.entries(languages);
  const total = entries.reduce((sum, [, v]) => sum + v, 0);

  if (entries.length === 0) {
    return (
      <Card className="repo-card-anim flex h-full flex-col items-center justify-center border-zinc-800/60 bg-zinc-900/40 p-6 text-center backdrop-blur-md">
        <Code2 className="h-8 w-8 text-zinc-600" />
        <p className="mt-2 text-sm text-zinc-500">No language data</p>
      </Card>
    );
  }

  const data = entries
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, bytes]) => ({
      name,
      bytes,
      pct: ((bytes / total) * 100).toFixed(1),
      color: getLangColor(name),
    }));

  return (
    <Card className="repo-card-anim h-full border-zinc-800/60 bg-zinc-900/40 p-5 backdrop-blur-md">
      <div className="mb-4 flex items-center gap-2.5">
        <div className="inline-flex rounded-xl bg-purple-500/10 p-2 text-purple-400 ring-1 ring-purple-500/20">
          <Code2 className="h-4 w-4" />
        </div>
        <h2 className="text-base font-semibold text-white">Top languages</h2>
      </div>

      <AnimateMetrics>
        {/* Segmented bar */}
        <div className="mb-5 flex h-2 w-full gap-px overflow-hidden rounded-full">
          {data.map((d) => (
            <div
              key={d.name}
              data-bar
              className="h-full hover:opacity-80"
              style={{ width: `${d.pct}%`, backgroundColor: d.color }}
              title={`${d.name}: ${d.pct}%`}
            />
          ))}
        </div>

        {/* Language rows */}
        <div className="space-y-3">
          {data.map((d) => (
            <div key={d.name} className="group flex items-center gap-3">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: d.color }}
              />
              <span className="flex-1 truncate text-sm text-zinc-300 transition-colors group-hover:text-white">
                {d.name}
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-zinc-800">
                  <div
                    data-bar
                    className="h-full rounded-full"
                    style={{ width: `${d.pct}%`, backgroundColor: d.color }}
                  />
                </div>
                <span
                  data-count={d.pct}
                  data-decimals="1"
                  data-suffix="%"
                  className="w-9 text-right text-xs text-zinc-500 tabular-nums"
                >
                  {d.pct}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </AnimateMetrics>
    </Card>
  );
}
