import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { getSession as getSdkSession } from "@anixlab/auth/server";
import { ECOSYSTEM_URLS } from "@/lib/ecosystem";
import type { Session, User } from "./types";

export const SESSION_COOKIE_NAME = "anix.session_token";
export const SECURE_SESSION_COOKIE_NAME = "__Secure-anix.session_token";

async function resolveSession(req?: NextRequest): Promise<Session | null> {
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
      return null;
    }
  }

  if (!token && !cookieHeader) return null;

  try {
    const sdkSession = await getSdkSession({
      authUrl: ECOSYSTEM_URLS.auth,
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

    return { user, expiresAt };
  } catch {
    return null;
  }
}

export const getSession = cache(resolveSession);
