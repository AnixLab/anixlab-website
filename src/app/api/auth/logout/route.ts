import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, SECURE_SESSION_COOKIE_NAME } from "@/auth/server";

const ANIXAUTH_URL = (
  process.env.ANIXAUTH_URL ??
  process.env.NEXT_PUBLIC_ANIXAUTH_URL ??
  "https://auth.anixlab.in"
).replace(/\/$/, "");

export function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete(SESSION_COOKIE_NAME);
  response.cookies.delete(SECURE_SESSION_COOKIE_NAME);
  response.cookies.delete("anixlab_session");
  return response;
}

export function GET(request: NextRequest) {
  const baseUrl = (process.env.BASE_URL ?? request.nextUrl.origin).replace(/\/$/, "");
  const logoutUrl = new URL(`${ANIXAUTH_URL}/api/v1/auth/oauth2/end-session`);
  logoutUrl.searchParams.set("post_logout_redirect_uri", baseUrl);

  const response = NextResponse.redirect(logoutUrl);
  response.cookies.delete(SESSION_COOKIE_NAME);
  response.cookies.delete(SECURE_SESSION_COOKIE_NAME);
  response.cookies.delete("anixlab_session");
  return response;
}
