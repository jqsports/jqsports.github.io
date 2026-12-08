# Overnight log: JQ Sports blog, slice 1 (M1 to M5)

## Summary (03:52 Central, 2026-12-07)

**Built.** M1 to M5 of slice 1, each one local commit on `main` in this folder, with no remote:

| Milestone | What | Commit |
|---|---|---|
| M1 | Next.js 16.5 static export scaffold; `SITE_URL` sets the base path; the Pages workflow is written but has never run; the 9 context files | `0c81a2d` |
| M2 | Markdown posts (checked at build), `links.json` in D4 order with the exact owner URLs, the home and post pages, the YouTube embed, account buttons, one draft sample post (fake id) | `7bd7111` |
| M3 | Full metadata on every page, the Open Graph and Twitter card image, icons, sitemap, robots, 404 | `3936301` |
| M4 | PostHog page views and `outbound_click { platform, post_slug }`. With no key (as tonight) it does nothing and `posthog-js` never loads. Ad click ids are masked, referrers are cut to origin and path | `3c5245d` |
| M5 | Desktop only 3D hero (vanilla Three.js, lessons 1 to 33: sphere, ring, ambient and spot light, Lambert), loaded lazily above 1024 px without reduced motion; GSAP title, hero reveal and hide on scroll header, all off under reduced motion | `791defb` |

**Tested.**
- Every milestone passes `npm run lint`, `npm run typecheck` and `npm test`. Final counts:
  - unit tests: 107
  - a build over a bad post that must fail: 1
  - three real exports (production, a `/jq-sports` base path build, a drafts build): 31 checks each
- Each milestone had an adversarial verify (three read only reviewers plus skeptics), and from M4 a second pass on the fixes. Every confirmed finding was fixed, and mutation runs show the key checks can fail.
- There is no browser on this machine, so looks and motion were checked by reading the code, not by eye.

**Preview.** http://127.0.0.1:5180 serves the drafts build (`npm run preview:drafts`), so you can see the sample post with its "Draft" label. The real export (`out/`, `npm run preview`) hides it.

**Not done.**
- M6 to M8 wait for you:
  - the GitHub repo, Pages and `SITE_URL`;
  - the first real post and bio texts;
  - the live check of the PostHog events with your key and region.
- Things only you can check in a real browser: the 3D ball and lighting on a desktop wider than 1024 px, the phone layout, and reduced motion.
- The stock favicon and scaffold images are parked in the git ignored `owner-leftovers/` (deleting was not allowed tonight).
- The usual end of job note in the vault was not written, because tonight's rules allow no edit outside this folder.

**Questions for you.** Nine are below, each with the safe choice already in use. The ones that most need an answer:
1. The blog address (`SITE_URL`)
2. Brand colours
4. The PostHog region and privacy settings
7. A real video for the first post
9. Whether phones should get GSAP motion

## Questions for the owner (each has the safe choice already used)

