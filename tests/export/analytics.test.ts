// Checks the real static export (run after `next build`). Spec 0001, M4: AC-10 (no key, no PostHog),
// AC-4 (the buttons keep the data the click event reads). posthog-js must never be in a first load script.
import { test } from "node:test";
import assert from "node:assert/strict";
import { exportDir, htmlFiles, listFiles, readExport } from "../helpers/export.ts";
import { basePathFromSiteUrl, resolveSiteUrl } from "../../lib/site-url.ts";

// The same SITE_URL that built the export, read the way next.config.ts reads it.
const BASE = basePathFromSiteUrl(resolveSiteUrl(process.env.SITE_URL));

// Strings only the posthog-js library holds (not our provider, which names the host and options).
const LIBRARY_MARKERS = ["__posthog_loading_callback_fired", "_posthogChunkIds"];
const hasLibrary = (text: string) => LIBRARY_MARKERS.some((m) => text.includes(m));

/** Every script a page asks for before any code runs: script tags and script preloads. */
function firstLoadScripts(): Set<string> {
  const found = new Set<string>();
  for (const page of htmlFiles()) {
    const html = readExport(page);
    for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)) found.add(m[1]);
    for (const m of html.matchAll(/<link\b[^>]*\brel="(?:preload|modulepreload)"[^>]*>/g)) {
      const href = /\bhref="([^"]+)"/.exec(m[0])?.[1];
      if (href && (/\bas="script"/.test(m[0]) || /modulepreload/.test(m[0]) || href.endsWith(".js"))) found.add(href);
    }
  }
  return found;
}

function exportPath(src: string): string {
  const path = new URL(src, "https://site.invalid").pathname;
  assert.ok(path.startsWith(`${BASE}/`), `${src} is not under the base path`);
  return decodeURIComponent(path.slice(BASE.length + 1));
}

test("no first load script holds posthog-js; it is only ever a lazy chunk (AC-10)", () => {
  const scripts = [...firstLoadScripts()];
  assert.ok(scripts.length > 0, "found no scripts at all; the check would prove nothing");
  const offenders = scripts.filter((src) => hasLibrary(readExport(exportPath(src))));
  assert.deepEqual(offenders, []);
});

test("the posthog-js chunk exists only behind import(): no page names it", () => {
  const chunks = listFiles(exportDir()).filter((f) => f.endsWith(".js") && hasLibrary(readExport(f)));
  // Non vacuous: the markers still identify the library in this posthog-js version.
  assert.equal(chunks.length, 1, `expected one lazy posthog-js chunk, found ${chunks.length}`);
  const name = chunks[0].split("/").pop()!;
  const namers = listFiles(exportDir()).filter((f) => /\.(html|txt|json)$/.test(f) && readExport(f).includes(name));
  assert.deepEqual(namers, [], "a page names the posthog-js chunk, so it could load at first paint");
});

test("no page links to a PostHog host before analytics starts (no preconnect, no script tag)", () => {
  const offenders = htmlFiles().filter((f) => /<(?:link|script)\b[^>]*posthog\.com/.test(readExport(f)));
  assert.deepEqual(offenders, []);
});

test("every page sends origin only referrers, so no query string (or ad click id) travels on", () => {
  const pages = htmlFiles();
  assert.ok(pages.length > 0);
  const missing = pages.filter((f) => {
    const metas = [...readExport(f).matchAll(/<meta\b[^>]*\bname="referrer"[^>]*>/g)].map((m) => m[0]);
    return metas.length !== 1 || !/\bcontent="strict-origin"/.test(metas[0]);
  });
  assert.deepEqual(missing, []);
});

test("every account button carries the platform and post_slug the click event reads (AC-4)", () => {
  let buttons = 0;
  for (const page of htmlFiles()) {
    for (const m of readExport(page).matchAll(/<a\b[^>]*\bdata-platform="([^"]*)"[^>]*>/g)) {
      buttons += 1;
      assert.match(m[1], /^(youtube|facebook|x)$/, `${page}: platform ${m[1]}`);
      assert.match(m[0], /\bdata-post-slug="[a-z0-9]+(?:-[a-z0-9]+)*"/, `${page}: post slug`);
    }
  }
  assert.ok(buttons >= 3, "found no account buttons; the check would prove nothing");
});
