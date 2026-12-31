import { describe, it, expect } from "vitest";
import { envSchema } from "@/lib/shared/env";

const baseEnv = {
  GITHUB_TOKEN: "ghp_test",
  DATABASE_URL: "postgres://user:pass@host/db",
  BETTER_AUTH_SECRET: "a_very_long_secret_key_with_32_plus_chars",
  BETTER_AUTH_URL: "http://localhost:3000",
  GITHUB_CLIENT_ID: "client_id",
  GITHUB_CLIENT_SECRET: "client_secret",
};

describe("envSchema", () => {
  it("accepts valid required env vars", () => {
    const parsed = envSchema.parse(baseEnv);
    expect(parsed.DATABASE_URL).toBe("postgres://user:pass@host/db");
    expect(parsed.BETTER_AUTH_URL).toBe("http://localhost:3000");
  });

  it("throws when DATABASE_URL is missing", () => {
    const { DATABASE_URL: _, ...withoutDb } = baseEnv;
    void _;
    expect(() => envSchema.parse(withoutDb)).toThrow();
  });

  it("throws when BETTER_AUTH_SECRET is shorter than 32 chars", () => {
    expect(() =>
      envSchema.parse({
        ...baseEnv,
        BETTER_AUTH_SECRET: "too-short",
      }),
    ).toThrow();
  });

  it("throws when only one Upstash variable is set", () => {
    expect(() =>
      envSchema.parse({
        ...baseEnv,
        UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
      }),
    ).toThrow();
  });
});
