// Resolves the blog's public address from SITE_URL (spec 0001, AC-11).
// Pure functions with no imports, so next.config.ts, the app and the tests share them.

/** The D6 address: the free `jqsports` GitHub organization page. */
export const DEFAULT_SITE_URL = "https://jqsports.github.io";

/**
 * Turns a raw SITE_URL value into a clean address: http or https, no query,
 * no hash, no trailing slash. An empty or missing value gives the default.
 * Anything else that is not a valid web address throws, so a typo stops the build.
 */
export function resolveSiteUrl(raw: string | undefined): string {
  const value = (raw ?? "").trim();
  if (value === "") return DEFAULT_SITE_URL;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`SITE_URL is not a valid address: "${value}"`);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error(`SITE_URL must start with https:// or http://, got "${value}"`);
  }
  if (value.includes("?") || value.includes("#")) {
    throw new Error(`SITE_URL must not carry a query or a hash, got "${value}"`);
  }
  if (url.username !== "" || url.password !== "") {
    throw new Error(`SITE_URL must not carry a user name or password, got "${value}"`);
  }
  if (url.pathname.includes("//")) {
    // "//jq-sports" would become a protocol relative asset address on another host.
    throw new Error(`SITE_URL path must not hold "//", got "${value}"`);
  }
  const path = url.pathname.replace(/\/+$/, "");
  return `${url.origin}${path}`;
}

/** Puts the base path in front of a raw path that starts with "/" (a plain <a>, <img> or public file). */
export function prefixBase(basePath: string, path: string): string {
  if (!path.startsWith("/") || path.startsWith("//")) {
    throw new Error(`a site path must start with a single "/", got "${path}"`);
  }
  return `${basePath}${path}`;
}

/**
 * The Next.js basePath for a resolved site address: its path part,
 * empty for an organization page such as https://jqsports.github.io.
 */
export function basePathFromSiteUrl(siteUrl: string): string {
  return new URL(siteUrl).pathname.replace(/\/+$/, "");
}

/** Joins the site address and a path that starts with "/" into one absolute address. */
export function absoluteUrl(siteUrl: string, path: string): string {
  if (!path.startsWith("/")) {
    throw new Error(`absoluteUrl needs a path starting with "/", got "${path}"`);
  }
  return `${siteUrl}${path}`;
}
