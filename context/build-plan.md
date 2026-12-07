# Build plan

Tracer Bullet, workflow tier Beta. The atomic tasks are in `docs/specs/0001-jq-sports-blog-slice-1.md` under `## Build plan`. The scope (`docs/scope/scope.md`) tracks the milestones.

| Milestone | What | Gate |
|---|---|---|
| M1 | Context files, scope, spec, create-next-app, `output: 'export'`, base path from `SITE_URL`, Pages workflow written (not run) | none |
| M2 | `content/posts/*.md`, `content/links.json` (D4 order), list and post pages, YouTube embed, account buttons, one draft sample post with a fake id | none |
| M3 | Metadata, Open Graph and Twitter cards, `sitemap.xml`, `robots.txt`, icon, not found page | none |
| M4 | PostHog (`outbound_click { platform, post_slug }`); no key means no-op | the real key comes from the owner through the env agent (spec follow up) |
| M5 | Desktop 3D hero (vanilla Three.js, lessons 1 to 33), GSAP title and hide on scroll nav | none |
| M6 | `jqsports` GitHub organization and repo, first push, protected `main`, Pages, `SITE_URL` | owner |
| M7 | First real post with the owner's words and bio texts | owner |
| M8 | `/check verify` AC-1 to AC-13 on the live site, `/test`, review, owner merge, `/sync` | owner |

Each milestone: `npm run lint`, `npm run typecheck`, `npm test`, `/check verify` against its acceptance criteria, one local commit, then an entry in `docs/overnight-log.md`.
