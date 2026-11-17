import type { MetadataRoute } from "next";
import { getBaseUrl } from "@/lib/ecosystem";

/**
 * Static route manifest. Generated at build time — no `git log` subprocesses,
 * Babel parsing or filesystem walks at request time.
 */
const PUBLIC_ROUTES = [
  "/",
  "/page/about-us",
  "/page/contact-us",
  "/page/disclaimer",
  "/page/dmca",
  "/page/faqs",
  "/page/privacy-policy",
  "/page/terms",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getBaseUrl();
  const lastModified = new Date();

  return PUBLIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : 0.7,
  }));
}
