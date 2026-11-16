import type { NextResponse } from "next/server";
import { SECURE_SESSION_COOKIE_NAME, SESSION_COOKIE_NAME } from "@/auth/server";
import { getCookieDomain } from "@/lib/ecosystem";

export const PKCE_COOKIE_NAME = "anix_pkce";
const LEGACY_COOKIE_NAME = "anixlab_session";
const SESSION_MAX_AGE = 30 * 24 * 60 * 60;

interface CookieOptions {
  httpOnly: true;
  secure: boolean;
  sameSite: "lax";
  path: "/";
  maxAge: number;
  domain?: string;
}

function sessionCookieOptions(maxAge: number): CookieOptions {
  const isProd = process.env.NODE_ENV === "production";
  const domain = getCookieDomain();

  return {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge,
    ...(domain ? { domain } : {}),
  };
}

/** Sets both the standard and `__Secure-` session cookies with matching domains. */
export function setSessionCookies(response: NextResponse, token: string): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions(SESSION_MAX_AGE));

  if (process.env.NODE_ENV === "production") {
    response.cookies.set(
      SECURE_SESSION_COOKIE_NAME,
      token,
      sessionCookieOptions(SESSION_MAX_AGE),
    );
  }
}

/** Consumes the one-time PKCE cookie. */
export function clearPkceCookie(response: NextResponse): void {
  response.cookies.set(PKCE_COOKIE_NAME, "", { path: "/", maxAge: 0 });
}

/**
 * Deletes both domain-scoped and host-only variants. Explicit domain deletion
 * is required for cookies set on `.anixlab.in`; the host-only delete cleans up
 * cookies issued by older deployments.
 */
export function clearAuthCookies(response: NextResponse): void {
  const names = [SESSION_COOKIE_NAME, SECURE_SESSION_COOKIE_NAME, LEGACY_COOKIE_NAME];
  const domain = getCookieDomain();

  for (const name of names) {
    response.cookies.set(name, "", {
      path: "/",
      maxAge: 0,
      ...(domain ? { domain } : {}),
    });
    if (domain) {
      response.cookies.set(name, "", { path: "/", maxAge: 0 });
    }
  }

  clearPkceCookie(response);
}
