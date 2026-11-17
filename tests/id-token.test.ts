import { beforeEach, describe, expect, it, vi } from "vitest";
import { ECOSYSTEM_URLS } from "@/lib/ecosystem";

const issuer = ECOSYSTEM_URLS.auth;
const clientId = process.env.OAUTH_CLIENT_ID ?? "anixlab-website";

function encodeBase64Url(value: string): string {
  return btoa(value).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function signToken(
  keyPair: CryptoKeyPair,
  claims: Record<string, unknown>,
  kid: string,
): Promise<string> {
  const header = encodeBase64Url(JSON.stringify({ alg: "RS256", typ: "JWT", kid }));
  const payload = encodeBase64Url(JSON.stringify(claims));
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    keyPair.privateKey,
    new TextEncoder().encode(`${header}.${payload}`),
  );
  return `${header}.${payload}.${btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")}`;
}

describe("verifyIdToken", () => {
  let keyPair: CryptoKeyPair;
  let publicJwk: JsonWebKey;

  beforeEach(async () => {
    vi.resetModules();
    keyPair = await crypto.subtle.generateKey(
      {
        name: "RSASSA-PKCS1-v1_5",
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: "SHA-256",
      },
      true,
      ["sign", "verify"],
    );
    publicJwk = {
      ...(await crypto.subtle.exportKey("jwk", keyPair.publicKey)),
      kid: "test-key",
      alg: "RS256",
      use: "sig",
    } as JsonWebKey;

    vi.stubGlobal(
      "fetch",
      vi.fn((input: string | URL | Request) => {
        const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
        if (url.includes("openid-configuration")) {
          return Promise.resolve(
            Response.json({ issuer, jwks_uri: `${issuer}/jwks` }),
          );
        }
        if (url.endsWith("/jwks")) {
          return Promise.resolve(Response.json({ keys: [publicJwk] }));
        }
        return Promise.reject(new Error(`Unexpected fetch: ${url}`));
      }),
    );
  });

  const validClaims = () => ({
    iss: issuer,
    aud: clientId,
    sub: "user-1",
    exp: Math.floor(Date.now() / 1000) + 600,
    iat: Math.floor(Date.now() / 1000),
    email: "person@example.invalid",
    name: "Example Person",
    email_verified: true,
    role: "user",
  });

  it("accepts a correctly signed token and maps its claims", async () => {
    const { verifyIdToken } = await import("@/lib/oidc");
    const token = await signToken(keyPair, validClaims(), "test-key");

    await expect(verifyIdToken(token)).resolves.toMatchObject({
      id: "user-1",
      email: "person@example.invalid",
      name: "Example Person",
      role: "user",
      emailVerified: true,
    });
  });

  it("rejects a tampered signature", async () => {
    const { verifyIdToken } = await import("@/lib/oidc");
    const token = await signToken(keyPair, validClaims(), "test-key");
    const tampered = `${token.slice(0, -2)}AA`;

    await expect(verifyIdToken(tampered)).rejects.toThrow(/signature|malformed/i);
  });

  it("rejects a token for a different audience", async () => {
    const { verifyIdToken } = await import("@/lib/oidc");
    const token = await signToken(keyPair, { ...validClaims(), aud: "another-client" }, "test-key");

    await expect(verifyIdToken(token)).rejects.toThrow(/audience/i);
  });

  it("rejects an expired token", async () => {
    const { verifyIdToken } = await import("@/lib/oidc");
    const token = await signToken(
      keyPair,
      { ...validClaims(), exp: Math.floor(Date.now() / 1000) - 120 },
      "test-key",
    );

    await expect(verifyIdToken(token)).rejects.toThrow(/expired/i);
  });
});