1. **Blog address.** The default `SITE_URL` is `https://jqsports.github.io` (D6), but the `jqsports` organization does not exist yet and could be taken. *Safe choice used:* the export uses that default, and the Pages workflow refuses to deploy unless the repository variable `SITE_URL` is set, so a deploy can never ship an unconfirmed address. If you use the D6 fallback, set `SITE_URL` to `https://<your user>.github.io/jq-sports`; the build moves every page under that path (tested).
2. **Brand colours.** Spec 0029 says "a team colour ball" but names no team or brand colour. *Safe choice used:* a dark background with one orange accent. To change them, edit `app/globals.css` and `lib/brand.ts` together (a test fails if they differ; `lib/brand.ts` draws the card image, the apple icon and the M5 3D hero), plus the three colours in `app/icon.svg` (also tested). Which colours should JQ Sports use?
3. **Draft posts.** START-HERE asks for the sample post to carry `draft: true`. *Safe choice used:* a draft never reaches the real export (not listed, no page, not in the sitemap). Setting `SHOW_DRAFTS=1` includes it for a local preview only, with a "Draft" label and a `noindex` tag. Tonight's preview on 127.0.0.1:5180 is built that way so you can see the sample.
4. **PostHog privacy settings.** *Safe choice used:* no cookies (memory persistence), no autocapture, no session recording or heat maps, Do Not Track respected, no identify. The cost: every full page load counts as a new anonymous visitor, so "unique visitors" runs high; the button click counts are exact. M4 also switches off everything else PostHog can collect or load on its own (page leave, rage and dead clicks, errors, performance, surveys, tours, chat, experiments, outside scripts), and skips its feature flag call, so turning a feature on in the PostHog project settings does nothing until the code changes. Do you want session replay or heat maps (the TanStack course switches them on), or keep them off? Also: which region is your PostHog project in (US or EU host), and can "discard client IP data" be turned on in the project?
5. **Site name and tagline.** *Safe choice used:* "JQ Sports" and "NBA and NFL highlights with the take behind the play", title pattern "<page> | JQ Sports". Change them in `lib/site.ts`.
6. **Home page clicks.** A button click on the home page has no post, so `post_slug` is sent as `home`. Fine?
7. **Sample post.** No `@jqsportsent` video id is in the vault (the Muse notes list counts only), so the draft sample uses the fake id `PLACEHOLDER` and makes no sports claims. M7 needs your pick of a real video and your words.
8. **AC-8 and the PostHog key in pages.** AC-8 says no key value appears "in the repo, chat, logs or pages". A PostHog *project* key (`phc_…`) is public and write only by design, and a browser analytics build must carry it in its JavaScript, so it will appear in the live pages once you add it. *Safe choice used:* the key still only enters through the env agent into the repo's Actions secrets, never the repo, chat or logs. The export check allows exactly that one configured project key and fails on anything else (personal `phx_` keys, other tokens). Is reading AC-8's "pages" this way all right with you?
9. **GSAP motion on phones.** AC-5 says phones and reduced motion "get the full flat page", and the spec's GSAP design gates motion only on `prefers-reduced-motion`. *Safe choice used:* the spec as written. Phones never get the 3D layer (desktop wider than 1024 px only), but with motion allowed they do get the short title and hero entrance and the hide on scroll header; under reduced motion nothing moves anywhere. GSAP (about 115 KB before compression) loads on every page for this. Should phones be fully still too? If so, the fix is one media condition in `components/motion/` plus the spec line.

## Run log (Central time, newest last)

### 02:20 Start
- Read START-HERE.md, spec 0029, Ghost AI's approved map spec, the design brief, the website build and design map playbooks, and the Agent OS Live AGENTS.md rules.
- The vault Muse notes name the channel `@jqsportsent` and view counts but no video id, so the sample post uses a clearly fake id (`PLACEHOLDER`, 11 characters) and makes no sports claims.
- Account links from the owner (02:15): YouTube `https://www.youtube.com/@jqsportsent`, Facebook `https://www.facebook.com/jqsports`, X `https://x.com/jqsportsfinals`. No other address is used.
- `/scope` written: `docs/scope/scope.md` (Tracer Bullet, workflow Beta). `/architect` wrote spec 0001 (`docs/specs/0001-jq-sports-blog-slice-1.md`) on the documentation path: it records D1 to D7 and the approved map, AC-1 to AC-8 verbatim, plus AC-9 to AC-13 for drafts, no key, `SITE_URL`, bad content and links.
- Spec cross check (read only, two critics on another model, Sonnet): the design holds; they found about 20 build mechanics gaps (Next 16.5 static export rules for sitemap, robots and images, a single draft filter, YAML date roll over, page views on client navigation, the `SITE_URL` path through metadata, Google Fonts needing the network, a test for "no three.js in the first load"). Each fix is now a line under "Build decisions settled at capture" in spec 0001. Two touch you: questions 1 and 4 above.
- Scaffold: `create-next-app@16.5.0` (TypeScript, Tailwind v4, ESLint, App Router, no `src/`), telemetry and agent feedback off. Its bundled docs say static export needs `cacheComponents` and `partialPrefetching` off; done.
- Versions on npm at start: create-next-app and next 16.5.0, posthog-js 1.457.12, three 0.187.0, gsap 3.15.1, @gsap/react 2.1.2, markdown-it 15.0.3, gray-matter 4.0.3.

