// sitemap.xml (AC-3, AC-9, AC-11): the home page and every published post, with SITE_URL addresses.
// Drafts never appear, even in a SHOW_DRAFTS=1 preview, and neither does the coming-soon placeholder.
import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getAllPosts({ includeDrafts: false });
  return [
    { url: siteUrl("/"), ...(posts[0] ? { lastModified: posts[0].date } : {}) },
    ...posts.map((post) => ({ url: siteUrl(`/posts/${post.slug}/`), lastModified: post.date })),
  ];
}
