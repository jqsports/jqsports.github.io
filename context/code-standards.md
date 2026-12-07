# Code standards

- **TypeScript strict.** No `any` without a comment saying why. Write `import type` for types; `verbatimModuleSyntax` makes the typecheck fail without it. `erasableSyntaxOnly` bans enums, namespaces and parameter properties. Both keep files runnable by Node's type stripping.
- **Imports in `lib/`.** Use relative imports with the `.ts` extension, so `node --test` can import the modules directly. App code may use the `@/` alias.
- **Server first.** Pages and layouts are server components. A file gets `"use client"` only when it needs the browser (the analytics provider, the 3D gate, GSAP motion). Browser logic that can be pure stays in `lib/` and takes the browser pieces as inputs, like `startAnalytics()`.
- **Static only.** Every route must export statically. Dynamic segments need `generateStaticParams` and `dynamicParams = false`. Metadata routes need `export const dynamic = 'force-static'`. Never read `cookies()`, `headers()` or search params on the server.
- **Fail loud at build.** Content checks collect every error, then throw one error that names each file and field. A bad post or links file never ships quietly.
- **No invented values.** Every displayed value comes from front matter, `links.json`, `lib/site.ts`, or the spec. Dates are formatted from the `YYYY-MM-DD` text with a month table, never through `Date`, so there is no timezone drift.
- **Keys.** Read `process.env.NEXT_PUBLIC_POSTHOG_KEY` and `NEXT_PUBLIC_POSTHOG_HOST` by name only, as literal `process.env.NAME` reads (Next inlines only that form). No key value in code, tests, docs or logs. `posthog-js` loads only through `import()` handed to `startAnalytics()`; a type only import is fine.
- **Motion.** `three` loads only through a dynamic `import()` behind the desktop gate. GSAP runs inside `useGSAP` with `gsap.matchMedia`, so reduced motion turns it off. Server HTML is fully visible with no inline `opacity:0`.
- **Tests.** Every `lib/` module that holds logic has unit tests in `tests/unit/`. `lib/content.ts` (M2) only wires checked modules together, so the export tests cover it. Every page or route has an export check in `tests/export/`.
- **Lint and types.** Run `npm run lint`, `npm run typecheck` and `npm test` before each commit.
