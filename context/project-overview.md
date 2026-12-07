# Project overview

**What:** the JQ Sports blog. Each post covers one NBA or NFL highlight from the owner's YouTube channel (`@jqsportsent`): the video, the take behind the play, and buttons on to YouTube, Facebook and X.

**Why:** feature 52 in Agent OS Live (spec 0029, the growth flywheel). The blog gives each video a page search engines can find. The page then sends readers back to the accounts, and PostHog counts which button they used.

**Who:** sports fans arriving from search or a shared link, mostly on phones.

**Slice 1 (this repo):** M1 to M5 are being built locally, on the overnight run of 2026-12-07. The current status is in `progress-tracker.md`.
- M1: scaffold and static export
- M2: posts and links
- M3: metadata, sitemap and robots
- M4: analytics that does nothing without a key
- M5: desktop 3D hero and GSAP

M6 to M8 need the owner: the GitHub organization and Pages (M6), the first real post (M7), and the live verify and merge (M8). The PostHog key also comes from the owner.

**Sources, in order of authority:**
1. Agent OS Live spec 0029 (`/srv/vault/Agent OS Live/docs/specs/0029-jq-sports-growth-flywheel.md`)
2. Ghost AI's approved map spec
3. The design brief (`/home/agents/work/course/briefs/jq-sports-flywheel/brief.md`)
4. This repo's build spec (`docs/specs/0001-jq-sports-blog-slice-1.md`)

**Hard limits until the owner says otherwise:**
- no remote, push, repo or deploy
- no sign up
- no posting
- no spending
- no key values
