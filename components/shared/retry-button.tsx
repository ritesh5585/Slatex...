"use client";

import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export function RetryButton({ label = "Try again" }: { label?: string }) {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.refresh()}
      className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-500"
    >
      <RefreshCw className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  );
}
