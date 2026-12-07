# UI rules

- **Phones first.** Most readers come from a shared link on a phone. The page must work at 375 px with no sideways scroll, and grow to a centred column (about 72 ch for post text) on desktop.
- **Dark by default.** Use a dark surface with an orange accent (see `ui-tokens.md`). The brand colours are a placeholder until the owner chooses (log question 2).
- **System fonts only.** No web font downloads.
- **Semantic HTML.** One `h1` per page, with `header`, `nav`, `main`, `article`, `footer`. A post body's `h1` is demoted to `h2`.
- **Buttons.**
  - The YouTube, Facebook and X buttons are real links (`a`) with `target="_blank"` and `rel="noopener noreferrer"`.
  - Each has a visible text label and is at least 44 px tall.
  - The order comes from `links.json`.
- **Video.**
  - The iframe sits in a 16:9 box and loads lazily.
  - Its `title` names the post.
  - A "Watch on YouTube" link sits under it, so the post still works if the embed is blocked.
- **Focus.** Every interactive element shows the accent `:focus-visible` outline. Never remove outlines.
- **Contrast.** Body text and buttons meet WCAG AA on the dark surface.
- **Motion.** The page is complete and readable with no JavaScript. The 3D hero is an extra layer for desktops wider than 1024 px only. GSAP motion (title, hero reveal, hide on scroll header) runs on any screen, as spec 0001 gates it only on reduced motion (owner question 9). Both are off under `prefers-reduced-motion`.
- **Drafts.** With `SHOW_DRAFTS=1`, a draft shows a visible "Draft" label and gets `noindex`.
