"use client";

import { usePathname } from "next/navigation";
import { twMerge } from "tailwind-merge";
import { baseClass } from "@/components/ui/Button";

/**
 * Plain anchor (not next/link) so the browser performs a full navigation to
 * the auth API and the sanitized returnTo survives the round trip.
 */
export default function JoinUsLink() {
  const pathname = usePathname();
  const returnTo = pathname && pathname !== "/" ? pathname : "/";

  return (
    <a
      href={`/api/auth/login?returnTo=${encodeURIComponent(returnTo)}`}
      className={twMerge(baseClass, "rounded-full text-white")}
    >
      Join Us
    </a>
  );
}
