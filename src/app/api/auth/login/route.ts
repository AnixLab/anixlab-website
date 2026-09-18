import { NextResponse, type NextRequest } from "next/server";
import { createAuthorizationUrl } from "@/lib/oidc";

export async function GET(request: NextRequest) {
  const returnTo = request.nextUrl.searchParams.get("returnTo") ?? "/";
  const { url, state, verifier } = await createAuthorizationUrl(returnTo);

  const response = NextResponse.redirect(url);
  const isProd = process.env.NODE_ENV === "production";

  // Store PKCE state and verifier in a short-lived secure cookie (10 minutes)
  const pkcePayload = JSON.stringify({ state, verifier, returnTo });
  response.cookies.set("anix_pkce", pkcePayload, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  return response;
}
