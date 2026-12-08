# 0001. JQ Sports blog, slice 1: a static Next.js hub on GitHub Pages

**Date**: 2026-12-07
**Status**: In Progress

## Summary

This spec records how the JQ Sports blog (slice 1 of feature 52) is built. It is a Next.js site exported to plain files (a static export, no server) for free hosting on GitHub Pages, with posts written as Markdown files, one list of account links in the owner's D4 order, PostHog click counting in the browser, and a desktop only 3D hero. Every load bearing choice was already made by the owner in spec 0029 (decisions D1 to D7) and in Ghost AI's approved map; this spec only writes them down for the build, plus the few small calls the build needs, each logged for the owner in `docs/overnight-log.md`.

## Context

The owner wants the four JQ Sports accounts (this blog, YouTube `@jqsportsent`, the Facebook page `jqsports`, X `@jqsportsfinals`) to work as a flywheel: each one sends fans on to the next, and YouTube comes first because YouTube monetization is the first finish line. The blog is the home base. It has to catch fans from search, show each highlight video, and send people to subscribe and follow, while counting which button they click so the nightly audit (a later slice) can say which link works.

The forces: everything must be free (R06, R08); nothing goes public without the owner's approval, which here means the owner merging a pull request (R05, P12); the desktop version must carry a vanilla Three.js layer that phones never get (R03); keys reach the build only through the env agent, as names in files and never values (R07, P09); and the build follows the JS Mastery courses in the Bookify library, mapped first by Ghost AI (spec 0028). Tonight's run is private and local: no GitHub repo, no push, no Pages deploy, no sign up, no key.

The governing contract is spec 0029 in the Agent OS Live vault (`docs/specs/0029-jq-sports-growth-flywheel.md`), with Ghost AI's approved map spec (`Agentic OS/Agents/Ghost AI/2026-12-07 0805 Technical Specification JQ Sports Growth Flywheel`). Its acceptance criteria AC-1 to AC-8 are copied below unchanged; AC-9 to AC-13 make edge cases from 0029's "Key invariants" and tonight's START-HERE checkable.

## Requirements

**User stories**:
- As the owner, I want a JQ Sports blog where every highlight post sends fans to subscribe on YouTube, Facebook and X, so each account grows the others.
- As the owner, I want to see which account button people click, so the nightly audit can tell me which link works.
- As the owner, I want nothing to go public until I merge it, and nothing to cost money or use a key without my word.
- As a sports fan, I want to watch the highlight and read the take on one fast page that works on my phone.

