// components/LoggedInWrapper.js
"use client";

import { useSession } from "@/auth/client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Reserves space while the shared session request is in flight. */
function SessionPlaceholder() {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-8 w-24 animate-pulse rounded-full bg-neutral-300/40 dark:bg-neutral-700/60"
    />
  );
}

export function IfLoggedIn({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();

  if (isPending) return <SessionPlaceholder />;
  if (!session) return null;

  return <>{children}</>;
}

export function IfLoggedOut({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();

  if (isPending) return <SessionPlaceholder />;
  if (session) return null;

  return <>{children}</>;
}

export function RedirectIfLoggedOut({
  children,
  url = "/",
}: React.PropsWithChildren<{ url?: string }>) {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !session) {
      void router.push(url);
    }
  }, [isPending, session, router, url]);

  if (isPending || !session) return null;

  return <>{children}</>;
}
