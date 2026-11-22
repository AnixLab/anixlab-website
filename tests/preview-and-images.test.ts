import { afterEach, describe, expect, it, vi } from "vitest";
import { fallbackPreview, getURLPreview } from "@/utils/getURLPreview";
import { isAllowedImageUrl } from "@/lib/image-url";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getURLPreview", () => {
  it("uses a static fallback when the upstream fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("upstream unavailable")),
    );

    const preview = await getURLPreview("https://toolkit.anixlab.in");

    expect(preview.status).toBe("fallback");
    expect(preview.data.url).toBe("https://toolkit.anixlab.in");
    expect(preview.data.title).toBe("toolkit.anixlab.in");
  });

  it("passes revalidate and a timeout signal to fetch", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          status: "success",
          statusCode: 200,
          data: { url: "https://pic.anixlab.in", title: "AniPic" },
        }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await getURLPreview("https://pic.anixlab.in");

    const options = fetchMock.mock.calls[0]?.[1] as {
      next?: { revalidate?: number };
      signal?: AbortSignal;
    };
    expect(options.next?.revalidate).toBeGreaterThan(0);
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });

  it("falls back when the payload is malformed", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve({ unexpected: true }) }),
    );

    const preview = await getURLPreview("https://toolkit.anixlab.in");
    expect(preview).toEqual(fallbackPreview("https://toolkit.anixlab.in"));
  });
});

describe("isAllowedImageUrl", () => {
  it.each([
    "https://lh3.googleusercontent.com/a.png",
    "https://avatars.githubusercontent.com/u/1",
    "https://i.imgur.com/example.png",
    "https://toolkit.anixlab.in/og.png",
    "https://pic.anixlab.in/og.png",
  ])("accepts %s", (url) => {
    expect(isAllowedImageUrl(url)).toBe(true);
  });

  it.each([
    "http://i.imgur.com/example.png",
    "https://evil.example/image.png",
    "https://i.imgur.com.evil.example/image.png",
    "//evil.example/image.png",
    "/assets/logo.png",
    "javascript:alert(1)",
  ])("rejects %s", (url) => {
    expect(isAllowedImageUrl(url)).toBe(false);
  });
});