**Acceptance criteria** (AC-1 to AC-8 verbatim from spec 0029):
- **AC-1**: The blog is live on a free address from its own public repo, built with Next.js (App Router, TypeScript, Tailwind) as a static export, deployed by GitHub Pages from the repo's main branch.
- **AC-2**: The home page lists posts newest first; each post has its own page with title, date, the embedded YouTube video, the owner's own words, and "Subscribe on YouTube", "Follow on Facebook", "Follow on X" buttons ordered by the D4 link map.
- **AC-3**: Every page has a title, description, Open Graph and Twitter card, and the site has a sitemap and robots file (per `the-ultimate-next-js-course/35-02`, `35-03`, `tanstack-pro-course/06-03`).
- **AC-4**: PostHog records a page view for each visit and an `outbound_click` event with `platform` (youtube, facebook, x) and `post_slug` for each account button; the events are seen live in the owner's PostHog project; no personal data is sent (no identify, no names, no emails).
- **AC-5**: The desktop version carries a lazy loaded vanilla Three.js layer built only from lessons the owner has reached (up to `vanilla-three-js-course/06-05-spotlight.md`); phones and `prefers-reduced-motion` get the full flat page; the page works with the 3D layer failing or blocked (R03).
- **AC-6**: A new post becomes public only when the owner approves its pull request and it is merged; there is no other way to publish.
- **AC-7**: The first real post (one existing `@jqsportsent` video, with the owner's words) is live, and the exact bio and description text pointing to the blog is handed to the owner, who changes each account himself (or approves each change); no agent edits a profile.
- **AC-8**: The PostHog project key reaches the build only through the env agent (`scripts/env-agent.ps1`) into the repo's Actions settings; no key value appears in the repo, chat, logs or pages.
- **AC-9**: A post marked `draft: true` never reaches the production export (not in the list, no page, not in the sitemap). With `SHOW_DRAFTS=1` (local preview only) it shows with a visible "Draft" label and a `noindex` robots tag, and still stays out of the sitemap.
- **AC-10**: With no PostHog key set, analytics is a no op: no PostHog code runs, no request leaves the page, and the buttons still work as plain links.
- **AC-11**: The base path and every absolute address (canonical, Open Graph, sitemap, robots) come from `SITE_URL`; with `SITE_URL` unset the default is `https://jqsports.github.io` (base path empty), and a `SITE_URL` with a path (the D6 fallback, for example `https://<user>.github.io/jq-sports`) moves every page and asset under that path.
- **AC-12**: A post with a missing required field, a `youtubeId` that is not 11 characters of `A-Z a-z 0-9 _ -`, a `description` of 160 characters or more, a `date` that is not a real `YYYY-MM-DD` day, a `league` outside NBA, NFL, other, a duplicate `slug`, or a body under 80 words stops the build with a message naming the file and the problem.
- **AC-13**: Account buttons and their order come only from `content/links.json`; every URL in it is one the owner gave (YouTube `https://www.youtube.com/@jqsportsent`, Facebook `https://www.facebook.com/profile.php?id=61595047721213`, X `https://x.com/jqsportsfinals`); each opens in a new tab with `rel="noopener noreferrer"`.

Tonight covers milestones M1 to M5. AC-1 (live part), AC-6, AC-7 and the live part of AC-4 and AC-8 need the owner's GitHub organization, a PostHog key and a real post, so tonight they are verified only as far as the local export can show (see `## Build plan`).

## Options considered

The owner chose among these in spec 0029 (Options 1 to 4) on 2026-12-07; they are recorded here, not weighed again.

### Option 1: Own Next.js blog, static export on GitHub Pages

Our own Next.js site, Markdown post files in the repo, exported to plain files and hosted free on GitHub Pages.

**Pros**:
- Free, follows the JS Mastery courses, approval is a merge (a gate that already exists), the R03 3D layer fits, agents can draft posts as files.

**Cons**:
- No server, so no PostHog proxy and no server routes; GitHub Pages is not taught in the courses; the free address is a `github.io` one until a domain is bought.

### Option 2: Next.js on Vercel

The courses' own deploy target (`the-ultimate-next-js-course/38-01-deploy-on-vercel.md`).

**Pros**:
- Exactly the course flow, server features available.

**Cons**:
- Vercel's free plan is meant for non commercial use; a monetized blog likely needs the paid plan, which R06 stops.

### Option 3: Sanity as the content store

Taught in `next-js-15-crash-course-build-deploy-a-full-stack-production-app/01-08` to `01-15`.

**Pros**:
- An editor screen for the owner, the JS Mastery content pattern.

**Cons**:
- Another account and a write token for agents; publishing would skip the pull request gate unless rebuilt around it.

### Option 4: A hosted blog (Substack, Beehiiv, Medium)

**Pros**:
- Built in email subscribers, no build.

**Cons**:
- Not the JS Mastery way, no 3D layer, no pull request gate for agent drafts, less control over links and analytics.

## Decision

**Chosen option**: Option 1: own Next.js blog, static export on GitHub Pages.

A Next.js App Router site in TypeScript and Tailwind, exported with `output: 'export'`, posts as Markdown files rendered with `markdown-it`, account buttons from one `content/links.json`, PostHog in the browser only, a lazy desktop Three.js hero and GSAP motion, deployed by a GitHub Pages workflow on merge to `main`.

**Implementation skills**: the nine JS Mastery workflow skills (`scope`, `architect`, `develop`, `check`, `test`, `audit`, `debug`, `document`, `sync`, installed globally in `~/.claude/skills/`). No community skills apply.

## Rationale

YouTube is where the money is, so the blog's job is to catch fans and send them to YouTube, and to hold the links that make every account point at the others. A static site is the cheapest thing that does that: it costs nothing on GitHub Pages (R06), and it keeps the owner's approval where it already lives, a merged pull request (R05, P12). Markdown files beat Sanity for now because an agent can write a post as a file in a pull request, which fits "agents draft, the owner approves" without a new account or token (R07).

PostHog goes in the browser only, because a static site has no server to proxy through, and it counts just two things the flywheel needs: visits, and which account button was clicked. The desktop 3D hero uses only the Three.js lessons the owner has reached (1 to 33), so the owner can read and own every line; it loads last and only on desktop, so phones stay fast and flat (R03).

Small calls the build needs that 0029 does not spell out were made by the safest rule (no outside contact, nothing public, easy to change later) and each is logged as a question in `docs/overnight-log.md`: how drafts behave, the default `SITE_URL`, the brand colours, the privacy embed host, the PostHog settings, and the parser library.

## Feature design

**Data model sketch** (files in the repo, no database):

`content/posts/<YYYY-MM-DD>-<slug>.md`, one file per post, front matter plus a Markdown body:

| Field | Type | Required | Rule |
|---|---|---|---|
| `title` | string | yes | not empty |
| `date` | string `YYYY-MM-DD` | yes | a real calendar day, a Central date, shown as written (no timezone shift) |
| `slug` | string | yes | lowercase `a-z 0-9` and single hyphens; unique across all posts; the page address `/posts/<slug>/` |
| `youtubeId` | string | yes | exactly 11 characters of `A-Z a-z 0-9 _ -` |
| `description` | string | yes | under 160 characters; used for the meta description and cards |
| `league` | `NBA` · `NFL` · `other` | yes | one of the three |
| `tags` | list of strings | no | defaults to an empty list |
| `draftBy` | string | yes | agent name or `owner` |
| `draft` | boolean | no | defaults to `false`; `true` keeps the post out of the production export (AC-9) |
| body | Markdown | yes | at least 80 words, the owner's or the drafting agent's own words (R14) |

`content/links.json`, the single source for every account button, an ordered list of `{ "platform", "label", "url", "order" }`:

| order | platform | label | url |
|---|---|---|---|
| 1 | `youtube` | Subscribe on YouTube | `https://www.youtube.com/@jqsportsent` |
| 2 | `blog` | JQ Sports blog | the `SITE_URL` (used for bios, never shown as a button on the blog itself) |
| 3 | `facebook` | Follow on Facebook | `https://www.facebook.com/profile.php?id=61595047721213` |
| 4 | `x` | Follow on X | `https://x.com/jqsportsfinals` |

The blog entry carries `"url": "SITE_URL"`, a marker the loader replaces with the configured address. Platforms that render as buttons: `youtube`, `facebook`, `x`, sorted by `order`.

**State transitions** (post lifecycle, from 0029): drafted (pull request open, or `draft: true` in a file) → approved (owner approves the pull request) → published (merged, Pages deploy passes, `draft` absent or `false`) → measured (PostHog events, nightly audit). Denied means the pull request is closed with a comment. Editing an approved post needs a fresh approval.

**API surface** (static pages and browser events; there is no server):

| Endpoint | Method | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `/` | GET (static file) | none | post list newest first, account buttons, desktop 3D hero | public | none at runtime; bad content fails the build (AC-12) |
| `/posts/<slug>/` | GET (static file) | `slug` from the file | title, date, video embed, body, account buttons | public | unknown slug is the Pages 404 page |
| `/sitemap.xml` | GET (static file) | published posts | every public page with `SITE_URL` addresses | public | none |
| `/robots.txt` | GET (static file) | `SITE_URL` | allow all, sitemap address | public | none |
| PostHog `$pageview` | browser to PostHog | page address | one event per page view | public project key | no key set: nothing sent (AC-10) |
| PostHog `outbound_click` | browser to PostHog | `platform`, `post_slug` | one event per account button click | public project key | no key set: nothing sent |
| GitHub pull request | owner action | a post file | merge publishes | owner only (branch protection, M6) | agent merge refused |

**Value sourcing**:

| Action | Value produced / displayed | Source |
|---|---|---|
| Post list | order | `date` front matter, newest first; ties broken by `slug` A to Z |
| Post list and page | date text | `date` front matter, formatted as a calendar date with no timezone shift (Central date as written) |
| Post page | video | `youtubeId` front matter, embedded from `https://www.youtube-nocookie.com/embed/<youtubeId>` (privacy enhanced host, sets no cookies before play) |
| Post page | body HTML | Markdown body through `markdown-it` with raw HTML switched off |
| Buttons | label, URL, order | `content/links.json` (D4) |
| Buttons on `/` | `post_slug` in the click event | the fixed value `home` (there is no post on the home page) |
| Metadata | canonical, Open Graph and sitemap addresses | `SITE_URL` build setting (AC-11), default `https://jqsports.github.io` |
| Metadata | base path | the path part of `SITE_URL` (empty for an org page) |
| Metadata | page title and description | site name and tagline in `lib/site.ts` for `/`; `title` and `description` front matter for posts |
| Metadata | Open Graph image | post: the YouTube thumbnail `https://i.ytimg.com/vi/<youtubeId>/hqdefault.jpg`; `/`: an image built at export from the site name and colours |
| PostHog | project key, host | `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST` (read at build; host defaults to `https://us.i.posthog.com` only when a key is set; region confirmed by the owner) |
| PostHog | `platform` | the link's `platform` in `content/links.json` |
| Drafts | shown or not | `draft` front matter plus `SHOW_DRAFTS=1` at build time (local preview only) |
| 3D hero | colours | brand tokens in `app/globals.css` and `lib/brand.ts` (one place) |
| 3D hero | run or not | browser checks at runtime: width over 1024 px, WebGL available, no `prefers-reduced-motion` |

**Key invariants**:
- No agent can publish: only a merge to `main` deploys (branch protection in M6), and the Pages workflow deploys only on push to `main`.
- No personal data in analytics: no `identify`, no autocapture of form fields, no session recording, PostHog memory persistence (no cookies).
- A post with bad front matter or fewer than 80 words fails `npm run build` (AC-12).
- Every account URL comes from `content/links.json`; components never hard code one (AC-13).
- The site works with JavaScript off, except analytics and the 3D layer; the flat hero is always in the HTML.
- `three` is never in the first JavaScript chunk; it loads with a dynamic `import()` only after the desktop checks pass.
- No key value in the repo: only key names appear, and `.env*` files are ignored by git.

**Security model**: a public site with no logins, no forms and no user input in slice 1. Every visitor may read every published page. The PostHog project key is a public, write only key by design, but it still enters only through the env agent (R07). Post bodies render with raw HTML off, so a draft cannot inject script. Outbound links use `rel="noopener noreferrer"`. The repo will be public, so nothing private goes in it.

**Configuration required**:
- `SITE_URL`: the blog address (D6); sets the base path and every absolute address. Default `https://jqsports.github.io`.
- `NEXT_PUBLIC_POSTHOG_KEY`: the PostHog project key (env agent into the repo's Actions settings). Unset tonight, so analytics is off.
- `NEXT_PUBLIC_POSTHOG_HOST`: the PostHog region host (owner's project region).
- `SHOW_DRAFTS`: `1` includes draft posts for a local preview build only; never set in the Pages workflow.

**Critical test scenarios** (each maps to an AC):
- Happy path: the build exports `/`, every published post page, the sitemap and robots; buttons render in D4 order, verifies **AC-1** (local part), **AC-2**, **AC-13**
- Metadata: every exported page has title, description, canonical, Open Graph and Twitter tags; the sitemap lists every published post and no draft, verifies **AC-3**, **AC-9**
- Bad content: each invalid front matter case and a 79 word body stop the build with the file named, verifies **AC-12**
- Drafts: a `draft: true` post is absent from the production export and present with a Draft label and `noindex` when `SHOW_DRAFTS=1`, verifies **AC-9**
- Analytics: with no key, the export sends nothing and never starts PostHog; a unit test with a stand in client (no key value of any kind) shows a button click sends exactly one `outbound_click` with the right `platform` and `post_slug`, and the code has no `identify` call; the live event check waits for the owner's key, verifies **AC-4**, **AC-10**
- Base path: a build with a `SITE_URL` that has a path puts every link and asset under it, verifies **AC-11**
- Phone and reduced motion: no WebGL canvas and no `three` chunk loads; with WebGL blocked on desktop the flat hero stays, verifies **AC-5**
- Secrets: a search of the repo and the export finds no key value, verifies **AC-8** (local part)
- Publish gate: an agent pull request cannot merge, verifies **AC-6** (M6, needs the repo)

### Build decisions settled at capture (from the cross check, 2026-12-07)

A read only cross check on another model (two critics: decision completeness and soundness) found build mechanics this spec had left open. None changes an owner decision; each is the safe engineering call, and the two that touch the owner are logged as questions in `docs/overnight-log.md`.

- **Next.js 16.5 static export rules** (bundled docs `node_modules/next/dist/docs/app/guides/static-exports.md`): `cacheComponents` and `partialPrefetching` stay off; `app/sitemap.ts`, `app/robots.ts` and any image route export `dynamic = 'force-static'`; `/posts/[slug]` exports `dynamicParams = false` and awaits `params`.
- **One reader of `SITE_URL`**: `lib/site-url.ts` validates it (http or https only, no query or hash, trailing slash removed; anything else stops the build) and gives the base path. `next.config.ts` passes `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_BASE_PATH` to the client. Metadata uses `metadataBase` with relative paths; any raw asset path goes through a `withBase()` helper. The AC-11 test builds twice (no `SITE_URL`, and `https://example.github.io/jq-sports`) and scans the whole export for root paths missing the prefix. `robots.txt` only counts at a root domain, so under the D6 fallback the sitemap goes to Search Console by hand.
- **One draft filter**: `lib/posts.ts` validates every file, drafts included, then `getAllPosts({ includeDrafts })` filters. The list and `generateStaticParams` pass `includeDrafts = SHOW_DRAFTS === "1"`; the sitemap always passes `false`. Slug uniqueness counts drafts. With no published post, `/` shows an empty state ("First highlights coming soon") with the account buttons still there, and the build must still pass (tested on day one of M2).
- **Front matter parsing**: gray matter with `js-yaml` on its JSON schema, so an unquoted `2026-12-07` stays text and cannot roll over into a different day. All errors across all files are collected and thrown once, each naming its file. Values are trimmed; lengths count characters (`[...text].length`); the word count strips Markdown code, links and symbols, then splits on spaces. The file name must equal `<date>-<slug>.md`. Unknown fields are ignored. Files that are not `.md` are ignored. An empty folder is valid.
- **Showing a post**: the date is formatted from the string with a fixed month table ("December 7, 2026"), never through a `Date`, so no timezone shift. `markdown-it` runs with `html`, `linkify` and `typographer` off; links to other sites get `target="_blank"` and `rel="noopener noreferrer"`; an `h1` in a body becomes `h2` (the title is the page's only `h1`). The list card shows title, date, league and description. The post page shows league and tags when present. `draftBy` is never shown. The video is a 16:9 `iframe` with a `title`, `loading="lazy"`, from `youtube-nocookie.com`, with a plain "Watch on YouTube" link under it that works without JavaScript.
- **Links file check (AC-13)**: `content/links.json` may hold exactly four entries, `youtube`, `blog`, `facebook`, `x`, with the three owner given addresses compared as exact text and the literal `SITE_URL` marker for `blog`. Anything else stops the build. The button row leaves out `blog` and sorts the rest by `order`.
- **Site identity**: site name "JQ Sports", tagline "NBA and NFL highlights with the take behind the play", title template `%s | JQ Sports`, Twitter card `summary_large_image`. An `app/icon.svg` monogram drawn in code, an `app/not-found.tsx` (the export writes `404.html`). Fonts are a system font stack: no Google Fonts download at build and no font request at run time (tested). Brand colours: a dark background with one accent, kept in `app/globals.css` and `lib/brand.ts`; logged as an owner question.
- **Open Graph image**: the home image is `app/og.png/route.tsx` (`force-static`, `ImageResponse` from `next/og`, an explicit `.png` name so GitHub Pages serves the right type); root and post metadata set `openGraph.images` and `twitter.images` explicitly. Post pages use the YouTube thumbnail. The export test checks the image file exists and its address carries the base path exactly once.
- **PostHog (AC-4, AC-10)**: a client provider loads `posthog-js` with `import()` only when `NEXT_PUBLIC_POSTHOG_KEY` is a non empty value, so the no key export never loads or starts it. Settings: `capture_pageview: 'history_change'` (page views on client navigation; checked against the installed version, else a `usePathname` hook with no `useSearchParams`), `autocapture: false`, `disable_session_recording: true`, `persistence: 'memory'`, `person_profiles: 'identified_only'`, `respect_dnt: true`. When a key is set without `NEXT_PUBLIC_POSTHOG_HOST` the build warns and uses `https://us.i.posthog.com`. The click capture is a pure function that takes the capture call as input and refuses any platform other than `youtube`, `facebook`, `x`. Memory persistence means each full page load counts as a new anonymous visitor: the tradeoff for no cookies, logged for the owner.
- **Tests**: Node's built in runner with type stripping. Shared `lib/` files use only relative `.ts` imports and `import type`; `tsconfig` allows `.ts` import extensions. `npm test` runs the unit tests, builds, then checks the real `out/` folder. Node 24 is pinned (`engines`, `.nvmrc`, the workflow).
- **Pages workflow**: pull requests run build and tests; a push to `main` builds, uploads `out/` with `actions/upload-pages-artifact` and deploys with `actions/deploy-pages`. It fails with a clear message unless the repository variable `SITE_URL` is set, so a deploy can never ship the unconfirmed default address. `SITE_URL` and the PostHog host come from repository variables, and the key from a secret set by the env agent. No `configure-pages` step (it would fight the `SITE_URL` base path). An empty `public/.nojekyll` is a harmless guard. The owner sets Settings, Pages, Source: GitHub Actions in M6.
- **3D hero (AC-5)**: a `'use client'` gate checks width over 1024 px, no reduced motion and WebGL, then `import()`s the scene inside an effect. The canvas sits in a box inside the hero, `aria-hidden`, `pointer-events: none`. An `IntersectionObserver` and `visibilitychange` pause it. On context loss or any error it stops, disposes and unmounts, and the flat hero stays. A `matchMedia` change that stops matching stops it. Colours come from `lib/brand.ts`. No `lil-gui`, textures, models or shadows. The test reads the export's first load `<script>` files and fails if any holds `WebGLRenderer`, while some other chunk does.
- **GSAP (AC-5)**: the title is real word `<span>`s in the server HTML, visible by default. GSAP sets any hidden start state only inside `gsap.matchMedia('(prefers-reduced-motion: no-preference)')` through `useGSAP` with a scope. `ScrollTrigger` and `useGSAP` are registered once in one client module. The test checks the export HTML holds the full title and no inline `opacity:0` or `visibility:hidden`.

## Build plan

Ordered Tracer Bullet: M1 runs one thin thread from repo to export, and each later milestone thickens one strand. Tonight covers M1 to M5 locally; M6 to M8 need the owner.

1. M1: `create-next-app` with TypeScript, Tailwind, ESLint and the App Router; `next.config` with `output: 'export'`, `trailingSlash: true`, `images.unoptimized`, and `basePath` from the path part of `SITE_URL`; `lib/site.ts` resolving `SITE_URL`, satisfies **AC-1** (local), **AC-11**
2. M1: a placeholder home page, `npm test` with Node's built in test runner over the real export (every page, no key value), satisfies **AC-1** (local), **AC-8** (local)
3. M1: `.github/workflows/pages.yml` (pull request runs build and tests; push to `main` builds and deploys), written but never run tonight; `.gitignore` covers `.env*`, satisfies **AC-1**, **AC-8**
4. M1: AGENTS.md, thin CLAUDE.md, the 9 context files, this spec and the scope, satisfies **AC-1** (process)
5. M2: `content/links.json` in D4 order and `lib/links.ts` with validation, satisfies **AC-2**, **AC-13**
6. M2: `lib/posts.ts` reading and validating `content/posts/*.md` (gray matter parsing, `markdown-it` rendering, word count, drafts), failing the build on bad content, satisfies **AC-2**, **AC-9**, **AC-12**
7. M2: the post list on `/`, the post page `/posts/[slug]/` with `generateStaticParams`, the YouTube embed, the button row; one sample post marked `draft: true` with a clearly fake placeholder video id, satisfies **AC-2**, **AC-9**, **AC-13**
8. M2: Tailwind styling, dark sports look, responsive at 375 px and 1280 px, unit tests for posts and links, satisfies **AC-2**
9. M3: root and per post metadata (title, description, canonical, Open Graph, Twitter), the export time Open Graph image for `/`, `app/sitemap.ts`, `app/robots.ts`, `noindex` on drafts, export tests, satisfies **AC-3**, **AC-9**, **AC-11**
10. M4: `posthog-js` started in a client provider only when `NEXT_PUBLIC_POSTHOG_KEY` is set (page views, no identify, no autocapture, no recording, memory persistence); an `outbound_click` capture on every account button; tests for the no key path and the event shape, satisfies **AC-4**, **AC-8**, **AC-10**
11. M5: the flat hero in HTML; a client gate that checks width over 1024 px, WebGL and reduced motion, then `import()`s the Three.js scene (sphere, torus ring, ambient and spot light, Lambert material, slow turn and bob, pixel ratio cap 2, pause when hidden or off screen, dispose on stop, fall back on any error or context loss), satisfies **AC-5**
12. M5: GSAP with `useGSAP` and `ScrollTrigger` in client components: word by word title, hide on scroll nav, light clip path hero reveal; all off under reduced motion; tests that `three` is not in the first chunk and the flat hero stays, satisfies **AC-5**
13. M6 (owner first): the `jqsports` organization and repo, first push, `main` protected, proof an agent pull request cannot merge, satisfies **AC-1**, **AC-6**
14. M7 (owner first): the first real post with the owner's words and the bio texts, satisfies **AC-7**
15. M8: `/check verify` for AC-1 to AC-13 on the live site, `/test`, one fresh model review (cap 2, High only), owner merge, `/sync`, playbook rows, satisfies **AC-1** to **AC-13**

## Consequences

**Positive**:
- Free hosting, the approval gate is the merge the owner already uses, and agents can draft posts as files later (S3).
- One links file feeds every button now and the bio texts in M7.
- The build itself refuses bad posts, so a broken embed or a thin page never reaches `main`.

**Negative / tradeoffs**:
- No server: no PostHog proxy, so ad blockers can hide some events; no server side redirects.
- The free address is a `github.io` one until the owner buys a domain (about $10 a year, owner's word).
- GitHub Pages is not taught in the courses, so its workflow follows GitHub's own docs, not a chapter.
- Static pages need a rebuild for every change, which the merge triggers anyway.

**Neutral**:
- The Sushi site's 3D rules use `MeshStandardMaterial`; this build uses `MeshLambertMaterial` because the owner has reached only lesson 33 (spec 0029, 3D and animation).
- `trailingSlash: true` makes each page a folder with `index.html`, which GitHub Pages serves cleanly.

## Follow-up

- [ ] Owner: create the free `jqsports` GitHub organization (or pick the D6 fallback), then M6.
- [ ] Owner: PostHog project key through the env agent, and the project's region host, then the live check in M4's AC-4.
- [ ] Owner: pick the first real `@jqsportsent` video and write the words for M7.
- [ ] Owner questions from tonight's run, each with the safe choice used: `docs/overnight-log.md`.
- [ ] Owner, M6: the repo must be named `jqsports.github.io` for the empty base path; otherwise set the repository variable `SITE_URL` with the repo path. Settings, Pages, Source: GitHub Actions.
- [ ] Owner: check GitHub Pages' terms for a monetized site before D2 is final (spec 0029 follow up).
- [ ] Owner, M4: in the PostHog project, turn on "discard client IP data" and confirm the region host.
