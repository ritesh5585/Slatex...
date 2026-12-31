"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

export function AuthButton() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return (
      <button
        type="button"
        disabled
        className="rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-400 opacity-50 sm:text-sm"
      >
        Loading...
      </button>
    );
  }

  if (!session) {
    return (
      <button
        type="button"
        onClick={() =>
          authClient.signIn.social({
            provider: "github",
            callbackURL: window.location.pathname,
            errorCallbackURL: "/?authError=1",
          })
        }
        className="cursor-pointer rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-700 sm:text-sm"
      >
        Sign in with GitHub
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={async () => {
        await authClient.signOut();
        router.refresh();
      }}
      className="cursor-pointer rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800 sm:text-sm"
    >
      Sign out
    </button>
  );
}
