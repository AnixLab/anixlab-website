"use client";

import { useSyncExternalStore } from "react";
import { createAnixAuthClient, createMemoryStorage } from "@anixlab/auth/client";
import { ECOSYSTEM_URLS } from "@/lib/ecosystem";
import { sanitizeReturnTo } from "@/lib/returnTo";
import type { Session, User } from "./types";

interface SessionState {
  data: Session | null;
  isPending: boolean;
}

const INITIAL_STATE: SessionState = { data: null, isPending: true };

let currentState: SessionState = INITIAL_STATE;
let inFlight: Promise<void> | null = null;
const listeners = new Set<() => void>();
let clientInstance: ReturnType<typeof createAnixAuthClient> | null = null;

function getClient() {
  clientInstance ??= createAnixAuthClient({
    baseURL: ECOSYSTEM_URLS.auth,
    storage: createMemoryStorage(),
  });
  return clientInstance;
}

function setState(next: SessionState): void {
  currentState = next;
  for (const listener of listeners) listener();
}

function toSession(raw: { user?: unknown; session?: unknown } | null | undefined): Session | null {
  if (!raw?.user || !raw?.session) return null;
  const u = raw.user as Record<string, unknown>;
  const s = raw.session as Record<string, unknown>;
  if (typeof u.id !== "string" || typeof u.email !== "string") return null;

  const rawExpires = s.expiresAt;
  const expiresAt =
    typeof rawExpires === "number"
      ? rawExpires
      : rawExpires instanceof Date || typeof rawExpires === "string"
        ? Math.floor(new Date(rawExpires).getTime() / 1000)
        : 0;

  const user: User = {
    id: u.id,
    email: u.email,
    name: typeof u.name === "string" && u.name ? u.name : u.email,
    role: typeof u.role === "string" ? u.role : "user",
    image: typeof u.image === "string" ? u.image : undefined,
    emailVerified: typeof u.emailVerified === "boolean" ? u.emailVerified : undefined,
  };

  return { user, expiresAt };
}

function loadSession(): Promise<void> {
  if (inFlight) return inFlight;

  inFlight = getClient()
    .getSession({ fetchOptions: { credentials: "include" } })
    .then((res) => {
      const session = toSession(res?.data);
      setState({ data: session, isPending: false });
    })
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

function buildAccountAuthUrl(path: "/sign-in" | "/sign-up", returnTo?: string): string {
  const safePath = sanitizeReturnTo(
    returnTo ?? (window.location.pathname + window.location.search),
  );
  const redirectTo = new URL(safePath, window.location.origin).href;
  const target = new URL(path, ECOSYSTEM_URLS.account);
  target.searchParams.set("redirectTo", redirectTo);
  return target.href;
}

export function signIn(returnTo?: string) {
  if (typeof window === "undefined") return;
  window.location.assign(buildAccountAuthUrl("/sign-in", returnTo));
}

export function signUp(returnTo?: string) {
  if (typeof window === "undefined") return;
  window.location.assign(buildAccountAuthUrl("/sign-up", returnTo));
}

export function signOut(options?: { fetchOptions?: { onSuccess?: () => void } }) {
  if (typeof window === "undefined") return;
  setState({ data: null, isPending: false });

  getClient()
    .signOut({ fetchOptions: { credentials: "include" } })
    .catch((err: unknown) => {
      console.error("Logout failed:", err);
    })
    .finally(() => {
      options?.fetchOptions?.onSuccess?.();
    });
}
