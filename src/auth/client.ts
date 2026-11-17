"use client";

import { useSyncExternalStore } from "react";
import type { Session } from "./types";

interface SessionState {
  data: Session | null;
  isPending: boolean;
}

/** Fixed snapshot keeps SSR and the first client render identical. */
const INITIAL_STATE: SessionState = { data: null, isPending: true };

let currentState: SessionState = INITIAL_STATE;
let inFlight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function setState(next: SessionState): void {
  currentState = next;
  for (const listener of listeners) listener();
}

/**
 * One request per browser session. Every useSession() subscriber shares this
 * store instead of each firing its own /api/auth/session fetch.
 */
function loadSession(): Promise<void> {
  if (inFlight) return inFlight;

  inFlight = fetch("/api/auth/session", { cache: "no-store" })
    .then(async (res) => (res.ok ? ((await res.json()) as Session | null) : null))
    .then((session) => setState({ data: session, isPending: false }))
    .catch(() => setState({ data: null, isPending: false }))
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) void loadSession();

  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): SessionState {
  return currentState;
}

function getServerSnapshot(): SessionState {
  return INITIAL_STATE;
}

export function useSession() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return { data: state.data, isPending: state.isPending };
}

export function signIn(returnTo?: string) {
  if (typeof window === "undefined") return;
  const target = returnTo ?? (window.location.pathname + window.location.search);
  window.location.assign(
    new URL(`/api/auth/login?returnTo=${encodeURIComponent(target)}`, window.location.origin).href,
  );
}

export function signUp(returnTo?: string) {
  signIn(returnTo);
}

export function signOut(options?: { fetchOptions?: { onSuccess?: () => void } }) {
  if (typeof window === "undefined") return;
  setState({ data: null, isPending: false });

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
