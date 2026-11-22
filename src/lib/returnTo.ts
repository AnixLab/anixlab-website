/**
 * Strict validator for post-login redirect targets.
 *
 * Only same-site, root-relative paths are accepted. Protocol-relative URLs
 * (`//host`), backslash tricks (`/\`, `\`), absolute URLs and control
 * characters are rejected so an attacker cannot turn `returnTo` into an
 * open redirect.
 */
const MAX_LENGTH = 2048;
// eslint-disable-next-line no-control-regex -- reject header-splitting control characters explicitly
const CONTROL_OR_BACKSLASH = /[\u0000-\u001f\u007f\\]/;
const ABSOLUTE_URL = /^[a-z][a-z0-9+.-]*:/i;
const PROBE_ORIGIN = "https://anixlab.invalid";

function isUnsafe(value: string): boolean {
  return (
    CONTROL_OR_BACKSLASH.test(value) ||
    ABSOLUTE_URL.test(value) ||
    value.startsWith("//") ||
    value.startsWith("/\\")
  );
}

export function sanitizeReturnTo(value: string | null | undefined, fallback = "/"): string {
  if (typeof value !== "string") return fallback;

  const candidate = value.trim();
  if (!candidate || candidate.length > MAX_LENGTH) return fallback;
  if (isUnsafe(candidate) || !candidate.startsWith("/")) return fallback;

  // Decode once so percent-encoded separators cannot smuggle an off-site URL.
  let decoded: string;
  try {
    decoded = decodeURIComponent(candidate);
  } catch {
    return fallback;
  }
  if (isUnsafe(decoded)) return fallback;

  let parsed: URL;
  try {
    parsed = new URL(candidate, PROBE_ORIGIN);
  } catch {
    return fallback;
  }
  if (parsed.origin !== PROBE_ORIGIN) return fallback;
  if (!parsed.pathname.startsWith("/") || parsed.pathname.startsWith("//")) return fallback;

  return `${parsed.pathname}${parsed.search}${parsed.hash}` || fallback;
}
