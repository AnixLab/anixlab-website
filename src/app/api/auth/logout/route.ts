import { NextResponse, type NextRequest } from "next/server";
import { clearAuthCookies } from "@/lib/auth-cookies";
import { getBaseUrl } from "@/lib/ecosystem";
import { getEndSessionUrl } from "@/lib/oidc";

/** POST clears local cookies and returns the IdP end-session URL to navigate to. */
export function POST(request: NextRequest) {
  const postLogoutRedirectUri = getBaseUrl(request.nextUrl.origin);
  const response = NextResponse.json({
    success: true,
    endSessionUrl: getEndSessionUrl(postLogoutRedirectUri),
  });
  clearAuthCookies(response);
  return response;
}

/** GET supports no-JS clients and redirects straight through the IdP. */
export function GET(request: NextRequest) {
  const postLogoutRedirectUri = getBaseUrl(request.nextUrl.origin);
  const response = NextResponse.redirect(getEndSessionUrl(postLogoutRedirectUri));
  clearAuthCookies(response);
  return response;
}
