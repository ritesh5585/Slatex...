import type { Metadata } from "next";
import { FindSearchForm } from "@/components/find/FindSearchForm";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { GitFork } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Find projects — Slatex",
  description: "Analyze a GitHub profile and discover open source projects to contribute to.",
};

export default function FindPage() {
  return (
    <ScrollReveal className="flex flex-col gap-6">
      {/* Page header */}
      <div data-reveal>
        <h1
          className="text-[20px] leading-tight font-semibold"
          style={{ color: "var(--text-primary)" }}
        >
          Find projects to contribute to
        </h1>
        <p className="mt-1 text-[14px]" style={{ color: "var(--text-secondary)" }}>
          Enter a GitHub username. We read the public profile and suggest open source projects that
          fit.
        </p>
      </div>

      {/* Search form */}
      <div data-reveal>
        <FindSearchForm />
      </div>

      {/* Empty state prompt */}
      <div
        data-reveal
        className="mt-4 flex flex-col items-center gap-4 rounded-[12px] border py-12 text-center"
        style={{ borderColor: "var(--border)", background: "var(--surface)" }}
      >
        <div
          className="flex h-12 w-12 items-center justify-center rounded-[12px]"
          style={{
            background: "var(--elevated)",
            color: "var(--text-tertiary)",
          }}
        >
          <GitFork className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
            No username yet
          </p>
          <p
            className="mx-auto mt-1 max-w-xs text-[13px] leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            Enter your GitHub username above and we will suggest repositories tailored to your tech
            stack.
          </p>
        </div>
        <p className="text-[12px]" style={{ color: "var(--text-tertiary)" }}>
          Try:{" "}
          <code className="rounded px-1 py-0.5 font-mono" style={{ background: "var(--elevated)" }}>
            ritesh5585
          </code>{" "}
          or{" "}
          <code className="rounded px-1 py-0.5 font-mono" style={{ background: "var(--elevated)" }}>
            torvalds
          </code>
        </p>
      </div>
    </ScrollReveal>
  );
}
