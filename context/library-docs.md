# Library docs

Course chapters are in `/srv/vault/Agent OS Live/library/`. Build from them in your own words (R14). Never copy an instructor's source.

- **Next.js 16.5** (App Router, Turbopack). The bundled docs in `node_modules/next/dist/docs/` win over memory. Static export guide: `app/guides/static-exports.md`.
  - `output: 'export'` cannot be combined with `cacheComponents` or `partialPrefetching`.
  - Metadata routes need `force-static`.
  - `params` is a Promise.
  - Course: `the-ultimate-next-js-course/04-08-seo-metadata.md`, `05-07-assets-and-metadata.md`, `07-03-different-rendering-strategies.md`, `35-02` and `35-03` (SEO and metadata); `tanstack-pro-course/06-03-sitemaps-and-robots-txt.md` (the sitemap and robots idea, not the TanStack wiring).
  - Bundled docs for M3: `app/api-reference/functions/generate-metadata.md` (metadata merges shallowly, so each page sets whole `openGraph` and `twitter` objects), `app/api-reference/file-conventions/metadata/` (sitemap, robots, icons, opengraph-image), `app/api-reference/functions/image-response.md` (`next/og`, bundled font, one regular weight). Also `build-an-amazing-modern-portfolio-with-next-js-and-framer-motion/01-02-project-setup-spotlight.md` and `01-12-deployment-spotlight.md`.
- **Tailwind CSS 4**: CSS first config with `@theme inline` in `app/globals.css`. Course: `tailwind-css-v4-crash-course/01-03`, `01-05`, `01-06`, `01-07`.
- **gray-matter** (M2): reads front matter. Pass the js-yaml `JSON_SCHEMA` engine, so `date: 2026-12-07` stays text and never becomes a `Date`.
- **markdown-it** (M2): renders post bodies with `html: false`, `linkify: false` and `typographer: false`. Raw HTML in a post is escaped.
- **posthog-js** 1.457.12 (M4): imported with dynamic `import()` only when a key exists. Turbopack puts it in its own lazy chunk (about 390 KB) that no page names; a test keeps it out of every first load script.
  - Options (spec): `capture_pageview: 'history_change'`, `autocapture: false`, `disable_session_recording: true`, `persistence: 'memory'`, `person_profiles: 'identified_only'`, `respect_dnt: true`.
  - Also off, so PostHog counts only page views and `outbound_click` and loads no outside script: `capture_pageleave`, `rageclick`, `capture_dead_clicks`, `capture_exceptions`, `capture_performance`, `enable_heatmaps`, surveys, product tours, conversations, web experiments, `disable_external_dependency_loading`, `advanced_disable_flags` (no `/flags` request, so project settings cannot switch features on remotely).
  - Personal data: `mask_personal_data_properties: true` masks ad click ids (`fbclid`, `gclid` and friends) in page URLs (default is off) but NOT in referrers, so `before_send: trimReferrers` cuts every referrer property to origin and path, and the layout sets `referrer: "strict-origin"`. `save_campaign_params: false` stops per event campaign properties (session entry `utm_*` still go). A landing page view that PostHog missed (the reader moved on before the lazy chunk loaded) is sent by `startAnalytics()` with origin and path only.
  - Option names and defaults: `node_modules/@posthog/types/dist/posthog-config.d.ts`. The package does not export its config type, so the provider leaves `posthog.init` to check `posthogOptions()`.
  - Course: `tanstack-pro-course/07-05-tanstack-build-posthog.md` (the event idea, not the TanStack wiring).
- **three** 0.187.0 (M5): vanilla only, no React Three Fiber; one lazy chunk loaded only by `import()` from the gate (a test keeps `WebGLRenderer` out of every first load script). Lights are physically based in this version (SpotLight `decay` 2), so the spot intensity is about 70, not the lesson's 1. Lessons 1 to 33 of `vanilla-three-js-course/`:
  - setup and structure: `02-02`, `02-03`, `02-04`
  - rotation: `03-03`
  - `SphereGeometry`: `04-04`
  - `TorusGeometry`: `04-05`
  - `AmbientLight`: `06-02`
  - `SpotLight`: `06-05`
  - `MeshLambertMaterial`: seen in passing in `05-07`; spec 0029 picks it
  - Left out: the 07-xx materials, textures, models, shadows, and lil-gui in production.
- **gsap** 3.15.1 and **@gsap/react** 2.1.2 (M5): `useGSAP` with a `scope`, `ScrollTrigger`, `gsap.matchMedia`; registered once in `components/motion/gsap.ts`. The course runs the title on scroll with `useEffect` and `gsap.context`; this build plays it once on load through `useGSAP`, and the navbar idea uses `ScrollTrigger` direction instead of `react-use`. Course: `build-and-deploy-an-awwwards-winning-website-with-react-js-and-gsap/01-04-hero-section.md`, `01-06-animated-title.md`, `01-07-create-navbar.md`. Article: `jsm-learning-path-articles/08-01` and `08-02`.
- **GitHub Pages actions** (workflow only, not run): `actions/checkout@v5`, `actions/setup-node@v5`, `actions/upload-pages-artifact@v4`, `actions/deploy-pages@v4`. Not `actions/configure-pages`: it would fight the `SITE_URL` base path (spec 0001).
- **gray-matter safety:** it can also parse `---js` (through `eval`) and `---json` front matter. `lib/posts.ts` refuses any fence other than exactly `---` and replaces those engines. Keep it that way.

**Ports:**
- Dev: `127.0.0.1:5181`.
- Export preview: `127.0.0.1:5180`.
- Do not use 5173, which is taken.
