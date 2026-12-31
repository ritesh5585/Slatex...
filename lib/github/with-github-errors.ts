import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class GitHubAPIError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.name = "GitHubAPIError";
    this.status = status;
  }
}

export class GitHubGraphQLError extends GitHubAPIError {
  constructor(message: string, status = 502) {
    super(message, status);
    this.name = "GitHubGraphQLError";
  }
}

export class NotFoundError extends GitHubAPIError {
  constructor(resource: string) {
    super(resource.endsWith("not found") ? resource : `${resource} not found`, 404);
    this.name = "NotFoundError";
  }
}

export class RateLimitError extends GitHubAPIError {
  resetAt?: number;
  constructor(message = "GitHub API rate limit exceeded", resetAt?: number) {
    super(message, 429);
    this.name = "RateLimitError";
    this.resetAt = resetAt;
  }
}

export function formatRateLimitMessage(err: RateLimitError): string {
  if (!err.resetAt) {
    return "GitHub API rate limit exceeded. Please wait a minute and try again.";
  }
  const mins = Math.max(1, Math.ceil((err.resetAt - Date.now()) / 60_000));
  const timeStr = new Date(err.resetAt).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `GitHub API rate limit exceeded. Resets at ${timeStr} (in ~${mins} min${mins !== 1 ? "s" : ""}).`;
}

export class AuthError extends GitHubAPIError {
  constructor(message = "Invalid or missing GitHub token") {
    super(message, 401);
    this.name = "AuthError";
  }
}

export class NetworkError extends GitHubAPIError {
  constructor(cause?: unknown) {
    super(`Network error: ${cause instanceof Error ? cause.message : "unknown"}`, 502);
    this.name = "NetworkError";
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function withGithubErrors<T extends (...args: any[]) => Promise<Response>>(handler: T): T {
  return (async (...args: Parameters<T>) => {
    try {
      return await handler(...args);
    } catch (error) {
      if (error instanceof ZodError) {
        return NextResponse.json(
          {
            error: "Invalid input",
            details: error.issues.map((e) => ({
              path: e.path.join("."),
              message: e.message,
            })),
          },
          { status: 400 },
        );
      }

      if (error instanceof NotFoundError) {
        return NextResponse.json({ error: error.message }, { status: 404 });
      }

      if (error instanceof RateLimitError) {
        return NextResponse.json({ error: error.message }, { status: 429 });
      }

      if (error instanceof GitHubAPIError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
      }

      console.error("[API Error]", error);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
  }) as T;
}

export class ClientRateLimitError extends GitHubGraphQLError {
  public readonly isAnonymous: boolean;
  constructor(
    public readonly retryAfter: number,
    isAnonymous = true,
  ) {
    super(
      isAnonymous
        ? `Rate limit exceeded. Try again later, or sign in with GitHub for a higher limit (resets in ${retryAfter}s)`
        : `Rate limit exceeded. Try again in ${retryAfter}s`,
      429,
    );
    this.name = "ClientRateLimitError";
    this.isAnonymous = isAnonymous;
  }
}
