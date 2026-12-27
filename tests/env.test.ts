import { describe, it, expect } from "vitest";
import { envSchema } from "@/lib/env";

describe("envSchema", () => {
  it("accepts valid required env vars", () => {
    const parsed = envSchema.parse({
      GITHUB_TOKEN: "ghp_test",
      DATABASE_URL: "postgres://user:pass@host/db",
    });
    expect(parsed.DATABASE_URL).toBe("postgres://user:pass@host/db");
  });

  it("throws when DATABASE_URL is missing", () => {
    expect(() =>
      envSchema.parse({
        GITHUB_TOKEN: "ghp_test",
      }),
    ).toThrow();
  });

  it("throws when only one Upstash variable is set", () => {
    expect(() =>
      envSchema.parse({
        GITHUB_TOKEN: "ghp_test",
        DATABASE_URL: "postgres://user:pass@host/db",
        UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
      }),
    ).toThrow();
  });
});
