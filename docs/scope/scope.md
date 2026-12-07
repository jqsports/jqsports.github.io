# Scope: JQ Sports blog (jq-sports-blog)

The JQ Sports blog is the home base of the JQ Sports growth flywheel (feature 52, spec 0029). It shows highlight posts with the embedded YouTube video and sends sports fans on to YouTube `@jqsportsent` first, then Facebook and X, and counts which button they click.

**Build approach:** Tracer Bullet (one thin, real thread through repo, build, export, content, analytics and 3D first; each milestone thickens one strand).
**Workflow:** Beta (after `/develop`, `/check verify`, then the tests for that milestone). Spec 0029 adds one fresh model `/check review` at the end of slice 1 (M8), with a cap of 2 reviews, fixing High only (R08).

_These are recommendations to keep your build orderly, not requirements. Spec 0029 and Ghost AI's approved map already settle every load bearing decision (D1 to D7), so the project spec only records them. You decide when a feature is `done`._

## At a glance

| # | Feature | Phase | Status |
|---|---------|-------|--------|
| 1 | Stack, scaffold and static export (M1) | Foundation | done |
| 2 | Context files and coding standards (M1) | Foundation | done |
| 3 | Posts, account links and pages (M2) | Slice 1 | done |
| 4 | Metadata, sitemap and robots (M3) | Slice 1 | done |
| 5 | PostHog click counting (M4) | Slice 1 | done (live check waits for the key) |
| 6 | Desktop 3D hero and GSAP motion (M5) | Slice 1 | done (seen in a browser: owner) |
| 7 | Publish gate (M6) | Slice 1 | planned |
| 8 | First real post and bio texts (M7) | Slice 1 | planned |
| 9 | Verify, review and sync slice 1 (M8) | Slice 1 | planned |

## Foundations

### 1. Stack, scaffold and static export (M1) · done
Next.js with TypeScript, Tailwind and the App Router, exported to plain files for GitHub Pages, with the base path read from `SITE_URL`.
**Done when:** `npm run build` writes a static export to `out/`, the base path follows `SITE_URL`, and a Pages workflow file exists but is not run (no remote tonight).
- [x] Decide the stack (spec): `/architect stack, scaffold and static export`
- [x] Build it: `/develop stack, scaffold and static export`
   - [x] Scaffold, static export config, `SITE_URL` base path (AC-1 local, AC-11)
   - [x] Placeholder page, `npm test` over the real export, Pages workflow written not run (AC-1 local, AC-8 local)
- [x] Verify it: `/check verify stack, scaffold and static export` (3 read only verifiers; findings fixed, see the overnight log)
- [x] Test it: `/test stack, scaffold and static export` (unit 11, export 7, base path 7; mutation checked)
Spec [0001](../specs/0001-jq-sports-blog-slice-1.md) · code in `next.config.ts`, `lib/site-url.ts`, `lib/site.ts`, `app/`, `.github/workflows/pages.yml`

### 2. Context files and coding standards (M1) · done
AGENTS.md, a thin CLAUDE.md and the 9 context files, written from the real scaffold so every later milestone follows them.
**Done when:** the 9 files in `context/` match the real project, and `npm test` runs the unit and export checks.
- [x] Capture conventions and tooling: `/audit` (written by hand in M1 from the real scaffold; checked by the M1 verify)
Code in `AGENTS.md`, `CLAUDE.md`, `context/`

## Slice 1: the blog hub

### 3. Posts, account links and pages (M2) · done
Markdown post files, one `content/links.json` in D4 order, the post list, each post page with its YouTube video, and the account buttons.
**Done when:** `/` lists posts newest first; each `/posts/<slug>/` shows title, date, the video, the words and the buttons in D4 order; a post without `youtubeId` or 80 words fails the build.
- [x] Design it (spec): `/architect posts, account links and pages`
- [x] Build it: `/develop posts, account links and pages`
   - [x] Links file and its check (AC-2, AC-13)
   - [x] Post files: parse, validate, drafts (AC-2, AC-9, AC-12)
   - [x] Post list, post page, embed, buttons, styling (AC-2, AC-13)
- [x] Verify it: `/check verify posts, account links and pages` (3 read only verifiers; findings fixed, see the overnight log)
- [x] Test it: `/test posts, account links and pages` (unit 70, bad content build 1, three exports 14 each; mutation checked)
Spec [0001](../specs/0001-jq-sports-blog-slice-1.md) · code in `content/`, `lib/links.ts`, `lib/posts.ts`, `lib/content.ts`, `components/`, `app/page.tsx`, `app/posts/`

