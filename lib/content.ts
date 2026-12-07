// What the pages read at build time: the checked links and posts.
import { buttonLinks, loadLinks, type ButtonLink } from "./links.ts";
import { getAllPosts, getPost, showDrafts, type Post } from "./posts.ts";
import { SITE_URL } from "./site.ts";

/** The account buttons, in links.json order, without the blog entry. */
export function accountButtons(): ButtonLink[] {
  return buttonLinks(loadLinks(SITE_URL));
}

/** Posts shown on the list and as pages: published, plus drafts in a SHOW_DRAFTS=1 preview. */
export function visiblePosts(): Post[] {
  return getAllPosts({ includeDrafts: showDrafts() });
}

export function visiblePost(slug: string): Post | undefined {
  return getPost(slug, { includeDrafts: showDrafts() });
}

/**
 * Static export needs at least one page per dynamic route (Next 16.5,
 * messages/generate-static-params.md). With no visible post, the route renders one
 * noindex "coming soon" page at this slug, never in the sitemap. It disappears by itself
 * once a real post exists.
 */
export const EMPTY_SLUG = "coming-soon";

export function postParams(): Array<{ slug: string }> {
  const slugs = visiblePosts().map((post) => post.slug);
  return (slugs.length > 0 ? slugs : [EMPTY_SLUG]).map((slug) => ({ slug }));
}
