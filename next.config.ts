import type { NextConfig } from "next";
import { basePathFromSiteUrl, resolveSiteUrl } from "./lib/site-url";

// Static export for GitHub Pages (spec 0001, D2). SITE_URL sets the base path
// and every absolute address (AC-11); unset means https://jqsports.github.io.
const siteUrl = resolveSiteUrl(process.env.SITE_URL);
const basePath = basePathFromSiteUrl(siteUrl);

const nextConfig: NextConfig = {
  output: "export",
  // Each page becomes a folder with index.html, which GitHub Pages serves cleanly.
  trailingSlash: true,
  basePath,
  // No image server on a static host.
  images: { unoptimized: true },
  // An optional second export folder, used only by the base path test.
  ...(process.env.EXPORT_DIR ? { distDir: process.env.EXPORT_DIR } : {}),
  env: {
    NEXT_PUBLIC_SITE_URL: siteUrl,
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  // cacheComponents and partialPrefetching are off: static exports do not support them
  // (node_modules/next/dist/docs/app/guides/static-exports.md, "With Cache Components").
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