### 4. Metadata, sitemap and robots (M3) · done
Every page carries a title, description, Open Graph and Twitter card; the export has a sitemap and a robots file.
**Done when:** every exported page has the tags, and the sitemap lists every published post.
- [x] Build it: `/develop metadata, sitemap and robots`
- [x] Verify it: `/check verify metadata, sitemap and robots` (3 read only verifiers; findings fixed, see the overnight log)
- [x] Test it: `/test metadata, sitemap and robots` (unit 75, three exports 20 each)
Spec [0001](../specs/0001-jq-sports-blog-slice-1.md) · code in `lib/metadata.ts`, `lib/brand.ts`, `app/layout.tsx`, `app/sitemap.ts`, `app/robots.ts`, `app/og.png/`, `app/apple-touch-icon.png/`, `app/icon.svg`, `app/not-found.tsx`

### 5. PostHog click counting (M4) · done (live check waits for the key)
Page views and an `outbound_click` event with `platform` and `post_slug`, in the browser only, with no personal data. With no key set, it does nothing.
**Done when:** each account button sends one `outbound_click` with the right values when a key is set; with no key, nothing loads or sends.
- [x] Design it (spec): `/architect PostHog click counting`
- [x] Build it: `/develop PostHog click counting`
   - [x] Key guarded provider with lazy `posthog-js` (AC-4, AC-10)
   - [x] `outbound_click` capture on every button, no personal data (AC-4, AC-8)
- [x] Verify it: `/check verify PostHog click counting` (3 read only verifiers plus a re-check of the fixes; see the overnight log)
- [x] Test it: `/test PostHog click counting` (unit 94 with a stand in client, three exports 24 each). The live event check (AC-4, AC-8 live part) needs the owner's key: M8.
Spec [0001](../specs/0001-jq-sports-blog-slice-1.md) · code in `lib/analytics.ts`, `components/Analytics.tsx`, `app/layout.tsx`, `next.config.ts`

### 6. Desktop 3D hero and GSAP motion (M5) · done (seen in a browser: owner)
A turning team colour ball with a ring, built only from Three.js lessons 1 to 33, on desktop only; GSAP title and nav motion. Phones and reduced motion get the full flat page.
**Done when:** `three` loads only on desktop wider than 1024 px without reduced motion, the flat hero stays in the HTML, and motion turns off under reduced motion.
- [x] Design it (spec): `/architect desktop 3D hero and GSAP motion`
- [x] Build it: `/develop desktop 3D hero and GSAP motion`
   - [x] Desktop gate and lazy Three.js hero with full fallback (AC-5)
   - [x] GSAP title, nav and hero reveal, off under reduced motion (AC-5)
- [x] Verify it: `/check verify desktop 3D hero and GSAP motion` (3 read only verifiers plus a re-check of the fixes; no browser here, so by code and library source)
- [x] Test it: `/test desktop 3D hero and GSAP motion` (unit 107, three exports 31 each). A look in a real desktop and phone browser is for the owner (the preview on 127.0.0.1:5180).
Spec [0001](../specs/0001-jq-sports-blog-slice-1.md) · code in `lib/motion.ts`, `components/hero3d/`, `components/motion/`, `components/SiteHeader.tsx`, `app/page.tsx`

### 7. Publish gate (M6)
Branch protection on `main`, no merge right for agent tokens, so a merged pull request is the only way to publish.
**Done when:** an agent pull request cannot merge (needs the owner's GitHub organization first).
- [ ] Build it: `/develop publish gate`

### 8. First real post and bio texts (M7)
One real `@jqsportsent` video with the owner's own words, plus the exact bio and description text handed to the owner.
**Done when:** the post is live after the owner merges it, and the owner has the bio texts (no agent edits a profile).
- [ ] Build it: `/develop first real post and bio texts`

### 9. Verify, review and sync slice 1 (M8)
The whole slice checked against AC-1 to AC-8, one fresh model review, the owner's merge, then `/sync` and the playbook rows.
**Done when:** AC-1 to AC-8 are verified and the owner accepts slice 1.
- [ ] Verify it: `/check verify slice 1`

## Deferred
Later slices from spec 0029, each with its own spec amendment and owner approval.
- **S2 nightly audit and the Jarvis loop**: 21:00 Central audit, `jq-sports-snapshot/v0` · needs a decision
- **S3 drafts from one script**: post pull request, tweet and Facebook text · needs a decision
- **S3b video from the script**: cloned voiceover to the existing uploader · needs a decision
- **S4 Facebook and YouTube numbers**: read only connections after the owner signs in · needs a decision
- **S5 email list**: a free newsletter sign up · needs a decision
- **S6 the JQ Sports Hermes agent**: hired paused, canary first · needs a decision

## Legend

**The decision box.** Every feature carries exactly one box whose label ends with `(spec)`. Skills find it by that suffix.

- **Next step** = the first unticked box (always a command or a tracked milestone).
- **needs a decision** = run `/architect` first; otherwise straight to `/develop` (or `/audit` for standards and tooling).
- **Atomic build tasks live in the spec's `## Build plan`, not here.**
- **Status** `planned` → `in-progress` → `done`, plus `existing` and `dropped`.
- **Workflow** Beta: `/check verify` then the tests after each `/develop`.
- **Pointer line** (`spec <n> · code in <path>`): the spec link added by `/architect`, the code path by `/develop`.
