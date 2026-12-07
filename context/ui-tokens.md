# UI tokens

Defined as CSS variables in `app/globals.css` and mapped to Tailwind colours with `@theme inline`. Use the Tailwind names (`bg-background`, `text-accent`, and so on). Never hard code a hex value in a component.

| Token | Value | Tailwind | Use |
|---|---|---|---|
| `--background` | `#0b0f17` | `background` | page |
| `--surface` | `#141a26` | `surface` | cards, header, embed frame |
| `--foreground` | `#f2f4f8` | `foreground` | body text |
| `--muted` | `#a7b0c0` | `muted` | dates, captions, secondary text |
| `--accent` | `#ff6b1a` | `accent` | buttons, links, focus ring |
| `--accent-soft` | `#ffb37d` | `accent-soft` | hover, league tag text |
| `--font-sans` | system UI stack | `font-sans` | all text |

These are placeholders until the owner picks brand colours (log question 2). The 3D hero takes its colours from `lib/brand.ts`: the ball is `accent`, the ring `accent-soft`, the ambient light `foreground`, so a change there carries through.
