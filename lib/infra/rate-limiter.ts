import { Ratelimit } from "@upstash/ratelimit";
import { headers } from "next/headers";
import { redis } from "./redis";
import { ClientRateLimitError } from "@/lib/github/with-github-errors";

const anonLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(60, "1 h"),
      prefix: "rl:gh-anon",
      analytics: false,
    })
  : null;

const userLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(120, "1 h"),
      prefix: "rl:gh-user",
      analytics: false,
    })
  : null;

const anonFindLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(20, "1 h"),
      prefix: "rl:find-anon",
      analytics: false,
    })
  : null;

const userFindLimiter = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(40, "1 h"),
      prefix: "rl:find-user",
      analytics: false,
    })
  : null;

export function extractClientIp(h: Pick<Headers, "get">): string {
  return (
    h.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip")?.trim() ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local"
  );
}

async function getRateLimitIdentity(userId?: string | null): Promise<{
  key: string;
  isAnonymous: boolean;
}> {
  if (userId) {
    return { key: `user:${userId}`, isAnonymous: false };
  }
  const h = await headers();
  return { key: `ip:${extractClientIp(h)}`, isAnonymous: true };
}

export async function enforceLimit(reason: string, userId?: string | null) {
  const { key, isAnonymous } = await getRateLimitIdentity(userId);
  const limiter = isAnonymous ? anonLimiter : userLimiter;
  if (!limiter) return;

  const { success, reset } = await limiter.limit(key);
  if (!success) {
    const retryAfter = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
    throw new ClientRateLimitError(retryAfter, isAnonymous);
  }
  void reason;
}

export async function enforceFindRepoLimit(reason = "find/repo", userId?: string | null) {
  const { key, isAnonymous } = await getRateLimitIdentity(userId);
  const limiter = isAnonymous ? anonFindLimiter : userFindLimiter;
  if (!limiter) return;

  const { success, reset } = await limiter.limit(key);
  if (!success) {
    const retryAfter = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
    throw new ClientRateLimitError(retryAfter, isAnonymous);
  }
  void reason;
}
