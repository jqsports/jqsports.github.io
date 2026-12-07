// robots.txt (AC-3, AC-11): allow everything and point at the sitemap.
// Search engines only read robots.txt at a domain root, so under a project path (the D6 fallback)
// the sitemap is submitted in Search Console by hand (spec 0001).
import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: siteUrl("/sitemap.xml"),
  };
}