### 02:31 M1 done: scaffold and static export (local commit)
**What was built**
- Next.js 16.5 static export (`output: 'export'`, `trailingSlash`, unoptimized images).
- `basePath` from `SITE_URL` through `lib/site-url.ts` (one reader). `lib/site.ts` holds the site name, tagline, `siteUrl()` and `withBase()`.
- The M1 placeholder home page, with system fonts and no Google Fonts.
- `.github/workflows/pages.yml`: lint, typecheck and tests on pull requests; deploy on push to `main`; it refuses to deploy without the `SITE_URL` variable. Written and never run.
- AGENTS.md, a thin CLAUDE.md, the 9 context files, `docs/specs/README.md`, a rewritten README, and `npm run preview` (with `serve` 14 pinned).

**Verify** (`/check verify`, three read only verifiers on separate lenses: export and keys; base path; docs against the repo). They found real problems, all fixed before the commit:
- **High:** `typecheck` failed on a fresh checkout, because the route types are generated by the build. Now `next typegen && tsc --noEmit`, proven by moving `.next/` and `next-env.d.ts` away and running it again.
- **High:** the `out/` base path test assumed an empty base, so CI with the D6 `SITE_URL` would have failed every deploy. The test now reads `SITE_URL` the way the build does. It scans every html, css, js and txt file, refuses to pass when it finds nothing to check, and checks absolute addresses. Proven with `SITE_URL=https://someone.github.io/jq-blog npm test` (all pass). Two mutation runs fail as they should: a base path export judged as root, and the wrong base.
- **Medium:** the key scan would have failed every deploy once the PostHog key exists, because the project key is public and inlined. The scan now allows only the exact configured project key; any other key fails. Logged as owner question 8.
- **Low, fixed:**
  - `SITE_URL` now rejects `//` paths, a user name or password, and a bare `?` or `#`.
  - `withBase` and `siteUrl` are tested, and the pure `prefixBase()` is tested.
  - `verbatimModuleSyntax` is on, so a type import written as a value fails the typecheck.
  - The workflow uses checkout v5, setup-node v5 and upload-pages-artifact v4.
  - The scope statuses and docs wording are corrected.

**Tests**
- `npm run lint`: 0 problems.
- `npm run typecheck`: pass.
- `npm test`: unit 11/11, export 7/7, base path export 7/7.

**Not done**
- The five unused scaffold SVGs in `public/` are left uncommitted. Deleting files is not allowed tonight, so the owner can delete them.
- No remote, no push, no workflow run (hard limits).

### 02:48 M2 done: posts, account links and pages (local commit)
**What was built**
- `content/links.json` in D4 order (YouTube, blog marker, Facebook, X) with the owner's exact addresses. `lib/links.ts` stops the build on any other address, label, entry or order.
- `lib/posts.ts`:
  - gray-matter with js-yaml JSON_SCHEMA, so dates stay text.
  - Every AC-12 rule; every problem is collected and thrown once, naming the file.
  - One draft filter.
  - markdown-it with raw HTML off: body h1 becomes h2, outside links open a new tab, root links get the base path.
- The home page: hero with buttons, list newest first, empty state.
- `/posts/<slug>/`: title, date written as given ("December 7, 2026", no timezone shift), league, 16:9 lazy `youtube-nocookie` embed with a "Watch on YouTube" link, body, tags, buttons.
- A sticky header, a footer, and a skip link.
- The draft sample post `content/posts/2026-12-07-sample-draft-layout-check.md`: fake id `PLACEHOLDER`, no sports claims.

**Build mechanic, not an owner decision:** Next 16.5 static export refuses a `/posts/[slug]` route with no pages, and tonight's production build has no published post (only the draft). So when nothing is visible, the build makes one page at `/posts/coming-soon/` with `noindex` and the empty state plus buttons. The slug `coming-soon` is reserved, and the page disappears once a real post exists. M3's sitemap leaves it out.

**Verify** (three read only verifiers: pages and links; content checks and drafts; security, accessibility and docs). Fixed:
- **Medium, security:** gray-matter runs `---js` front matter through `eval()` during the build, which would include CI on pull requests. Now a fence must be exactly `---`, and the JS, JSON and other engines are replaced with ones that refuse. A unit test proves a `---js` file is refused and its code never runs.
- **Medium:** the post card link had its focus outline removed. The outline is back, and the card border turns accent on keyboard focus.
- **Medium:** long URLs, titles or tags could scroll sideways at 375 px. Now `overflow-wrap: anywhere` on post text, `break-words` on titles and descriptions, `break-all` on tags.
- **Low, fixed:**
  - `//host` links get `target` and `rel`.
  - `coming-soon` is reserved.
  - An empty `draft:` line stops the build instead of publishing.
  - A duplicate slug is reported even when the other file has errors.
  - The word count reads markdown-it tokens: indented or unclosed code is left out, and "back-to-back" counts as one word.
  - A YAML number in a text field says "put it in quotes".
  - Button labels are checked exactly.
