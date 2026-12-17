"use client";

import { usePathname } from "next/navigation";
import { twMerge } from "tailwind-merge";
import { baseClass } from "@/components/ui/Button";
import { buildAccountAuthUrl } from "@/auth/redirect";

/**
 * Plain anchor (not next/link) so the browser performs a full navigation to
 * AnixLab Account sign-in with a sanitized return URL.
 */
export default function JoinUsLink() {
  const pathname = usePathname();
  const href = buildAccountAuthUrl("/sign-in", pathname);

  return (
    <a href={href} className={twMerge(baseClass, "rounded-full")}>
      Join Us
    </a>
  );
}
