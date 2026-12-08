// The account links (spec 0001, D4 link map, AC-13).
// content/links.json is the only source of account URLs; components never hard code one.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export type Platform = "youtube" | "blog" | "facebook" | "x";
export type ButtonPlatform = Exclude<Platform, "blog">;

export interface AccountLink {
  platform: Platform;
  label: string;
  url: string;
  order: number;
}

export interface ButtonLink extends AccountLink {
  platform: ButtonPlatform;
}

/** The marker the blog entry carries in place of its address. */
export const SITE_URL_MARKER = "SITE_URL";

/** The addresses the owner gave (START-HERE.md, 2026-12-07). Compared as exact text. Facebook corrected 2026-12-08 (the page has no username). */
export const OWNER_URLS: Readonly<Record<ButtonPlatform, string>> = {
  youtube: "https://www.youtube.com/@jqsportsent",
  facebook: "https://www.facebook.com/profile.php?id=61595047721213",
  x: "https://x.com/jqsportsfinals",
};

/** The button labels AC-2 names, and the blog entry's label from the D4 table. */
export const LABELS: Readonly<Record<Platform, string>> = {
  youtube: "Subscribe on YouTube",
  blog: "JQ Sports blog",
  facebook: "Follow on Facebook",
  x: "Follow on X",
};

export const BUTTON_PLATFORMS: readonly ButtonPlatform[] = ["youtube", "facebook", "x"];
const ALL_PLATFORMS: readonly Platform[] = ["youtube", "blog", "facebook", "x"];

export const LINKS_FILE = join(process.cwd(), "content", "links.json");

export function isButtonPlatform(value: unknown): value is ButtonPlatform {
  return typeof value === "string" && (BUTTON_PLATFORMS as readonly string[]).includes(value);
}

/**
 * Checks the parsed links file and returns the entries sorted by order, with the
 * blog marker replaced by siteUrl. Collects every problem, then throws once.
 */
export function parseLinks(raw: unknown, siteUrl: string, source = "content/links.json"): AccountLink[] {
  const errors: string[] = [];
  if (!Array.isArray(raw)) {
    throw new Error(`${source}: must be a JSON list of links`);
  }
  if (raw.length !== ALL_PLATFORMS.length) {
    errors.push(`must hold exactly ${ALL_PLATFORMS.length} entries (youtube, blog, facebook, x), found ${raw.length}`);
  }

  const seenPlatforms = new Set<string>();
  const seenOrders = new Set<number>();
  const links: AccountLink[] = [];

  raw.forEach((entry: unknown, index) => {
    const at = `entry ${index + 1}`;
    if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
      errors.push(`${at}: must be an object`);
      return;
    }
    const { platform, label, url, order } = entry as Record<string, unknown>;

    if (typeof platform !== "string" || !(ALL_PLATFORMS as readonly string[]).includes(platform)) {
      errors.push(`${at}: platform must be one of ${ALL_PLATFORMS.join(", ")}, got ${JSON.stringify(platform)}`);
      return;
    }
    if (seenPlatforms.has(platform)) errors.push(`${at}: platform "${platform}" appears twice`);
    seenPlatforms.add(platform);

    if (typeof label !== "string" || label.trim() === "") {
      errors.push(`${at} (${platform}): label must be non empty text`);
    } else if (label.trim() !== LABELS[platform as Platform]) {
      errors.push(`${at} (${platform}): label must be "${LABELS[platform as Platform]}" (spec 0001, D4), got ${JSON.stringify(label)}`);
    }
    if (typeof order !== "number" || !Number.isInteger(order) || order < 1) {
      errors.push(`${at} (${platform}): order must be a whole number from 1`);
    } else if (seenOrders.has(order)) {
      errors.push(`${at} (${platform}): order ${order} is used twice`);
    } else {
      seenOrders.add(order);
    }

    let resolved = url;
    if (platform === "blog") {
      if (url !== SITE_URL_MARKER) {
        errors.push(`${at} (blog): url must be the marker "${SITE_URL_MARKER}", got ${JSON.stringify(url)}`);
      }
      resolved = siteUrl;
    } else if (url !== OWNER_URLS[platform as ButtonPlatform]) {
      errors.push(
        `${at} (${platform}): url must be the owner's address ${OWNER_URLS[platform as ButtonPlatform]}, got ${JSON.stringify(url)}`,
      );
    }

    links.push({
      platform: platform as Platform,
      label: typeof label === "string" ? label.trim() : "",
      url: String(resolved),
      order: typeof order === "number" ? order : 0,
    });
  });

  for (const platform of ALL_PLATFORMS) {
    if (!seenPlatforms.has(platform)) errors.push(`missing the "${platform}" entry`);
  }

  if (errors.length > 0) {
    throw new Error(`${source} is not valid:\n  - ${errors.join("\n  - ")}`);
  }
  return links.sort((a, b) => a.order - b.order);
}

/** The links that render as buttons on the blog: every one but the blog itself, by order. */
export function buttonLinks(links: readonly AccountLink[]): ButtonLink[] {
  return links
    .filter((link): link is ButtonLink => isButtonPlatform(link.platform))
    .sort((a, b) => a.order - b.order);
}

/** Reads and checks content/links.json. */
export function loadLinks(siteUrl: string, file = LINKS_FILE): AccountLink[] {
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`${file}: could not read the links file (${(error as Error).message})`);
  }
  return parseLinks(raw, siteUrl, file);
}
