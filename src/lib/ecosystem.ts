/**
 * Single source of truth for ecosystem hosts, the canonical site URL and the
 * SSO cookie domain. Docs, redirects, metadata and navigation must agree.
 */
export const SSO_COOKIE_DOMAIN = ".anixlab.in";

const DEFAULT_APP_URLS = {
  website: "https://www.anixlab.in",
  auth: "https://auth.anixlab.in",
  account: "https://account.anixlab.in",
  admin: "https://admin.anixlab.in",
  toolkit: "https://toolkit.anixlab.in",
  pic: "https://pic.anixlab.in",
  amp: "https://amp.anixlab.in",
} as const;

export type EcosystemApp = keyof typeof DEFAULT_APP_URLS;

const APP_ENV_KEYS: Record<EcosystemApp, string> = {
  website: "NEXT_PUBLIC_WEBSITE_URL",
  auth: "NEXT_PUBLIC_ANIXAUTH_URL",
  account: "NEXT_PUBLIC_ACCOUNT_URL",
  admin: "NEXT_PUBLIC_ADMIN_URL",
  toolkit: "NEXT_PUBLIC_TOOLKIT_URL",
  pic: "NEXT_PUBLIC_PIC_URL",
  amp: "NEXT_PUBLIC_AMP_URL",
};

function normalized(value: string): string {
  return value.replace(/\/+$/, "");
}

function appUrl(app: EcosystemApp): string {
  const override =
    process.env[APP_ENV_KEYS[app]] ?? (app === "auth" ? process.env.ANIXAUTH_URL : undefined);
  return normalized(override?.trim() ? override : DEFAULT_APP_URLS[app]);
}

export const ECOSYSTEM_URLS: Record<EcosystemApp, string> = {
  website: appUrl("website"),
  auth: appUrl("auth"),
  account: appUrl("account"),
  admin: appUrl("admin"),
  toolkit: appUrl("toolkit"),
  pic: appUrl("pic"),
  amp: appUrl("amp"),
};

/** Canonical absolute site URL. `requestOrigin` wins over env in dev/preview. */
export function getBaseUrl(requestOrigin?: string): string {
  const configured = process.env.BASE_URL;

  return normalized(
    requestOrigin ?? (configured?.trim() ? configured : getBaseUrlFromEnvironment()),
  );
}

function getBaseUrlFromEnvironment(): string {
  return process.env.NODE_ENV === "production"
    ? ECOSYSTEM_URLS.website
    : "http://localhost:3020";
}

/** Production uses root-domain cookies so SSO works across subdomains. */
export function getCookieDomain(): string | undefined {
  return process.env.NODE_ENV === "production" ? SSO_COOKIE_DOMAIN : undefined;
}

/** Hosts permitted by the Next image optimizer (see next.config.ts). */
export const ALLOWED_IMAGE_HOSTS: readonly string[] = [
  "lh3.googleusercontent.com",
  "avatars.githubusercontent.com",
  "i.imgur.com",
  new URL(ECOSYSTEM_URLS.toolkit).hostname,
  new URL(ECOSYSTEM_URLS.pic).hostname,
];
