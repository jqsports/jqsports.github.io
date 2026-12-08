# JQ Sports blog (jq-sports-blog)

The JQ Sports blog: one post per NBA or NFL highlight, each with its YouTube video and buttons that send readers on to the owner's YouTube, Facebook and X accounts. Slice 1 of Agent OS Live feature 52 (spec 0029, the growth flywheel). Built from the JS Mastery courses in the vault library, in our own words (R14).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Stack

- **Language / Runtime**: TypeScript 5.9, Node 24 (`.nvmrc`), npm 11
- **Framework**: Next.js 16.5 App Router with Turbopack, React 19.3, static export (`output: 'export'`, `trailingSlash: true`)
- **Styling**: Tailwind CSS 4 (tokens in `app/globals.css`, see `context/ui-tokens.md`), system fonts only
- **Key dependencies** (each added by the milestone that needs it): `gray-matter`, `js-yaml` (its JSON schema engine) and `markdown-it` (M2 posts), `posthog-js` (M4, browser only, loaded only when a key exists), `three` (M5, vanilla, lazy), `gsap` and `@gsap/react` (M5)
- **Tests**: Node's built in test runner (`node --test`) on `.ts` files with type stripping; no test framework
- **Host (later, owner gated)**: GitHub Pages through `.github/workflows/pages.yml`. The workflow is written but has never run.

## Build approach

**Tracer Bullet**: M1 runs one thin thread from repo to static export, and each later milestone thickens one strand (posts, metadata, analytics, motion). Workflow tier: **Beta**.

## Commands

```bash
npm ci                  # install exact lockfile versions
npm run dev             # dev server on http://127.0.0.1:5181
npm run build           # static export into out/
npm run lint            # eslint
npm run typecheck       # next typegen (route types), then tsc --noEmit
npm run test:unit       # unit tests in tests/unit/
npm test                # unit tests; a bad content build that must fail; the production export and its checks;
                        # a base path build over tests/fixtures/posts; a SHOW_DRAFTS=1 build; checks on each
npm run preview         # serve out/ on http://127.0.0.1:5180 (pinned `serve`; 5173 is taken)
npm run preview:drafts  # serve the SHOW_DRAFTS=1 export (out-drafts/) on the same port
```

`SITE_URL` (for example `https://example.github.io/jq-sports`) sets the base path and every absolute URL. With none set the site uses `https://jqsports.github.io` (a placeholder until the owner picks the address). `SHOW_DRAFTS=1` shows draft posts locally. `POSTS_DIR` points a build at a test fixture folder (tests only; never in the Pages workflow).

Posts are `content/posts/<date>-<slug>.md` with YAML front matter that opens with a line of exactly `---` (other gray-matter languages are refused, so a post can never run code at build). The slug `coming-soon` is reserved: when no post is visible, the build makes one noindex page there, because Next 16.5's static export needs at least one page for `/posts/[slug]`.

## Specs

Stored in `docs/specs/`. The build spec is `docs/specs/0001-jq-sports-blog-slice-1.md`, taken from Agent OS Live spec 0029 and Ghost AI's approved map. The scope is `docs/scope/scope.md`.

## Rules

- Every page must build statically: no server code, no route handlers without `export const dynamic = 'force-static'`, no `cookies()` or `headers()`.
- Account addresses live only in `content/links.json`, with the exact owner URLs (YouTube `@jqsportsent`, Facebook `jqsports`, X `jqsportsfinals`). Never invent or "correct" them.
- Never invent sports facts, scores or video ids. A sample post uses a clearly fake id and stays `draft: true`.
- Keys by name only (`NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`). No key value in any file. With no key, analytics does nothing.
- `posthog-js` loads only through `import()` in `components/Analytics.tsx` (via `startAnalytics()` in `lib/analytics.ts`), never in a first load chunk. An account button is an `<a>` with `data-platform` (`youtube`, `facebook` or `x`) and `data-post-slug`, or its clicks are not counted; render them through `AccountButtons`.
- Every internal link and asset goes through the base path (`withBase` in `lib/site.ts`, or Next's own `Link`), so the site works under a project path on Pages.
- `three` is never in a first load chunk. The 3D hero runs only on desktops wider than 1024 px with motion allowed and WebGL working; GSAP motion is off under `prefers-reduced-motion` (spec 0001). The flat page must always work, and the server HTML never starts hidden.
- `lib/` modules use relative imports with the `.ts` extension and `import type`, so `node --test` can run them without a build.
- `npm run lint`, `npm run typecheck` and `npm test` pass before every commit.

## Git

- integration: on (local only)
- commit: one plain commit per milestone on `main`, in this folder's own repo
- **No remote, no push, no GitHub repo, no Pages deploy** until the owner approves (R05, P12). The owner opens the repo.

## Agent skills

The nine workflow skills live in `~/.claude/skills/` on the VPS: `audit`, `scope`, `architect`, `develop`, `check`, `test`, `debug`, `document`, `sync`.

## Context files

- [context/](context/) holds the nine context files (overview, build plan, architecture, standards, library docs, UI rules, tokens, registry, progress).
- [docs/overnight-log.md](docs/overnight-log.md) is the run log the auditor reads.
