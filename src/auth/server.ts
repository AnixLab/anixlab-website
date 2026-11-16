import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import {
  getSession as getSdkSession,
  extractBearerToken,
  extractAuthCredentials,
  protectRoute,
  hasRequiredRole,
} from "@anixlab/auth/server";
import type { Session, User } from "./types";

export const SESSION_COOKIE_NAME = "anix.session_token";
export const SECURE_SESSION_COOKIE_NAME = "__Secure-anix.session_token";

export {
  getSdkSession,
  extractBearerToken,
  extractAuthCredentials,
  protectRoute,
  hasRequiredRole,
};

export async function getSession(req?: NextRequest): Promise<Session | null> {
  const authUrl =
    process.env.NEXT_PUBLIC_ANIXAUTH_URL ??
    process.env.ANIXAUTH_URL ??
    "https://auth.anixlab.in";

  let token: string | undefined;
  let cookieHeader: string | undefined;

  if (req) {
    token =
      req.cookies.get(SECURE_SESSION_COOKIE_NAME)?.value ??
      req.cookies.get(SESSION_COOKIE_NAME)?.value;
    cookieHeader = req.headers.get("cookie") ?? undefined;
  } else {
    try {
      const cookieStore = await cookies();
      token =
        cookieStore.get(SECURE_SESSION_COOKIE_NAME)?.value ??
        cookieStore.get(SESSION_COOKIE_NAME)?.value;
      cookieHeader = cookieStore
        .getAll()
        .map((c) => `${c.name}=${c.value}`)
        .join("; ");
    } catch {
      // In cases where cookies() is called outside request lifecycle
      return null;
    }
  }

  if (!token && !cookieHeader) return null;

  try {
    const sdkSession = await getSdkSession({
      authUrl,
      token,
      cookieHeader,
      request: req,
    });

    if (!sdkSession?.user || !sdkSession?.session) {
      return null;
    }

    const expiresAt =
      typeof sdkSession.session.expiresAt === "number"
        ? sdkSession.session.expiresAt
        : Math.floor(new Date(sdkSession.session.expiresAt).getTime() / 1000);

    const user: User = {
      id: sdkSession.user.id,
      email: sdkSession.user.email,
      name: sdkSession.user.name ?? sdkSession.user.email,
      role: sdkSession.user.role ?? "user",
      image: sdkSession.user.image,
      emailVerified: sdkSession.user.emailVerified,
    };

    // Tokens stay server-side. Callers of this helper must never serialize
    // the SDK session object to the browser.
    return {
      user,
      expiresAt,
    };
  } catch {
    return null;
  }
}
