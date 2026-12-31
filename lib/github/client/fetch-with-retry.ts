import { NetworkError } from "../with-github-errors";

const DEFAULT_TIMEOUT_MS = 10_000;
const MAX_RETRIES = 2;
const BASE_BACKOFF_MS = 200;

export interface FetchRetryOptions {
  timeoutMs?: number;
  maxRetries?: number;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchWithRetry(
  url: string,
  init: RequestInit,
  options: FetchRetryOptions = {},
): Promise<Response> {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxRetries = options.maxRetries ?? MAX_RETRIES;

  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(url, {
        ...init,
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (res.status >= 500 && attempt < maxRetries) {
        await sleep(BASE_BACKOFF_MS * (attempt + 1));
        continue;
      }

      return res;
    } catch (err) {
      clearTimeout(timer);
      lastError = err;

      if (attempt < maxRetries) {
        await sleep(BASE_BACKOFF_MS * (attempt + 1));
        continue;
      }
    }
  }

  throw new NetworkError(lastError);
}
