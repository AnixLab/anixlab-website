import { describe, expect, it } from "vitest";
import { sanitizeReturnTo } from "@/lib/returnTo";

describe("sanitizeReturnTo", () => {
  it.each([
    ["/", "/"],
    ["/page/faqs", "/page/faqs"],
    ["/page/faqs?from=home#section", "/page/faqs?from=home#section"],
    ["/?next=%2Fpage%2Fterms", "/?next=%2Fpage%2Fterms"],
    [undefined, "/"],
    [null, "/"],
    ["", "/"],
  ])("accepts %s as %s", (input, expected) => {
    expect(sanitizeReturnTo(input)).toBe(expected);
  });

  it.each([
    "//evil.example/path",
    "/\\evil.example/path",
    "https://evil.example/path",
    "http://evil.example",
    "javascript:alert(1)",
    "data:text/html;base64,aaaa",
    "/%2F%2Fevil.example",
    "/%5Cevil.example",
    "page/faqs",
    "/page/faqs\nLocation: https://evil.example",
    "/page/\u0000faqs",
    "a".repeat(2049),
  ])("rejects %s", (input) => {
    expect(sanitizeReturnTo(input)).toBe("/");
  });

  it("supports a custom fallback", () => {
    expect(sanitizeReturnTo("//evil.example", "/page/faqs")).toBe("/page/faqs");
  });
});
