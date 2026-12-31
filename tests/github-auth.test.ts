import { describe, it, expect, vi, beforeEach } from "vitest";

const mockGetSession = vi.fn();
const mockListUserAccounts = vi.fn();
const mockGetAccessToken = vi.fn();
const mockHeaders = vi.fn(async () => new Headers());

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
import { AuthError, RateLimitError } from "@/lib/github/with-github-errors";

describe("GitHub auth token selection and fallback", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.GITHUB_TOKEN = "server-token";
  });

  it("uses user OAuth token when signed in", async () => {
    mockGetSession.mockResolvedValue({ user: { id: "user-123" } });
    mockListUserAccounts.mockResolvedValue([{ providerId: "github", accountId: "gh-acc-1" }]);
    mockGetAccessToken.mockResolvedValue({ accessToken: "user-oauth-token" });

    const ctx = await resolveGitHubAuth();

    expect(ctx).toEqual({
      token: "user-oauth-token",
      serverToken: "server-token",
      source: "user",
      userId: "user-123",
    });
  });

  it("uses server token when anonymous", async () => {
    mockGetSession.mockResolvedValue(null);

    const ctx = await resolveGitHubAuth();

    expect(ctx).toEqual({
      token: "server-token",
      serverToken: "server-token",
      source: "server",
      userId: null,
    });
  });

  it("falls back to server token and sets needsReconnect on user token 401", async () => {
    const ctx = {
      token: "expired-user-token",
      serverToken: "server-token",
      source: "user" as const,
      userId: "user-123",
    };

    const fn = vi.fn(async (t?: string) => {
      if (t === "expired-user-token") throw new AuthError();
      return { ok: true, used: t };
    });

    const result = await executeWithGitHubToken(ctx, fn);

    expect(result.needsReconnect).toBe(true);
    expect(result.data).toEqual({ ok: true, used: "server-token" });
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("does not fall back to server token when user quota is exhausted", async () => {
    const ctx = {
      token: "user-oauth-token",
      serverToken: "server-token",
      source: "user" as const,
      userId: "user-123",
    };

    const resetAt = Date.now() + 120_000;
    const fn = vi.fn(async () => {
      throw new RateLimitError("GitHub API rate limit exceeded", resetAt);
    });

    await expect(executeWithGitHubToken(ctx, fn)).rejects.toMatchObject({
      name: "RateLimitError",
      resetAt,
    });
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
