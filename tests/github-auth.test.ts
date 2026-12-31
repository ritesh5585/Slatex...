import { describe, it, expect, vi, beforeEach } from "vitest";

const mockGetSession = vi.fn();
const mockListUserAccounts = vi.fn();
const mockGetAccessToken = vi.fn();
const mockHeaders = vi.fn(async () => new Headers());

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  return {
    ...actual,
    cache: <T extends (...args: unknown[]) => unknown>(fn: T) => fn,
  };
});
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: () => mockHeaders() }));
vi.mock("@/lib/auth/server", () => ({
  getAuth: () => ({
    api: {
      getSession: (...args: unknown[]) => mockGetSession(...args),
      listUserAccounts: (...args: unknown[]) => mockListUserAccounts(...args),
      getAccessToken: (...args: unknown[]) => mockGetAccessToken(...args),
    },
  }),
}));

import { resolveGitHubAuth, executeWithGitHubToken } from "@/lib/github/auth";
import {
  AuthError,
  RateLimitError,
  formatRateLimitMessage,
  withGithubErrors,
} from "@/lib/github/with-github-errors";

describe("GitHub auth token selection and fallback", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.GITHUB_TOKEN = "ghp_server_secret_token";
  });

  it("uses user OAuth token when signed in", async () => {
    mockGetSession.mockResolvedValue({ user: { id: "user-123" } });
    mockListUserAccounts.mockResolvedValue([{ providerId: "github", accountId: "gh-acc-1" }]);
    mockGetAccessToken.mockResolvedValue({ accessToken: "gho_user_oauth_token" });

    const ctx = await resolveGitHubAuth();

    expect(ctx).toEqual({
      token: "gho_user_oauth_token",
      serverToken: "ghp_server_secret_token",
      source: "user",
      userId: "user-123",
    });
  });

  it("uses server token when signed out", async () => {
    mockGetSession.mockResolvedValue(null);

    const ctx = await resolveGitHubAuth();

    expect(ctx).toEqual({
      token: "ghp_server_secret_token",
      serverToken: "ghp_server_secret_token",
      source: "server",
      userId: null,
    });
  });

  it("keeps two users isolated when resolving tokens", async () => {
    mockGetSession.mockResolvedValueOnce({ user: { id: "user-A" } });
    mockListUserAccounts.mockResolvedValueOnce([{ providerId: "github", accountId: "acc-A" }]);
    mockGetAccessToken.mockResolvedValueOnce({ accessToken: "gho_token_A" });

    mockGetSession.mockResolvedValueOnce({ user: { id: "user-B" } });
    mockListUserAccounts.mockResolvedValueOnce([{ providerId: "github", accountId: "acc-B" }]);
    mockGetAccessToken.mockResolvedValueOnce({ accessToken: "gho_token_B" });

    const ctxA = await resolveGitHubAuth();
    const ctxB = await resolveGitHubAuth();

    expect(ctxA.token).toBe("gho_token_A");
    expect(ctxA.userId).toBe("user-A");
    expect(ctxB.token).toBe("gho_token_B");
    expect(ctxB.userId).toBe("user-B");
  });

  it("falls back to server token and sets needsReconnect on revoked user token (401)", async () => {
    const ctx = {
      token: "gho_revoked_user_token",
      serverToken: "ghp_server_secret_token",
      source: "user" as const,
      userId: "user-123",
    };

    const fn = vi.fn(async (t?: string) => {
      if (t === "gho_revoked_user_token") throw new AuthError();
      return { ok: true, used: t };
    });

    const result = await executeWithGitHubToken(ctx, fn);

    expect(result.needsReconnect).toBe(true);
    expect(result.data).toEqual({ ok: true, used: "ghp_server_secret_token" });
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("does not fall back to server token when user quota is exhausted and formats reset time", async () => {
    const ctx = {
      token: "gho_user_oauth_token",
      serverToken: "ghp_server_secret_token",
      source: "user" as const,
      userId: "user-123",
    };

    const resetAt = Date.now() + 180_000;
    const fn = vi.fn(async () => {
      throw new RateLimitError("GitHub API rate limit exceeded", resetAt);
    });

    await expect(executeWithGitHubToken(ctx, fn)).rejects.toMatchObject({
      name: "RateLimitError",
      resetAt,
    });
    expect(fn).toHaveBeenCalledTimes(1);

    const formatted = formatRateLimitMessage(new RateLimitError("limit", resetAt));
    expect(formatted).toContain("Resets at");
    expect(formatted).toContain("min");
  });

  it("never exposes tokens in API error responses or logs", async () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const handler = withGithubErrors(async (): Promise<Response> => {
      throw new Error("Unexpected failure");
    });

    const res = await handler();
    const body = await res.text();

    expect(res.status).toBe(500);
    expect(body).not.toContain("ghp_server_secret_token");
    expect(body).not.toContain("gho_");
    for (const call of errSpy.mock.calls) {
      expect(JSON.stringify(call)).not.toContain("ghp_server_secret_token");
    }
    errSpy.mockRestore();
  });
});
