# Progress tracker

**Now:** M1 to M5 are done and committed locally (overnight run, 2026-12-07). M6 to M8 wait for the owner.

| Milestone | Status |
|---|---|
| M1 Scaffold and static export | done (local commit) |
| M2 Posts and links | done (local commit) |
| M3 Metadata, sitemap, robots | done (local commit) |
| M4 Analytics, no-op without a key | done (local commit); the live event check waits for the owner's PostHog key |
| M5 Desktop 3D hero and GSAP | done (local commit); a look in a real browser is for the owner |
| M6 to M8 | blocked on the owner (repo and Pages, first real post, live verify and merge) |

**Tests:** see the latest entry in `docs/overnight-log.md`.

**Leftovers for the owner:** the five unused scaffold images (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`) and the stock Next.js `favicon.ico` were moved into `owner-leftovers/` (git ignored, so they never ship). Deleting files was not allowed tonight. Keep or delete them as you like; the favicon is also in git history (commit 0c81a2d).
