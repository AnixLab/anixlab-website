import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { sealSession, unsealSession } from "./crypto";
import type { Session } from "./types";

export const SESSION_COOKIE_NAME = "anixlab_session";
export { sealSession, unsealSession };

export async function getSession(req?: NextRequest): Promise<Session | null> {
  let token: string | undefined;

  if (req) {
    token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  } else {
    try {
      const cookieStore = await cookies();
      token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    } catch {
      // In cases where cookies() is called outside request lifecycle
      return null;
    }
  }

  if (!token) return null;
  return unsealSession(token);
}
