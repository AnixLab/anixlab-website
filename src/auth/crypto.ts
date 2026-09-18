import { EncryptJWT, jwtDecrypt } from "jose";
import type { Session } from "./types";

let cachedKey: Uint8Array | null = null;

async function getEncryptionKey(): Promise<Uint8Array> {
  if (!cachedKey) {
    const secret =
      process.env.SESSION_SECRET ??
      "anixlab_website_secure_session_encryption_secret_min32chars_key_2026";
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
    cachedKey = new Uint8Array(hash);
  }
  return cachedKey;
}

export async function sealSession(
  session: Session,
  maxAgeSeconds = 30 * 24 * 60 * 60,
): Promise<string> {
  const key = await getEncryptionKey();
  return new EncryptJWT({ session })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + maxAgeSeconds)
    .encrypt(key);
}

export async function unsealSession(token: string): Promise<Session | null> {
  try {
    const key = await getEncryptionKey();
    const { payload } = await jwtDecrypt(token, key);
    return (payload.session as Session) || null;
  } catch {
    return null;
  }
}
