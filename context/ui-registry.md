# UI registry

These are the blocks already built, so later work can reuse them instead of rebuilding. Add a row when a block lands.

| Block | File | Notes |
|---|---|---|
| Root layout | `app/layout.tsx` | metadata base and title template, system fonts, body tokens |
| Home placeholder | `app/page.tsx` | M1 only: site name, tagline, empty state text "First highlights coming soon." |

Helpers: `withBase(path)` and `siteUrl(path)` in `lib/site.ts`.
