import { ECOSYSTEM_URLS } from "@/lib/ecosystem";
import { sanitizeReturnTo } from "@/lib/returnTo";

/** Builds a sanitized AnixLab Account auth URL that returns back to this site. */
export function buildAccountAuthUrl(
  path: "/sign-in" | "/sign-up",
  returnTo?: string,
  origin?: string,
): string {
  const safePath = sanitizeReturnTo(returnTo);
  const baseOrigin = origin ?? ECOSYSTEM_URLS.website;
  const redirectTo = new URL(safePath, baseOrigin).href;
  const target = new URL(path, ECOSYSTEM_URLS.account);
  target.searchParams.set("redirectTo", redirectTo);
  return target.href;
}
