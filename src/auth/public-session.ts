import type { Session } from "./types";

/**
 * The only session fields safe to expose to the browser.
 * Never add a token (access, ID or refresh) to this shape.
 */
export interface PublicSession {
  user: Session["user"];
  expiresAt: number;
}

/** Builds the public session endpoint payload, stripping all credentials. */
export function toPublicSession(session: Session | null): PublicSession | null {
  if (!session) return null;

  return {
    user: session.user,
    expiresAt: session.expiresAt ?? 0,
  };
}
