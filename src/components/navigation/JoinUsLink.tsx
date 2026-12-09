"use client";

import { usePathname } from "next/navigation";
import { twMerge } from "tailwind-merge";
import { baseClass } from "@/components/ui/Button";
import { ECOSYSTEM_URLS } from "@/lib/ecosystem";
import { sanitizeReturnTo } from "@/lib/returnTo";

/**
 * Plain anchor (not next/link) so the browser performs a full navigation to
 * AnixLab Account sign-in with a sanitized return URL.
 */
export default function JoinUsLink() {
  const pathname = usePathname();
  const safePath = sanitizeReturnTo(pathname);
  const redirectTo = new URL(safePath, ECOSYSTEM_URLS.website).href;
  const href = `${ECOSYSTEM_URLS.account}/sign-in?redirectTo=${encodeURIComponent(redirectTo)}`;

  return (
    <a href={href} className={twMerge(baseClass, "rounded-full")}>
      Join Us
    </a>
  );
}
