import { describe, expect, it } from "vitest";
import { getLanguageColor } from "@/lib/shared/language-colors";

describe("getLanguageColor", () => {
  it("known language ka hex color deta hai", () => {
    expect(getLanguageColor("TypeScript")).toMatch(/^#[0-9a-f]{3,8}$/i);
  });

  it("unknown language par fallback color deta hai", () => {
    expect(getLanguageColor("NotALanguage")).toMatch(/^#[0-9a-f]{3,8}$/i);
  });
});
