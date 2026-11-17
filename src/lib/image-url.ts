import { ALLOWED_IMAGE_HOSTS } from "@/lib/ecosystem";

const MAX_URL_LENGTH = 2048;

/**
 * Only allow https URLs on hosts declared in next.config.ts to reach the
 * Next image optimizer. Anything else is replaced with a local asset so a
 * third-party URL cannot turn a card into a 500.
 */
export function isAllowedImageUrl(value: string | URL): boolean {
  const raw = value.toString();
  if (!raw || raw.length > MAX_URL_LENGTH) return false;

  try {
    const url = new URL(raw, "https://anixlab.invalid");
    if (url.origin === "https://anixlab.invalid") return false;
    if (url.protocol !== "https:") return false;
    return ALLOWED_IMAGE_HOSTS.includes(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}
