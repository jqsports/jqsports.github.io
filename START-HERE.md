# JQ Sports blog (feature 52, slice 1): start here

The design map was approved by the owner on 2026-12-07 ("Approve, build tonight"), through Agent OS Live feature 52 (spec 0029). Build from these, in this order:

1. **Spec 0029** (the contract, AC-1 to AC-8, decisions D1 to D7, 3D and animation section): `/srv/vault/Agent OS Live/docs/specs/0029-jq-sports-growth-flywheel.md`
2. **Ghost AI's spec of the approved map** (build order M0 to M8, one section per box with the four answers and chapters): `/srv/vault/Agentic OS/Agents/Ghost AI/2026-12-07 0805 Technical Specification JQ Sports Growth Flywheel (`jq-sport.md`; map http://localhost:3000/editor/cmxczd4l3000001klljth4gho
3. **The design brief:** `/home/agents/work/course/briefs/jq-sports-flywheel/brief.md`
4. **Playbooks:** `/srv/vault/Agent OS Live/docs/playbooks/website-build-playbook.md` and `design-map-playbook.md` (read before building, P21)
5. **Course chapters** named in the brief, under `/srv/vault/Agent OS Live/library/` (JS Mastery builds it; R14 own words only)

## Tonight's run (overnight, owner asleep)

Build slice 1 milestones **M1 to M5** here, privately:
- M1: the 9 context files and the nine skills' files (`AGENTS.md`, thin `CLAUDE.md`, `context/`, `docs/scope/`, `docs/specs/`), `/scope` and `/architect` from spec 0029 and Ghost AI's spec, then `create-next-app` (TypeScript, Tailwind, App Router), `output: export`, `basePath` ready for `SITE_URL`, a GitHub Pages workflow file written but NOT run.
- M2: Markdown posts in `content/posts/`, `content/links.json` in D4 order (YouTube `@jqsportsent` first, then the blog, Facebook, X `@jqsportsfinals`), post list and post pages, YouTube embed, buttons. One sample post marked `draft: true` from a real `@jqsportsent` video id only if you can find one in the vault Muse notes; otherwise a clearly fake placeholder id, never invented facts.
- M3: metadata, Open Graph and Twitter cards, sitemap, robots.
- M4: PostHog in the browser with `outbound_click { platform, post_slug }`; read `NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST` from the environment; with no key set, analytics is a no-op (no key exists yet; do not ask for one, do not invent one).
- M5: desktop 3D hero (vanilla Three.js, only lessons 1 to 33: sphere, torus ring, ambient and spot light, Lambert material; lazy `import()` on desktop wider than 1024 px without reduced motion; pixel ratio cap 2; pause when hidden; full flat fallback) and GSAP (animated title, hide on scroll nav; reduced motion turns them off).

Each milestone: build, tests (`npm run build` passes, unit tests for posts and links, a check that the export has every page, sitemap and metadata), a local git commit with a clear message. Serve the export for preview on `127.0.0.1:5180` only (port 5173 is taken).

## Hard limits (R06, R07, P12)

No GitHub repo, remote, push or Pages deploy; no account sign up; no post anywhere; no spending; no key values anywhere (key names only); no edit outside this folder. If blocked, write the blocker in `docs/overnight-log.md` and stop that milestone; do not guess around a gate.

## Log

Append to `docs/overnight-log.md` after each milestone: time (Central), what was built, tests run and their result, anything not done. Claude (auditor) reads it about every hour.

## Account links (owner, 2026-12-07 ~02:15 Central)

- Facebook page: "jq sports" has no username; its address is `https://www.facebook.com/profile.php?id=61595047721213` (found on the owner's signed in Pages list, 2026-12-08; `facebook.com/jqsports` does not open it).
- YouTube: `https://www.youtube.com/@jqsportsent`. X: `https://x.com/jqsportsfinals` (spelling confirmed by the owner 2026-11-13).
- No other x.com or facebook.com address found in the vault belongs to the owner; do not use them.
