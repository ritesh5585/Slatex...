import { redis } from "./redis";

export interface CacheOptions {
  /** Additional seconds a stale entry may be served if fresh reload fails with a transient error. */
  staleTtl?: number;
  /** Return false for errors (e.g. 404/401) that must not fall back to stale cache. */
  canServeStaleOnError?: (err: unknown) => boolean;
}

interface CacheEnvelope<T> {
  v: T;
  ts?: number;
}

export async function cached<T>(
  key: string,
  ttl: number,
  loader: () => Promise<T>,
  options: CacheOptions = {},
): Promise<T> {
  const staleTtl = options.staleTtl ?? 0;
  let staleValue: T | undefined;
  let hasStale = false;

  if (redis) {
    try {
      const hit = await redis.get<CacheEnvelope<T>>(key);
      if (hit !== null) {
        const ageMs = hit.ts ? Date.now() - hit.ts : 0;
        const isFresh = ageMs <= ttl * 1000;
        if (isFresh) {
          console.log(JSON.stringify({ evt: "cache", hit: true, key }));
          return hit.v;
        }
        if (staleTtl > 0 && ageMs <= (ttl + staleTtl) * 1000) {
          staleValue = hit.v;
          hasStale = true;
        }
      }
    } catch (e) {
      console.error("cache get failed", e);
    }
  }

  console.log(JSON.stringify({ evt: "cache", hit: false, key }));

  let fresh: T;
  try {
    fresh = await loader();
  } catch (err) {
    const allowStale = options.canServeStaleOnError ? options.canServeStaleOnError(err) : true;
    if (hasStale && allowStale) {
      console.log(JSON.stringify({ evt: "cache", hit: "stale", key }));
      return staleValue as T;
    }
    throw err;
  }

  if (redis) {
    try {
      await redis.set(key, { v: fresh, ts: Date.now() }, { ex: ttl + staleTtl });
    } catch (e) {
      console.error("cache set failed", e);
    }
  }

  return fresh;
}
