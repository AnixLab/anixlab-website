import { getSdkSession } from "@/auth/server";
import type { User } from "@/auth/types";
import { ECOSYSTEM_URLS, getBaseUrl } from "@/lib/ecosystem";

const ANIXAUTH_URL = ECOSYSTEM_URLS.auth;
const OAUTH_CLIENT_ID = process.env.OAUTH_CLIENT_ID ?? "anixlab-website";

export function getRedirectUri(): string {
  if (process.env.OAUTH_REDIRECT_URI) {
    return process.env.OAUTH_REDIRECT_URI;
  }
  return `${getBaseUrl()}/api/auth/callback`;
}

/** IdP end-session endpoint: ending only local cookies leaves SSO alive. */
export function getEndSessionUrl(postLogoutRedirectUri: string): string {
  const url = new URL(`${ANIXAUTH_URL}/api/v1/auth/oauth2/end-session`);
  url.searchParams.set("client_id", OAUTH_CLIENT_ID);
  url.searchParams.set("post_logout_redirect_uri", postLogoutRedirectUri);
  return url.toString();
}

function base64UrlEncode(bytes: Uint8Array): string {
  let str = "";
  for (const byte of bytes) {
    str += String.fromCharCode(byte);
  }
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function generateRandomString(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return base64UrlEncode(bytes);
}

export async function generatePkce(): Promise<{ verifier: string; challenge: string }> {
  const verifier = generateRandomString(48);
  const encoder = new TextEncoder();
  const hash = await crypto.subtle.digest("SHA-256", encoder.encode(verifier));
  const challenge = base64UrlEncode(new Uint8Array(hash));
  return { verifier, challenge };
}

export async function createAuthorizationUrl(_returnTo = "/"): Promise<{
  url: string;
  state: string;
  verifier: string;
}> {
  const state = generateRandomString(24);
  const { verifier, challenge } = await generatePkce();
  const redirectUri = getRedirectUri();

  const authUrl = new URL(`${ANIXAUTH_URL}/api/v1/auth/oauth2/authorize`);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("client_id", OAUTH_CLIENT_ID);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("scope", "openid profile email offline_access");
  authUrl.searchParams.set("code_challenge", challenge);
  authUrl.searchParams.set("code_challenge_method", "S256");
  authUrl.searchParams.set("state", state);

  return {
    url: authUrl.toString(),
    state,
    verifier,
  };
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  id_token: string;
  scope?: string;
}

export async function exchangeCodeForTokens(
  code: string,
  verifier: string,
): Promise<TokenResponse> {
  const redirectUri = getRedirectUri();
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: redirectUri,
    client_id: OAUTH_CLIENT_ID,
    code_verifier: verifier,
  });

  const response = await fetch(`${ANIXAUTH_URL}/api/v1/auth/oauth2/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: body.toString(),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`[OIDC Token Exchange Failed (${response.status})]: ${errorText}`);
  }

  return (await response.json()) as TokenResponse;
}

export async function verifyIdToken(idToken: string): Promise<User> {
  const session = await getSdkSession({
    authUrl: ANIXAUTH_URL,
    token: idToken,
  });

  if (!session?.user) {
    throw new Error("Invalid or expired ID token");
  }

  return {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name ?? session.user.email,
    image: session.user.image,
    role: session.user.role ?? "user",
    emailVerified: session.user.emailVerified,
  };
}
