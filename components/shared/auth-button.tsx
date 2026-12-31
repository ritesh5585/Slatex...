"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth/client";

function GitHubMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

export function AuthButton() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  if (isPending) {
    return (
      <button
        type="button"
        disabled
        aria-label="Loading authentication"
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg px-2.5 text-xs font-medium text-zinc-400 opacity-50 sm:px-3 sm:text-sm"
      >
        ...
      </button>
    );
  }

  if (!session) {
    const handleSignIn = async () => {
      setAuthError(null);
      setSigningIn(true);
      try {
        const res = await authClient.signIn.social({
          provider: "github",
          callbackURL: window.location.pathname,
          errorCallbackURL: "/?authError=1",
        });

        if (res?.error) {
          setAuthError(res.error.message ?? "Sign in failed. Please try again.");
          return;
        }

        if (res?.data?.url) {
          window.location.assign(res.data.url);
        }
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : "Unable to reach auth server.");
      } finally {
        setSigningIn(false);
      }
    };

    return (
      <div className="flex flex-col items-end gap-1">
        <button
          type="button"
          disabled={signingIn}
          onClick={handleSignIn}
          aria-label="Sign in with GitHub"
          title="Sign in with GitHub"
          className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-3 text-xs font-medium text-white transition-colors hover:bg-zinc-700 active:scale-95 disabled:opacity-50 sm:text-sm"
        >
          <GitHubMark className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">
            {signingIn ? "Redirecting..." : "Sign in with GitHub"}
          </span>
        </button>
        {authError && (
          <p role="alert" className="text-[11px] text-red-400">
            {authError}
          </p>
        )}
      </div>
    );
  }

  const avatarSrc = session.user?.image;
  const userName = session.user?.name || session.user?.email || "GitHub user";

  return (
    <div className="flex items-center gap-2">
      {avatarSrc ? (
        <Image
          src={avatarSrc}
          alt={userName}
          width={32}
          height={32}
          className="h-8 w-8 shrink-0 rounded-full border border-zinc-700 object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-700 bg-zinc-800 text-xs font-semibold text-white"
        >
          {userName.slice(0, 1).toUpperCase()}
        </span>
      )}
      <button
        type="button"
        aria-label="Sign out"
        title="Sign out"
        onClick={async () => {
          await authClient.signOut();
          router.refresh();
        }}
        className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-zinc-700 px-3 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800 active:scale-95 sm:text-sm"
      >
        <LogOut className="h-4 w-4 sm:hidden" />
        <span className="hidden sm:inline">Sign out</span>
      </button>
    </div>
  );
}
