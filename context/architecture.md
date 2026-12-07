# Architecture

This is a static site. It has no backend, no database and no forms. Every page is built at build time into `out/`.

| Path | Owns |
|---|---|
| `next.config.ts` | `output: 'export'`, `trailingSlash`, `basePath` from `SITE_URL`, unoptimized images, Tailwind loader rule; `EXPORT_DIR` moves the export (tests only); with a PostHog key it refuses a bad `NEXT_PUBLIC_POSTHOG_HOST` and warns when the host is unset (never prints the key) |
| `lib/site-url.ts` | pure helpers: `resolveSiteUrl`, `basePathFromSiteUrl`, `absoluteUrl` (no Next imports, unit tested) |
| `lib/site-url.ts` (also) | `prefixBase()`, the pure base path join behind `withBase()` |
| `lib/site.ts` | site name and tagline (the tagline is also every page description but posts), `SITE_URL`, `BASE_PATH`, `siteUrl()`, `withBase()` |
| `lib/metadata.ts` | `pageMetadata()`: title, description, canonical, full Open Graph and Twitter card, noindex; relative addresses that `metadataBase` makes absolute |
| `lib/brand.ts` | brand colours for code that cannot read CSS (card image, apple icon, the M5 hero); a test keeps it equal to `app/globals.css` and `app/icon.svg` |
| `lib/links.ts` | reads and checks `content/links.json`: exact owner URLs and labels, blog marker (AC-13) |
| `lib/posts.ts` | reads, checks and renders `content/posts/*.md` (AC-12, drafts per AC-9); YAML only; `POSTS_DIR` for test fixtures |
| `lib/dates.ts`, `lib/youtube.ts` | calendar dates without `Date`; embed, watch and thumbnail addresses from a checked id |
| `lib/content.ts` | what pages read: `accountButtons()`, `visiblePosts()`, `postParams()` (with the `coming-soon` fallback) |
| `lib/analytics.ts` | PostHog, pure and browser free: `startAnalytics()` (the key gate: no key means posthog-js never loads, AC-10; else load once, init, the missed landing page view, clicks), `analyticsConfig()`, `resolvePosthogHost()`, `posthogOptions()`, `captureOutboundClick()` (only `youtube`, `facebook`, `x` and a plain slug), `startOutboundClicks()` (one delegated click listener, a short queue while PostHog loads) |
| `components/Analytics.tsx` | the client provider in the layout: one effect that hands the build's key and host, `document` and `() => import("posthog-js")` to `startAnalytics()` |
| `app/layout.tsx` | root metadata (`metadataBase`, title template, card defaults, icon links with the base path), system fonts, skip link, header and footer |
| `app/page.tsx` | home: hero and post list |
| `app/posts/[slug]/page.tsx` | one post: video embed, body, buttons; `generateStaticParams`, `dynamicParams = false` |
| `app/sitemap.ts`, `app/robots.ts` | `force-static`; the sitemap lists home and published posts only (never drafts or the placeholder) |
| `app/not-found.tsx` | the 404 page (exported as `404.html`), noindex by Next |
| `app/icon.svg` | the JQ monogram, linked explicitly from the layout |
| `app/og.png/route.tsx`, `app/apple-touch-icon.png/route.tsx` | the 1200 x 630 card image and the 180 x 180 home screen icon, drawn at export with `next/og` (`force-static`; `.png` names so Pages serves the right type) |
| `components/` | UI blocks (see `ui-registry.md`) |
| `lib/motion.ts` | pure motion rules: `HERO_QUERY` (wider than 1024 px and motion allowed), `MOTION_OK`, `canUseWebGL()`, `cappedPixelRatio()` (at most 2), `titleWords()`, `headerHidden()` |
| `components/hero3d/` | `Hero3D.tsx`, the client gate (media query, WebGL probe, then `import("./scene")`; stops on a media change, gives up for the visit on context loss or any error); `scene.ts`, the vanilla Three.js scene (lessons 1 to 33 only), the only file that imports `three` |
| `components/motion/` | `gsap.ts` registers `useGSAP` and `ScrollTrigger` once (the only file that imports `gsap`); `HeroMotion.tsx` (clip path reveal and word by word title) and `HeaderMotion.tsx` (hide on scroll), both only inside `gsap.matchMedia(MOTION_OK)` |
| `content/` | `posts/*.md` and `links.json`, the only content sources |
| `tests/unit/` | `node --test` on the `lib/` modules, plus source scans for the rules a build cannot show (`posthog-js` only through `import()`, no `identify`, `three` only in `scene.ts` with lesson 1 to 33 pieces, the 3D gate order, GSAP registered once and every motion call inside `matchMedia(MOTION_OK)`) |
| `tests/export/` | checks on the built export (pages, base path, no keys, metadata, sitemap, robots, icons, `posthog-js` and `three` never in a first load script, the flat hero with its full title, an empty aria hidden 3D box, no inline hidden start state, origin only referrers), judged against the same `SITE_URL`, `POSTS_DIR` and drafts setting that built it |
| `tests/build/` | a real `next build` over `tests/fixtures/bad-posts` that must fail and name the file (AC-12) |
| `tests/fixtures/posts/` | fake posts (a same day tie, a root link and image, a hidden draft) for the base path build |
| `.github/workflows/pages.yml` | CI and deploy on push to `main`; written, **never run** until the owner sets up the repo |

**Data flow:**
1. Markdown front matter and `links.json` are read at build time.
2. A check failure stops the build and names the file.
3. Pages render to HTML.
4. The browser adds only three things: PostHog (when a key exists), the 3D gate, and GSAP.

**Base path:** `SITE_URL` is the single source of truth. Its path (for example `/jq-sports`) becomes `basePath`. Next prefixes its own links and assets. Hand written paths go through `withBase()`. Metadata addresses (canonical, Open Graph, Twitter) stay relative and `metadataBase` (SITE_URL with its path) makes them absolute. The sitemap and robots use `siteUrl()`. Metadata icon links are not resolved against `metadataBase`, so they go through `withBase()`.
