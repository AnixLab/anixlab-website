"use client";

import { useEffect, useState, useTransition } from "react";
import type { Session } from "./types";

let globalSessionCache: { data: Session | null; timestamp: number } | null = null;
const CACHE_TTL_MS = 30000; // 30 seconds local client cache

export function useSession() {
  const [data, setData] = useState<Session | null>(() => {
    if (globalSessionCache && Date.now() - globalSessionCache.timestamp < CACHE_TTL_MS) {
      return globalSessionCache.data;
    }
    return null;
  });
  const [isPendingTransition, startTransition] = useTransition();
  const [isFetching, setIsFetching] = useState<boolean>(!globalSessionCache);

  useEffect(() => {
    let isMounted = true;

    if (globalSessionCache && Date.now() - globalSessionCache.timestamp < CACHE_TTL_MS) {
      startTransition(() => {
        setData(globalSessionCache?.data ?? null);
        setIsFetching(false);
      });
      return;
    }

    fetch("/api/auth/session")
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as Session | null;
      })
      .then((session) => {
        if (!isMounted) return;
        globalSessionCache = { data: session, timestamp: Date.now() };
        startTransition(() => {
          setData(session);
          setIsFetching(false);
        });
      })
      .catch(() => {
        if (!isMounted) return;
        startTransition(() => {
          setData(null);
          setIsFetching(false);
        });
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return { data, isPending: isFetching || isPendingTransition };
}

export function signIn(returnTo?: string) {
  if (typeof window === "undefined") return;
  const target = returnTo ?? (window.location.pathname + window.location.search);
  window.location.assign(new URL(`/api/auth/login?returnTo=${encodeURIComponent(target)}`, window.location.origin).href);
}

export function signUp(returnTo?: string) {
  signIn(returnTo);
}

export function signOut(options?: { fetchOptions?: { onSuccess?: () => void } }) {
  if (typeof window === "undefined") return;
  globalSessionCache = null;

  fetch("/api/auth/logout", { method: "POST" })
    .then(async (res) => {
      if (!res.ok) return null;
      const body = (await res.json()) as { endSessionUrl?: string } | null;
      return body?.endSessionUrl ?? null;
    })
    .catch((err: unknown) => {
      console.error("Logout failed:", err);
      return null;
    })
    .then((endSessionUrl) => {
      options?.fetchOptions?.onSuccess?.();
      // Full-page navigation to the IdP so the central SSO session also ends.
      window.location.assign(endSessionUrl ?? new URL("/", window.location.origin).href);
    })
    .catch(() => {
      window.location.assign(new URL("/", window.location.origin).href);
    });
}
