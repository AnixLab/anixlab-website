import z from "zod";

const REVALIDATE_SECONDS = 60 * 60; // 1 hour
const REQUEST_TIMEOUT_MS = 4_000;

const previewSchema = z.object({
  status: z.string(),
  data: z.object({
    title: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    url: z.url(),
    publisher: z.string().nullable().optional(),
    lang: z.string().nullable().optional(),
    author: z.string().nullable().optional(),
    image: z
      .object({
        url: z.url(),
        height: z.number(),
        width: z.number(),
      })
      .nullable()
      .optional(),
    date: z.string().nullable().optional(),
    logo: z
      .object({
        url: z.url(),
        height: z.number(),
        width: z.number(),
      })
      .nullable()
      .optional(),
  }),
  statusCode: z.number(),
});

export type URLPreview = z.infer<typeof previewSchema>;

/** Static card data used when Microlink is slow, rate-limited or malformed. */
export function fallbackPreview(url: string): URLPreview {
  let host = "Anix Lab";
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    // Keep the generic label for an unusable URL.
  }

  return {
    status: "fallback",
    statusCode: 200,
    data: {
      title: host,
      description: `Explore ${host} — part of the Anix Lab ecosystem.`,
      url,
      image: null,
      logo: null,
    },
  };
}

export async function getURLPreview(url: string): Promise<URLPreview> {
  try {
    const res = await fetch(`https://api.microlink.io/?url=${encodeURIComponent(url)}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      next: { revalidate: REVALIDATE_SECONDS },
    });

    if (!res.ok) {
      console.warn(`[URL preview] upstream returned ${res.status}`);
      return fallbackPreview(url);
    }

    const parsed = previewSchema.safeParse(await res.json());
    if (!parsed.success) {
      console.warn("[URL preview] unexpected payload shape");
      return fallbackPreview(url);
    }

    return { ...parsed.data, data: { ...parsed.data.data, url } };
  } catch (error) {
    console.warn("[URL preview] fetch failed", error instanceof Error ? error.message : "unknown");
    return fallbackPreview(url);
  }
}
