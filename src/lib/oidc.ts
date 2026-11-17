import type { User } from "@/auth/types";
import { ECOSYSTEM_URLS, getBaseUrl } from "@/lib/ecosystem";

const ANIXAUTH_URL = ECOSYSTEM_URLS.auth;
const OAUTH_CLIENT_ID = process.env.OAUTH_CLIENT_ID ?? "anixlab-website";
const CACHE_TTL_MS = 60 * 60 * 1000;
const FETCH_TIMEOUT_MS = 4_000;
const ALLOWED_CLOCK_SKEW_SECONDS = 60;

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

function base64UrlDecode(value: string): Uint8Array<ArrayBuffer> {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function decodeJson<T>(value: string): T {
  return JSON.parse(new TextDecoder().decode(base64UrlDecode(value))) as T;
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

  return { url: authUrl.toString(), state, verifier };
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  id_token: string;
  scope?: string;
}

export async function exchangeCodeForTokens(code: string, verifier: string): Promise<TokenResponse> {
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
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if (!response.ok) {
    const status = response.status;
    throw new Error(`[OIDC Token Exchange Failed (${status})]: upstream rejected the code`);
  }

  return (await response.json()) as TokenResponse;
}

interface DiscoveryDocument {
  issuer: string;
  jwks_uri: string;
}

interface Jwk {
  kid?: string;
  alg?: string;
  use?: string;
  kty: string;
  n?: string;
  e?: string;
}

let discoveryCache: { value: DiscoveryDocument; expiresAt: number } | null = null;
let jwksCache: { value: Jwk[]; expiresAt: number } | null = null;

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    next: { revalidate: CACHE_TTL_MS / 1000 },
  });
  if (!response.ok) throw new Error(`OIDC metadata request failed (${response.status})`);
  return (await response.json()) as T;
}

async function getDiscovery(): Promise<DiscoveryDocument> {
  if (discoveryCache && discoveryCache.expiresAt > Date.now()) return discoveryCache.value;

  const value = await fetchJson<DiscoveryDocument>(
    `${ANIXAUTH_URL}/.well-known/openid-configuration`,
  );
  if (!value?.issuer || !value.jwks_uri) throw new Error("Invalid OIDC discovery document");

  const issuer = value.issuer.replace(/\/$/, "");
  const expectedIssuer = ANIXAUTH_URL.replace(/\/$/, "");
  if (issuer !== expectedIssuer) throw new Error("OIDC issuer mismatch");

  const jwksUrl = new URL(value.jwks_uri, `${ANIXAUTH_URL}/`);
  if (jwksUrl.origin !== new URL(ANIXAUTH_URL).origin) throw new Error("OIDC JWKS origin mismatch");

  const cached = { value: { ...value, issuer, jwks_uri: jwksUrl.toString() }, expiresAt: Date.now() + CACHE_TTL_MS };
  discoveryCache = cached;
  return cached.value;
}

async function getSigningKey(kid: string): Promise<CryptoKey> {
  const discovery = await getDiscovery();

  if (!jwksCache || jwksCache.expiresAt <= Date.now()) {
    const jwks = await fetchJson<{ keys: Jwk[] }>(discovery.jwks_uri);
    jwksCache = { value: jwks.keys ?? [], expiresAt: Date.now() + CACHE_TTL_MS };
  }

  const jwk = jwksCache.value.find(
    (key) => key.kid === kid && key.alg === "RS256" && key.kty === "RSA",
  );
  if (!jwk) throw new Error("No matching OIDC signing key");

  return crypto.subtle.importKey(
    "jwk",
    jwk as JsonWebKey,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );
}

interface IdTokenClaims {
  iss?: unknown;
  aud?: unknown;
  sub?: unknown;
  exp?: unknown;
  nbf?: unknown;
  iat?: unknown;
  email?: unknown;
  name?: unknown;
  picture?: unknown;
  email_verified?: unknown;
  role?: unknown;
  roles?: unknown;
}

function hasAudience(aud: unknown, clientId: string): boolean {
  return typeof aud === "string"
    ? aud === clientId
    : Array.isArray(aud) && aud.includes(clientId);
}

/**
 * Verifies an OIDC ID token against the IdP's JWKS. The previous implementation
 * passed the ID token to the session SDK as if it were a bearer session token.
 */
export async function verifyIdToken(idToken: string): Promise<User> {
  const parts = idToken.split(".");
  if (parts.length !== 3) throw new Error("Malformed ID token");

  const [headerPart, payloadPart, signaturePart] = parts as [string, string, string];
  const header = decodeJson<{ alg?: string; kid?: string }>(headerPart);
  if (header.alg !== "RS256" || !header.kid) throw new Error("Unsupported ID token algorithm");

  const key = await getSigningKey(header.kid);
  const signedData = new TextEncoder().encode(`${headerPart}.${payloadPart}`);
  const signature = base64UrlDecode(signaturePart);
  const isValid = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, signature, signedData);
  if (!isValid) throw new Error("Invalid ID token signature");

  const claims = decodeJson<IdTokenClaims>(payloadPart);
  const discovery = await getDiscovery();
  const now = Math.floor(Date.now() / 1000);

  if (claims.iss !== discovery.issuer) throw new Error("Invalid ID token issuer");
  if (!hasAudience(claims.aud, OAUTH_CLIENT_ID)) throw new Error("Invalid ID token audience");
  if (typeof claims.exp !== "number" || claims.exp + ALLOWED_CLOCK_SKEW_SECONDS <= now) {
    throw new Error("Expired ID token");
  }
  if (
    (typeof claims.nbf === "number" && claims.nbf > now + ALLOWED_CLOCK_SKEW_SECONDS) ||
    (typeof claims.iat === "number" && claims.iat > now + ALLOWED_CLOCK_SKEW_SECONDS)
  ) {
    throw new Error("ID token not yet valid");
  }
  if (typeof claims.sub !== "string" || !claims.sub) throw new Error("Invalid ID token subject");

  const email = typeof claims.email === "string" ? claims.email : "";
  const roles = Array.isArray(claims.roles) ? claims.roles.filter((r): r is string => typeof r === "string") : [];

  return {
    id: claims.sub,
    email,
    name: typeof claims.name === "string" ? claims.name : email || claims.sub,
    ...(typeof claims.picture === "string" ? { image: claims.picture } : {}),
    role: typeof claims.role === "string" ? claims.role : roles[0] ?? "user",
    emailVerified: claims.email_verified === true,
  };
}
