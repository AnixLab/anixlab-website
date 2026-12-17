export const SSO_COOKIE_DOMAIN = ".anixlab.in";

const clean = (url: string | undefined, fallback: string) => {
  const trimmed = url?.trim();
  return (trimmed && trimmed.length > 0 ? trimmed : fallback).replace(/\/+$/, "");
};

export const ECOSYSTEM_URLS = {
  website: clean(process.env.NEXT_PUBLIC_WEBSITE_URL, "https://www.anixlab.in"),
  auth: clean(
    process.env.NEXT_PUBLIC_ANIXAUTH_URL ?? process.env.ANIXAUTH_URL,
    "https://auth.anixlab.in",
  ),
  account: clean(process.env.NEXT_PUBLIC_ACCOUNT_URL, "https://account.anixlab.in"),
  admin: clean(process.env.NEXT_PUBLIC_ADMIN_URL, "https://admin.anixlab.in"),
  toolkit: clean(process.env.NEXT_PUBLIC_TOOLKIT_URL, "https://toolkit.anixlab.in"),
  pic: clean(process.env.NEXT_PUBLIC_PIC_URL, "https://pic.anixlab.in"),
  amp: clean(process.env.NEXT_PUBLIC_AMP_URL, "https://amp.anixlab.in"),
} as const;

export function getBaseUrl(requestOrigin?: string): string {
  if (requestOrigin) return requestOrigin.replace(/\/+$/, "");
  if (process.env.BASE_URL?.trim()) return process.env.BASE_URL.trim().replace(/\/+$/, "");
  return process.env.NODE_ENV === "production" ? ECOSYSTEM_URLS.website : "http://localhost:3020";
}

export function getCookieDomain(): string | undefined {
  return process.env.NODE_ENV === "production" ? SSO_COOKIE_DOMAIN : undefined;
}

export const ALLOWED_IMAGE_HOSTS: readonly string[] = [
  "lh3.googleusercontent.com",
  "avatars.githubusercontent.com",
  "i.imgur.com",
  new URL(ECOSYSTEM_URLS.toolkit).hostname,
  new URL(ECOSYSTEM_URLS.pic).hostname,
];
