import { NextResponse, type NextRequest } from "next/server";
import { exchangeCodeForTokens, verifyIdToken } from "@/lib/oidc";
import { SESSION_COOKIE_NAME, SECURE_SESSION_COOKIE_NAME } from "@/auth/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const error = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  if (error) {
    const message = errorDescription ?? error;
    console.error(`[Auth Callback Error]: ${message}`);
    return NextResponse.redirect(
      new URL(`/?auth_error=${encodeURIComponent(message)}`, request.nextUrl.origin),
    );
  }

  const code = searchParams.get("code");
  const state = searchParams.get("state");

  const pkceCookie = request.cookies.get("anix_pkce")?.value;
  if (!pkceCookie || !code || !state) {
    console.error("[Auth Callback]: Missing PKCE cookie, code, or state");
    return NextResponse.redirect(
      new URL("/?auth_error=Invalid+authorization+response", request.nextUrl.origin),
    );
  }

  let expectedState = "";
  let verifier = "";
  let returnTo = "/";

  try {
    const parsed = JSON.parse(pkceCookie) as {
      state: string;
      verifier: string;
      returnTo?: string;
    };
    expectedState = parsed.state;
    verifier = parsed.verifier;
    if (parsed.returnTo?.startsWith("/")) {
      returnTo = parsed.returnTo;
    }
  } catch (err) {
    console.error("[Auth Callback]: Failed to parse PKCE cookie", err);
    return NextResponse.redirect(
      new URL("/?auth_error=Corrupted+session+state", request.nextUrl.origin),
    );
  }

  if (state !== expectedState) {
    console.error("[Auth Callback]: State mismatch", { state, expectedState });
    return NextResponse.redirect(
      new URL("/?auth_error=Security+state+mismatch", request.nextUrl.origin),
    );
  }

  try {
    const tokens = await exchangeCodeForTokens(code, verifier);
    await verifyIdToken(tokens.id_token);

    const isProd = process.env.NODE_ENV === "production";
    const response = NextResponse.redirect(new URL(returnTo, request.nextUrl.origin));

    // Set 30-day session cookie with Better Auth token
    response.cookies.set(SESSION_COOKIE_NAME, tokens.access_token, {
      httpOnly: true,
      secure: isProd,
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });
    if (isProd) {
      response.cookies.set(SECURE_SESSION_COOKIE_NAME, tokens.access_token, {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/",
        maxAge: 30 * 24 * 60 * 60,
      });
    }

    // Clear one-time PKCE cookie
    response.cookies.delete("anix_pkce");

    return response;
  } catch (err) {
    console.error("[Auth Callback]: Token exchange/verification failed", err);
    return NextResponse.redirect(
      new URL("/?auth_error=Authentication+failed", request.nextUrl.origin),
    );
  }
}
