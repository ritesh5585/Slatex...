"use client";

import React, { useState } from "react";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface FindSearchFormProps {
  defaultValue?: string;
}

/**
 * Input + Analyze button. On submit → router.push(/find/username).
 */
export function FindSearchForm({ defaultValue = "" }: FindSearchFormProps) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = value.trim().replace(/^@/, "");
    if (!clean) return;
    setLoading(true);
    router.push(`/find/${encodeURIComponent(clean)}` as Route);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-full flex-col items-stretch gap-2 sm:flex-row sm:items-center"
    >
      {/* Prefix + input */}
      <div
        className="flex flex-1 items-center overflow-hidden rounded-[8px] border"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <span
          className="shrink-0 pr-1 pl-3 text-[13px] select-none"
          style={{ color: "var(--text-tertiary)" }}
        >
          github.com/
        </span>
        <input
          id="find-username-input"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="username"
          autoComplete="off"
          spellCheck={false}
          className="min-h-[44px] flex-1 bg-transparent py-2 pr-3 text-[14px] outline-none"
          style={{ color: "var(--text-primary)" }}
          aria-label="GitHub username to analyze"
        />
      </div>

      <Button
        type="submit"
        disabled={!value.trim() || loading}
        className="min-h-[44px] shrink-0 px-5 text-[14px]"
        aria-label="Analyze GitHub profile"
      >
        {loading ? "Analyzing…" : "Analyze"}
      </Button>
    </form>
  );
}