- **Tests strengthened:**
  - A real `next build` over a bad fixture must fail and name the file and each problem.
  - The base path build now runs over `tests/fixtures/posts`, so list order with a same day tie, card links under `/jq-sports/`, body links and a hidden draft are all checked.
  - Draft leaks are scanned in every text file.
  - Each button's visible label, the iframe title, the watch link's `rel`, the visible date, body words, league and tags are all checked.

**Tests**
- Lint: 0.
- Typecheck: pass.
- `npm test`: unit 70/70; bad content build 1/1; production export 14/14 (empty state and coming-soon page); base path fixture export 14/14; drafts export 14/14.
- Mutation: judging the drafts export as production fails 3 tests, as it should.

**Not done or limits**
- There is no browser on this machine, so 375 px and 1280 px were checked by markup review, not screenshots.
- The real first post waits for the owner (M7).

### 03:00 M3 done: metadata, cards, sitemap, robots (local commit)
**What was built**
- `lib/metadata.ts` `pageMetadata()` gives every page title, description, canonical, a full Open Graph set (type, site name, url, image with size and alt) and a `summary_large_image` Twitter card. Metadata merges shallowly, so each page sets whole objects.
- **Home:** the site name, with the tagline as description (the spec's value table).
- **Posts:** front matter title and description, the YouTube thumbnail as the card image, `article:published_time`.
- **Noindex:** drafts get `noindex, nofollow`. The coming-soon placeholder gets `noindex, follow`. The 404 page gets Next's own `noindex`, with no canonical.
- `app/og.png/route.tsx`: a 1200 x 630 card drawn at export with `next/og` from `lib/brand.ts`, using its bundled font with no network.
- `app/apple-touch-icon.png/route.tsx`: a 180 x 180 home screen icon, because Safari and iOS skip SVG icons.
- `app/icon.svg`: the JQ monogram. The icon links are set in the layout with the base path, since metadata icons ignore `metadataBase`.
- `app/sitemap.ts`: home plus published posts only, with `lastmod`. `app/robots.ts`: allow all, plus the Sitemap line. Both `force-static`.
- `app/not-found.tsx`, exported as `404.html`.

**Verify** (three read only verifiers: per page metadata; sitemap, robots and drafts; regressions and docs). Fixed:
- **Medium:** the stock Next.js `favicon.ico` still shipped and was linked ahead of the JQ icon. Deleting is not allowed tonight, so it was moved, with the five scaffold SVGs, into the git ignored `owner-leftovers/` folder. Git history still has it. The export test now fails if `favicon.ico` ships.
- **Low:**
  - The home description now uses the tagline, as the spec's value table says. The extra description text, which mentioned "stats", is removed.
  - The 404 and coming-soon pages no longer carry account buttons, which would have needed new `post_slug` values the spec does not define.
  - The 404 card titles now match the page title.
  - The card image no longer asks for bold weights the bundled font lacks.
  - Tests now also check: twitter description, published time equal to the post date, home `lastmod`, a non-vacuous 404 check, icon links on every page, and the icon colours matching the brand.
  - The docs are updated: architecture, UI registry, library docs, owner question 2.

**Tests**
- Lint: 0.
- Typecheck: pass.
- `npm test`: unit 75/75; bad content build 1/1; production, base path fixture and drafts exports 20/20 each.

**Not done or limits**
- Under the D6 fallback (a project path), `robots.txt` is not at the domain root, so the sitemap must be submitted in Search Console by hand (spec note).
- The live card previews need the deployed site (M6 or later).

### 03:25 M4 done: PostHog click counting (local commit)
**What was built**
- `posthog-js` 1.457.12.
- `lib/analytics.ts`, pure and unit tested:
  - `startAnalytics()` is the key gate. With no `NEXT_PUBLIC_POSTHOG_KEY` it returns at once: `posthog-js` is never imported, no listener is added, nothing is sent (AC-10). With a key it loads `posthog-js` once, starts it, and counts clicks.
  - `captureOutboundClick()` sends exactly `outbound_click { platform, post_slug }`, and only for `youtube`, `facebook` or `x` and a plain slug.
  - One delegated listener catches left, keyboard, modifier and middle clicks on any `a[data-platform][data-post-slug]`. Clicks made while PostHog loads wait in a short queue.
- `components/Analytics.tsx`, in the layout, only hands the build's key and host, `document` and `() => import("posthog-js")` to `startAnalytics()`.
- Turbopack puts `posthog-js` in its own lazy chunk of about 390 KB that no page names.
- `next.config.ts`, when a key is set: it refuses a bad `NEXT_PUBLIC_POSTHOG_HOST` and warns when none is set (then uses `https://us.i.posthog.com`). It never prints the key.
- PostHog settings are the spec's six, plus everything else switched off (see owner question 4).
- No key was used or invented. The key set path is tested only with a stand in client.

**Verify** (three read only verifiers, then a second pass on the fixes). Fixed:
- **Medium:** ad click ids (`fbclid` from Facebook links, `gclid` and others) would have reached PostHog in page URLs and campaign properties. The fix:
  - `mask_personal_data_properties: true` masks them in page URLs.
  - `save_campaign_params: false` stops the per event campaign properties.
- **Medium (second pass):** PostHog does not mask referrers, so a landing address with `?fbclid=` could travel on as the next page's referrer. Fixed two ways:
  - every page now sends `<meta name="referrer" content="strict-origin">` (origin only);
  - a `before_send` step cuts every referrer property to origin and path.
- **Low:** the landing page view was lost if the reader moved to another page before the lazy chunk arrived. It is now sent once, with origin and path only.
- **Low:** the key gate test could pass with the gate removed. The gate now lives in `startAnalytics()` and is tested by behaviour; a mutation run confirms the test fails without it.
- **Low:** stopping while loading (React runs effects twice in development) could still start PostHog. It now cancels.
- **Low:** the options test now pins the whole settings object. The source scan now also covers root files, bracket and destructured `identify`, `$set` and `bootstrap`.
- **Rejected:** reserving the slug `home`. The spec fixes `home` as the home page value, and events still differ by `$pathname`.

**Tests**
- Lint: 0.
- Typecheck: pass.
- `npm test`: unit 96/96; bad content build 1/1; production, base path fixture and drafts exports 25/25 each.
- Mutation runs: a static `posthog-js` import fails the first load checks; a missing key gate fails two unit tests; a missing cancel fails one.

**Not done or limits**
- The live check (AC-4 events seen in the owner's project, AC-8 key through the env agent) waits for the owner's key and region (M8).
- Known limit: a recovered landing page view takes the title of the page the reader moved to, and PostHog's next page view reports a near zero duration for it. The counts are right.
- Each full page load is a new anonymous visitor (memory persistence, no cookies), as logged in question 4.

### 03:47 M5 done: desktop 3D hero and GSAP motion (local commit)
**What was built**
- Packages: `three` 0.187.0, `gsap` 3.15.1, `@gsap/react` 2.1.2 (`@types/three` for the typecheck).
- **3D hero** (`components/hero3d/`):
  - The gate `Hero3D.tsx` checks one media query (wider than 1024 px and no reduced motion) and a throwaway WebGL probe. Only then does it `import()` the scene.
  - A media change that stops matching stops the scene. Context loss, a blocked chunk or any error stops it for the visit.
  - `scene.ts` uses only lesson 1 to 33 pieces: `Scene`, `PerspectiveCamera`, `WebGLRenderer`, `Mesh`, `SphereGeometry`, `TorusGeometry`, `MeshLambertMaterial`, `AmbientLight`, `SpotLight`.
  - The ball is `accent`, the ring is `accent-soft`, and the ambient light is `foreground`, all from `lib/brand.ts`. It turns slowly and bobs.
  - Pixel ratio is capped at 2. It pauses when the tab is hidden or the hero is off screen.
  - On stop it frees everything and releases the WebGL context. The canvas sits in an empty, `aria-hidden`, `pointer-events-none` box behind the hero text.
- **GSAP** (`components/motion/`):
  - Plugins are registered once in `gsap.ts`.
  - `HeroMotion` gives a light clip path reveal and the title word by word. The `h1` holds real `<span>`s, fully visible in the HTML.
  - `HeaderMotion` hides the sticky header while scrolling down and brings it back on any scroll up or keyboard focus.
  - All of it runs only inside `gsap.matchMedia("(prefers-reduced-motion: no-preference)")`.
- `lib/motion.ts` holds the pure rules (queries, WebGL probe, pixel ratio cap, title words, hide decision), unit tested.

**Verify** (three read only verifiers, then a second pass on the fixes; no browser here, so by reading the code and the gsap and three sources). Fixed:
- **Medium:** the hide on scroll trigger measured the page height once, so after a client navigation to a longer page the header could stay hidden. It now reacts to scroll direction directly (`ScrollTrigger.observe`), with no measured range.
- **Medium (second pass):** the header could hide while one of its links had keyboard focus (for example right after "Highlights" scrolls to the list). It never hides while focus is inside it now.
- **Low:** resizing cleared the canvas mid-loop, so the ball blinked out while the window was being resized. The scene now draws again on every resize. Stopping now also releases the WebGL context, so contexts never pile up.
- **Low:** the header tween is a single paused tween instead of a new one per scroll.
- **Low:** the tests now check:
  - that every GSAP call sits inside the reduced motion gate (brace matched, with a self test);
  - the real listener and observer wiring, the header wiring, and the order inside stop().
- **Low:** docs corrected, including the stale "GSAP off on phones" line in `AGENTS.md` and `ui-rules.md` (owner question 9).

**Tests**
- Lint: 0.
- Typecheck: pass.
- `npm test`: unit 107/107; bad content build 1/1; production, base path fixture and drafts exports 31/31 each.
- Export checks:
  - no first load script holds `three` (`WebGLRenderer`), and its lazy chunk is named by no page;
  - the hero HTML has the kicker, "JQ Sports" as two word spans, the tagline and three buttons;
  - the 3D box is empty and `aria-hidden`, and no page ships a canvas;
  - no inline `opacity:0`, `visibility:hidden` or `clip-path` anywhere.
- Mutation runs: a static import of the scene fails both first load checks and the source check; a tween outside the gate fails the gate check.

**Not done or limits**
- No browser on this machine: the ball's look and lighting, the motion feel, and phone and desktop layouts are unseen. Please look at the preview on a desktop wider than 1024 px, on a phone, and with reduced motion turned on.
- GSAP runs on phones (spec as written; owner question 9).

### 03:50 M6 to M8: blocked on the owner (not started, by the hard limits)
- **M6** (GitHub repo, branch protection, Pages source, repository variable `SITE_URL`): needs the owner's GitHub organization and a remote. Tonight allows no repo, remote, push or deploy. The workflow file is written and has never run.
- **M7** (first real post and bio texts): needs the owner's pick of a real `@jqsportsent` video and their own words (question 7).
- **M8** (live verify and merge): needs M6, M7 and the PostHog key and region through the env agent (AC-4, AC-8 live parts).

## Owner answers (2026-12-07, relayed by the auditor Claude)

1. Blog address: the free organization `jqsports` now exists (https://github.com/jqsports). `SITE_URL` is `https://jqsports.github.io`, so the repository must be named `jqsports.github.io` (an organization site serves at the root only from that name).
2. Colours: keep dark with the orange accent.
3. Drafts: keep the safe choice.
4. PostHog: the owner already has an account; region US (owner, 2026-12-07), so NEXT_PUBLIC_POSTHOG_HOST is https://us.i.posthog.com. Keep the private settings (no cookies, no replay, no heat maps); turn on "discard client IP data" in the project.
5. Name and tagline: keep.
6. Home page `post_slug` "home": keep.
7. Sample post video: the first post uses the first video the owner uploads under the new plan (not an existing upload); M7 waits for that upload. The draft sample stays a draft until then.
8. AC-8 reading (public project key in pages, entering only through the env agent): accepted.
9. Phone motion: no preference, so keep the spec (light motion on phones, nothing under reduced motion).
