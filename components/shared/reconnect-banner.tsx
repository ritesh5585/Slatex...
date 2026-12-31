"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { authClient } from "@/lib/auth/client";

export function ReconnectBanner() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const handleReconnect = async () => {
    setError(null);
    setPending(true);
    try {
      const res = await authClient.signIn.social({
        provider: "github",
        callbackURL: window.location.pathname + window.location.search,
        errorCallbackURL: "/?authError=1",
      });
      if (res?.error) {
        setError(res.error.message ?? "Could not reconnect GitHub.");
        return;
      }
      if (res?.data?.url) {
        window.location.assign(res.data.url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reconnect GitHub.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
      <div className="flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
        <span>
          Your GitHub token expired or was revoked. Showing public data.
          {error ? ` (${error})` : ""}
        </span>
      </div>
      <button
        type="button"
        disabled={pending}
        onClick={handleReconnect}
        className="cursor-pointer rounded-lg bg-amber-500 px-3 py-1 font-semibold text-zinc-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
      >
        {pending ? "Connecting..." : "Reconnect GitHub"}
      </button>
    </div>
  );
}
