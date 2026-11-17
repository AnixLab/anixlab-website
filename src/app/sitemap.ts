import { generateSitemap } from "@/lib/generateSitemap";
import path from "path";
import { getBaseUrl } from "@/lib/ecosystem";

export default function sitemap() {
  return generateSitemap({
    baseUrl: getBaseUrl(),
    appDir: path.join(process.cwd(), "src", "app"),
  });
}
