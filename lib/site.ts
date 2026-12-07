// Site identity and addresses (spec 0001, "Site identity" and AC-11).
// Server and client code read the address from here, never from process.env.SITE_URL directly.
import { absoluteUrl, basePathFromSiteUrl, prefixBase, resolveSiteUrl } from "./site-url.ts";

export const SITE_NAME = "JQ Sports";
export const SITE_TAGLINE = "NBA and NFL highlights with the take behind the play";
export const SITE_DESCRIPTION =
  "JQ Sports breaks down NBA and NFL highlights with stats and a take on every play. Watch on YouTube, then follow along on Facebook and X.";

/**
 * The resolved blog address. next.config.ts passes it to every bundle as
 * NEXT_PUBLIC_SITE_URL; the fallback covers code run outside Next (the unit tests).
 */
export const SITE_URL = resolveSiteUrl(
  process.env.NEXT_PUBLIC_SITE_URL ?? process.env.SITE_URL,
);

/** The base path, empty for an organization page. */
export const BASE_PATH = basePathFromSiteUrl(SITE_URL);

/** Absolute address for a site path that starts with "/" (canonical, sitemap, cards). */
export function siteUrl(path: string): string {
  return absoluteUrl(SITE_URL, path);
}

/**
 * Prefixes a raw path (a public file, a plain <a> or <img>) with the base path.
 * next/link and metadataBase handle their own; use this for everything else.
 */
export function withBase(path: string): string {
  return prefixBase(BASE_PATH, path);
}
