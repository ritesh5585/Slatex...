import { describe, it, expect } from "vitest";
import { githubDevUrl } from "@/lib/shared/links";

describe("githubDevUrl", () => {
  it("builds the base url", () => {
    expect(githubDevUrl("vercel", "next.js")).toBe("https://github.dev/vercel/next.js");
  });
  it("adds a branch", () => {
    expect(githubDevUrl("a", "b", { ref: "main" })).toBe("https://github.dev/a/b/tree/main");
  });
  it("keeps slashes in branch names", () => {
    expect(githubDevUrl("a", "b", { ref: "feat/x" })).toBe("https://github.dev/a/b/tree/feat/x");
  });
  it("encodes special characters in file paths", () => {
    expect(githubDevUrl("a", "b", { ref: "main", path: "docs/my file.md" })).toBe(
      "https://github.dev/a/b/blob/main/docs/my%20file.md",
    );
  });
  it("ignores path when ref is missing", () => {
    expect(githubDevUrl("a", "b", { path: "x.ts" })).toBe("https://github.dev/a/b");
  });
});
