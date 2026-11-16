import { NextResponse, type NextRequest } from "next/server";
import { exchangeCodeForTokens, verifyIdToken } from "@/lib/oidc";
import { clearAuthCookies, clearPkceCookie, setSessionCookies } from "@/lib/auth-cookies";
import { sanitizeReturnTo } from "@/lib/returnTo";

/** Every failure path must consume the one-time PKCE cookie. */
function errorRedirect(request: NextRequest, reason: string) {
  const response = NextResponse.redirect(
    new URL(`/?auth_error=${encodeURIComponent(reason)}`, request.nextUrl.origin),
  );
  clearAuthCookies(response);
  return response;
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const error = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  if (error) {
    console.error(`[Auth Callback Error]: ${errorDescription ?? error}`);
    return errorRedirect(request, errorDescription ?? error);
  }

  const code = searchParams.get("code");
  const state = searchParams.get("state");

  const pkceCookie = request.cookies.get("anix_pkce")?.value;
  if (!pkceCookie || !code || !state) {
    console.error("[Auth Callback]: Missing PKCE cookie, code, or state");
    return errorRedirect(request, "Invalid authorization response");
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
    returnTo = sanitizeReturnTo(parsed.returnTo);
  } catch (err) {
    console.error("[Auth Callback]: Failed to parse PKCE cookie", err);
    return errorRedirect(request, "Corrupted session state");
  }

  if (!expectedState || !verifier || state !== expectedState) {
    console.error("[Auth Callback]: State mismatch");
    return errorRedirect(request, "Security state mismatch");
  }

  try {
    const tokens = await exchangeCodeForTokens(code, verifier);
    await verifyIdToken(tokens.id_token);

    const response = NextResponse.redirect(new URL(returnTo, request.nextUrl.origin));

    // HttpOnly access token cookie, domain-scoped in production for SSO.
    setSessionCookies(response, tokens.access_token);
    clearPkceCookie(response);

    return response;
  } catch (err) {
    console.error("[Auth Callback]: Token exchange/verification failed", err);
    return errorRedirect(request, "Authentication failed");
  }
}
