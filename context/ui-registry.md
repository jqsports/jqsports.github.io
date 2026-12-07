# UI registry

These are the blocks already built, so later work can reuse them instead of rebuilding. Add a row when a block lands.

| Block | File | Notes |
|---|---|---|
| Root layout | `app/layout.tsx` | metadata base and title template; skip link to `#main`; header, one `<main id="main">`, footer |
| Site header | `components/SiteHeader.tsx` | sticky, rendered through `HeaderMotion` (`data-site-header`; hides while scrolling down, back on scroll up or keyboard focus, never under reduced motion); "JQ Sports" home link and a "Highlights" link to `/#posts` |
| Site footer | `components/SiteFooter.tsx` | site name and tagline |
| Account buttons | `components/AccountButtons.tsx` | from `links.json` through `accountButtons()`; YouTube filled, the others outlined; `data-platform` and `data-post-slug` for the M4 click event; sr-only "(opens in a new tab)" |
| Home | `app/page.tsx` | hero through `HeroMotion` (`data-hero`: kicker, h1 as `data-word` spans from `titleWords()`, tagline, buttons with post slug `home`, and the `Hero3D` box behind the text), then `#posts` list or the empty state "First highlights coming soon." |
| 3D hero box | `components/hero3d/Hero3D.tsx` | empty, `aria-hidden`, `pointer-events-none`, right half of the hero, shown only from 1025 px; the scene draws into it on desktop only |
| Post card | `components/PostCard.tsx` | league, date, Draft label, title link stretched over the card, description; accent border on keyboard focus |
| League and Draft tags | `components/Tags.tsx` | `other` shows as "Sports" |
| YouTube embed | `components/YouTubeEmbed.tsx` | 16:9 lazy `youtube-nocookie` iframe with a title, plus a "Watch on YouTube" link |
| Post page | `app/posts/[slug]/page.tsx` | header, embed, `.post-body` (styles in `app/globals.css`), tags, "More from JQ Sports" buttons; `ComingSoon` when no post is visible |
| 404 page | `app/not-found.tsx` | "This page is not here" and a link back home; no account buttons |
| Coming soon page | `app/posts/[slug]/page.tsx` (`ComingSoon`) | only when no post is visible; noindex; a link home, no account buttons |
| Analytics | `components/Analytics.tsx` | renders nothing; in the layout after the footer. No key: does nothing. Key: lazy `posthog-js`, page views, and `outbound_click` from any `a[data-platform][data-post-slug]` (so new buttons only need those two attributes) |
| Card image and icons | `app/og.png/route.tsx`, `app/apple-touch-icon.png/route.tsx`, `app/icon.svg` | drawn from `lib/brand.ts`; linked in the layout |

Metadata: every page gets its full set from `pageMetadata()` in `lib/metadata.ts`.

Helpers: `withBase(path)` and `siteUrl(path)` in `lib/site.ts`; `formatDate()` in `lib/dates.ts`; YouTube addresses in `lib/youtube.ts`.
