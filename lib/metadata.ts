// Page metadata (spec 0001, AC-3, AC-9, AC-11). One builder, so every page carries the full set:
// title, description, canonical, Open Graph and Twitter card. Next merges metadata shallowly,
// so a page's openGraph or twitter object replaces the layout's whole; this builds them whole.
// Addresses stay relative ("/posts/a/"); metadataBase (SITE_URL) makes them absolute with the base path.
import type { Metadata } from "next";
import { SITE_NAME } from "./site.ts";

/** The export time card image for pages without their own (app/og.png/route.tsx). */
export const SITE_OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: `${SITE_NAME}: NBA and NFL highlights` };

export interface PageMetaInput {
  /** The page title without the site name, or null for the home page (the site name alone). */
  title: string | null;
  description: string;
  /** The page path with its trailing slash, starting with "/". Leave it out (layout defaults) for no canonical and no og:url. */
  path?: string;
  image?: { url: string; width: number; height: number; alt: string };
  type?: "website" | "article";
  publishedTime?: string;
  /** Drafts and placeholder pages: keep them out of search. */
  noindex?: { follow: boolean };
}

export function pageMetadata(input: PageMetaInput): Metadata {
  if (input.path !== undefined && !input.path.startsWith("/")) throw new Error(`metadata path must start with "/", got "${input.path}"`);
  const fullTitle = input.title === null ? SITE_NAME : `${input.title} | ${SITE_NAME}`;
  const image = input.image ?? SITE_OG_IMAGE;
  const type = input.type ?? "website";
  return {
    title: input.title === null ? { absolute: SITE_NAME } : input.title,
    description: input.description,
    ...(input.path !== undefined ? { alternates: { canonical: input.path } } : {}),
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "en_US",
      title: fullTitle,
      description: input.description,
      ...(input.path !== undefined ? { url: input.path } : {}),
      images: [image],
      ...(type === "article" && input.publishedTime ? { publishedTime: input.publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: input.description,
      images: [{ url: image.url, alt: image.alt }],
    },
    ...(input.noindex ? { robots: { index: false, follow: input.noindex.follow } } : {}),
  };
}
