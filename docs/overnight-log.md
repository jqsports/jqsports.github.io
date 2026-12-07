# Overnight log: JQ Sports blog, slice 1 (M1 to M5)

<!-- SUMMARY: written at the end of the run, above this line's section. -->

## Questions for the owner (each has the safe choice already used)

1. **Blog address.** The default `SITE_URL` is `https://jqsports.github.io` (D6), but the `jqsports` organization does not exist yet and could be taken. *Safe choice used:* the export uses that default, and the Pages workflow refuses to deploy unless the repository variable `SITE_URL` is set, so a deploy can never ship an unconfirmed address. If you use the D6 fallback, set `SITE_URL` to `https://<your user>.github.io/jq-sports`; the build moves every page under that path (tested).
2. **Brand colours.** Spec 0029 says "a team colour ball" but names no team or brand colour. *Safe choice used:* a dark background with one orange accent, kept in `app/globals.css` (the M5 3D hero reads the same values from `lib/brand.ts`), easy to change. Which colours should JQ Sports use?
3. **Draft posts.** START-HERE asks for the sample post to carry `draft: true`. *Safe choice used:* a draft never reaches the real export (not listed, no page, not in the sitemap). Setting `SHOW_DRAFTS=1` includes it for a local preview only, with a "Draft" label and a `noindex` tag. Tonight's preview on 127.0.0.1:5180 is built that way so you can see the sample.
4. **PostHog privacy settings.** *Safe choice used:* no cookies (memory persistence), no autocapture, no session recording or heat maps, Do Not Track respected, no identify. The cost: every full page load counts as a new anonymous visitor, so "unique visitors" runs high; the button click counts are exact. Do you want session replay or heat maps (the TanStack course switches them on), or keep them off? Also: which region is your PostHog project in (US or EU host), and can "discard client IP data" be turned on in the project?
5. **Site name and tagline.** *Safe choice used:* "JQ Sports" and "NBA and NFL highlights with the take behind the play", title pattern "<page> | JQ Sports". Change them in `lib/site.ts`.
6. **Home page clicks.** A button click on the home page has no post, so `post_slug` is sent as `home`. Fine?
7. **Sample post.** No `@jqsportsent` video id is in the vault (the Muse notes list counts only), so the draft sample uses the fake id `PLACEHOLDER` and makes no sports claims. M7 needs your pick of a real video and your words.
8. **AC-8 and the PostHog key in pages.** AC-8 says no key value appears "in the repo, chat, logs or pages". A PostHog *project* key (`phc_…`) is public and write only by design, and a browser analytics build must carry it in its JavaScript, so it will appear in the live pages once you add it. *Safe choice used:* the key still only enters through the env agent into the repo's Actions secrets, never the repo, chat or logs. The export check allows exactly that one configured project key and fails on anything else (personal `phx_` keys, other tokens). Is reading AC-8's "pages" this way all right with you?

## Run log (Central time, newest last)

### 02:20 Start
- Read START-HERE.md, spec 0029, Ghost AI's approved map spec, the design brief, the website build and design map playbooks, and the Agent OS Live AGENTS.md rules.
- The vault Muse notes name the channel `@jqsportsent` and view counts but no video id, so the sample post uses a clearly fake id (`PLACEHOLDER`, 11 characters) and makes no sports claims.
- Account links from the owner (02:15): YouTube `https://www.youtube.com/@jqsportsent`, Facebook `https://www.facebook.com/jqsports`, X `https://x.com/jqsortsfinals`. No other address is used.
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
