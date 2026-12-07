# Architecture

This is a static site. It has no backend, no database and no forms. Every page is built at build time into `out/`.

| Path | Owns |
|---|---|
| `next.config.ts` | `output: 'export'`, `trailingSlash`, `basePath` from `SITE_URL`, unoptimized images, Tailwind loader rule; `EXPORT_DIR` moves the export (tests only) |
| `lib/site-url.ts` | pure helpers: `resolveSiteUrl`, `basePathFromSiteUrl`, `absoluteUrl` (no Next imports, unit tested) |
| `lib/site-url.ts` (also) | `prefixBase()`, the pure base path join behind `withBase()` |
| `lib/site.ts` | site name, tagline, description, `SITE_URL`, `BASE_PATH`, `siteUrl()`, `withBase()` |
| `lib/links.ts` | reads and checks `content/links.json`: exact owner URLs and labels, blog marker (AC-13) |
| `lib/posts.ts` | reads, checks and renders `content/posts/*.md` (AC-12, drafts per AC-9); YAML only; `POSTS_DIR` for test fixtures |
| `lib/dates.ts`, `lib/youtube.ts` | calendar dates without `Date`; embed, watch and thumbnail addresses from a checked id |
| `lib/content.ts` | what pages read: `accountButtons()`, `visiblePosts()`, `postParams()` (with the `coming-soon` fallback) |
| `lib/analytics.ts` (M4) | the pure `outbound_click` capture and the no key guard |
| `app/layout.tsx` | root metadata (`metadataBase`, title template), system fonts, skip link, header and footer |
| `app/page.tsx` | home: hero and post list |
| `app/posts/[slug]/page.tsx` | one post: video embed, body, buttons; `generateStaticParams`, `dynamicParams = false` |
| `app/sitemap.ts`, `app/robots.ts` (M3) | `force-static`; the sitemap never lists drafts |
| `app/og.png/route.tsx` (M3) | the site Open Graph image, `force-static` |
| `components/` | UI blocks (see `ui-registry.md`) |
| `components/hero3d/` (M5) | the client gate and the lazily imported Three.js scene |
| `content/` | `posts/*.md` and `links.json`, the only content sources |
| `tests/unit/` | `node --test` on the `lib/` modules |
| `tests/export/` | checks on the built export (pages, base path, no keys; sitemap and metadata from M3), judged against the same `SITE_URL`, `POSTS_DIR` and drafts setting that built it |
| `tests/build/` | a real `next build` over `tests/fixtures/bad-posts` that must fail and name the file (AC-12) |
| `tests/fixtures/posts/` | fake posts (a same day tie, a root link and image, a hidden draft) for the base path build |
| `.github/workflows/pages.yml` | CI and deploy on push to `main`; written, **never run** until the owner sets up the repo |

**Data flow:**
1. Markdown front matter and `links.json` are read at build time.
2. A check failure stops the build and names the file.
3. Pages render to HTML.
4. The browser adds only three things: PostHog (when a key exists), the 3D gate, and GSAP.

**Base path:** `SITE_URL` is the single source of truth. Its path (for example `/jq-sports`) becomes `basePath`. Next prefixes its own links and assets. Hand written paths go through `withBase()`. Absolute URLs (canonical, Open Graph, sitemap) go through `siteUrl()`.
