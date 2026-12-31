import { describe, it, expect, vi, beforeEach } from "vitest";

const mockRedisGet = vi.fn();
const mockRedisSet = vi.fn();

vi.mock("@/lib/infra/redis", () => ({
  redis: {
    get: (...args: unknown[]) => mockRedisGet(...args),
    set: (...args: unknown[]) => mockRedisSet(...args),
  },
}));

import { extractClientIp } from "@/lib/infra/rate-limiter";
import { cached } from "@/lib/infra/cache";
import { ClientRateLimitError } from "@/lib/github/with-github-errors";

describe("Rate limiter IP extraction and error messages", () => {
  it("prefers Vercel platform header x-vercel-forwarded-for", () => {
    const headers = new Headers({
      "x-vercel-forwarded-for": "203.0.113.10, 10.0.0.1",
      "x-forwarded-for": "198.51.100.2",
    });
    expect(extractClientIp(headers)).toBe("203.0.113.10");
  });

  it("includes reset time and sign-in prompt for anonymous 429", () => {
    const err = new ClientRateLimitError(120, true);
    expect(err.status).toBe(429);
    expect(err.retryAfter).toBe(120);
    expect(err.isAnonymous).toBe(true);
    expect(err.message).toContain("Try again later, or sign in with GitHub for a higher limit");
    expect(err.message).not.toMatch(/unlimited/i);
  });

  it("includes reset time for signed-in user 429 without sign-in prompt", () => {
    const err = new ClientRateLimitError(90, false);
    expect(err.status).toBe(429);
    expect(err.retryAfter).toBe(90);
    expect(err.isAnonymous).toBe(false);
    expect(err.message).toContain("90s");
    expect(err.message).not.toContain("sign in with GitHub");
  });
});

describe("Cache failure isolation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not cache loader errors in Redis", async () => {
    mockRedisGet.mockResolvedValue(null);

    await expect(
      cached("gh:v1:user:test", 600, async () => {
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");

    expect(mockRedisSet).not.toHaveBeenCalled();
  });
});
