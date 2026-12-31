import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { getAuth } from "@/lib/auth/server";
import { AuthError, RateLimitError } from "./with-github-errors";

export interface GitHubAuthContext {
  token: string | undefined;
  serverToken: string | undefined;
  source: "user" | "server";
  userId: string | null;
}

export interface GitHubTokenExecutionResult<T> {
  data: T;
  needsReconnect: boolean;
}

const getRequestAuthState = cache(() => ({
  needsReconnect: false,
}));

export function getNeedsReconnect(): boolean {
  return getRequestAuthState().needsReconnect;
}

export interface ResolveGitHubAuthOptions {
  forceServerToken?: boolean;
}

/**
 * Only place in the codebase that chooses a GitHub token.
 * Signed-in users use their decrypted GitHub OAuth token; anonymous requests use GITHUB_TOKEN.
 */
export async function resolveGitHubAuth(
  options: ResolveGitHubAuthOptions = {},
): Promise<GitHubAuthContext> {
  const serverToken = process.env.GITHUB_TOKEN;

  if (options.forceServerToken) {
    return { token: serverToken, serverToken, source: "server", userId: null };
  }

  try {
    const reqHeaders = await headers();
    const auth = getAuth();
    const session = await auth.api.getSession({ headers: reqHeaders });
    const userId = session?.user?.id ?? null;

    if (!userId) {
      return { token: serverToken, serverToken, source: "server", userId: null };
    }

    const accounts = await auth.api.listUserAccounts({ headers: reqHeaders });
    const githubAccount = accounts?.find((a) => a.providerId === "github");
    if (!githubAccount) {
      return { token: serverToken, serverToken, source: "server", userId };
    }

    const tokenRes = await auth.api.getAccessToken({
      body: { accountId: githubAccount.accountId, userId },
      headers: reqHeaders,
    });

    if (tokenRes?.accessToken) {
      return {
        token: tokenRes.accessToken,
        serverToken,
        source: "user",
        userId,
      };
    }

    return { token: serverToken, serverToken, source: "server", userId };
  } catch {
    return { token: serverToken, serverToken, source: "server", userId: null };
  }
}

/**
 * Executes a GitHub call with the resolved token.
 * - On user token 401 (AuthError): falls back to serverToken for public data and marks needsReconnect.
 * - On user GitHub quota exhaustion (RateLimitError): rethrows without server-token fallback.
 */
export async function executeWithGitHubToken<T>(
  authCtx: GitHubAuthContext,
  fn: (token: string | undefined) => Promise<T>,
): Promise<GitHubTokenExecutionResult<T>> {
  try {
    const data = await fn(authCtx.token);
    return { data, needsReconnect: false };
  } catch (err) {
    if (err instanceof RateLimitError) {
      throw err;
    }

    if (err instanceof AuthError && authCtx.source === "user" && authCtx.serverToken) {
      getRequestAuthState().needsReconnect = true;
      const data = await fn(authCtx.serverToken);
      return { data, needsReconnect: true };
    }

    throw err;
  }
}
