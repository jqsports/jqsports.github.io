# Architecture

This is a static site. It has no backend, no database and no forms. Every page is built at build time into `out/`.

| Path | Owns |
|---|---|
| `next.config.ts` | `output: 'export'`, `trailingSlash`, `basePath` from `SITE_URL`, unoptimized images, Tailwind loader rule; `EXPORT_DIR` moves the export (tests only) |
| `lib/site-url.ts` | pure helpers: `resolveSiteUrl`, `basePathFromSiteUrl`, `absoluteUrl` (no Next imports, unit tested) |
| `lib/site-url.ts` (also) | `prefixBase()`, the pure base path join behind `withBase()` |
| `lib/site.ts` | site name, tagline, description, `SITE_URL`, `BASE_PATH`, `siteUrl()`, `withBase()` |
| `lib/links.ts` (M2) | reads and checks `content/links.json` (AC-13) |
| `lib/posts.ts` (M2) | reads, checks and renders `content/posts/*.md` (AC-12, drafts per AC-9) |
| `lib/analytics.ts` (M4) | the pure `outbound_click` capture and the no key guard |
| `app/layout.tsx` | root metadata (`metadataBase`, title template), system fonts; header and footer (M2) |
| `app/page.tsx` | home: M1 placeholder; hero and post list (M2) |
| `app/posts/[slug]/page.tsx` (M2) | one post: video embed, body, buttons; `generateStaticParams`, `dynamicParams = false` |
| `app/sitemap.ts`, `app/robots.ts` (M3) | `force-static`; the sitemap never lists drafts |
| `app/og.png/route.tsx` (M3) | the site Open Graph image, `force-static` |
| `components/` | UI blocks (see `ui-registry.md`) |
| `components/hero3d/` (M5) | the client gate and the lazily imported Three.js scene |
| `content/` | `posts/*.md` and `links.json`, the only content sources |
| `tests/unit/` | `node --test` on the `lib/` modules |
| `tests/export/` | checks on the built export (pages, sitemap, metadata, base path, no keys) |
| `.github/workflows/pages.yml` | CI and deploy on push to `main`; written, **never run** until the owner sets up the repo |

**Data flow:**
1. Markdown front matter and `links.json` are read at build time.
2. A check failure stops the build and names the file.
3. Pages render to HTML.
4. The browser adds only three things: PostHog (when a key exists), the 3D gate, and GSAP.

**Base path:** `SITE_URL` is the single source of truth. Its path (for example `/jq-sports`) becomes `basePath`. Next prefixes its own links and assets. Hand written paths go through `withBase()`. Absolute URLs (canonical, Open Graph, sitemap) go through `siteUrl()`.
