// AC-11: every root path and every absolute site address in the export carries the base path
// that SITE_URL set at build time. The test reads SITE_URL exactly as next.config.ts does, so it
// checks out/ against whatever address built it (CI's repository variable, or the default), and
// `npm run test:basepath` checks out-basepath/ built with SITE_URL=https://example.github.io/jq-sports.
import { test } from "node:test";
import assert from "node:assert/strict";
import { basePathFromSiteUrl, resolveSiteUrl } from "../../lib/site-url.ts";
import { exportHas, htmlFiles, readExport, textFiles } from "../helpers/export.ts";

const SITE = resolveSiteUrl(process.env.SITE_URL);
const BASE = basePathFromSiteUrl(SITE);
const HOST = new URL(SITE).host;

/** Root path values from html attributes, srcset lists and css url(), not "//host". */
function rootPaths(text: string): string[] {
  const values: string[] = [];
  for (const m of text.matchAll(/\b(?:href|src|content|action|poster)="([^"]*)"/gi)) values.push(m[1]);
  for (const m of text.matchAll(/\b(?:srcset|imagesrcset)="([^"]*)"/gi)) {
    for (const part of m[1].split(",")) values.push(part.trim().split(/\s+/)[0] ?? "");
  }
  for (const m of text.matchAll(/url\(\s*['"]?([^'")\s]*)/gi)) values.push(m[1]);
  return values.map((v) => v.replace(/&amp;/g, "&")).filter((v) => v.startsWith("/") && !v.startsWith("//"));
}

/** A root path is right when it sits under the base, or (no base) names a real top level export entry. */
function pathIsRight(path: string): boolean {
  const bare = path.split(/[?#]/)[0];
  if (BASE !== "") return bare === BASE || bare.startsWith(`${BASE}/`);
  const first = bare.split("/")[1] ?? "";
  return first === "" || exportHas(first) || exportHas(`${first}.html`);
}

test(`every root path in the export starts with the base path "${BASE || "(empty)"}" (AC-11)`, () => {
  const wrong: string[] = [];
  let checked = 0;
  for (const file of textFiles()) {
    const text = readExport(file);
    if (/\.(html|css)$/.test(file)) {
      for (const path of rootPaths(text)) {
        checked++;
        if (!pathIsRight(path)) wrong.push(`${file}: ${path}`);
      }
    }
    // Next asset paths inside scripts and RSC payloads: a quote or paren straight before /_next/
    // means the base path is missing.
    if (BASE !== "") {
      for (const m of text.matchAll(/["'(`]\/_next\//g)) wrong.push(`${file}: …${text.slice(m.index, m.index + 40)}`);
    }
  }
  assert.ok(checked > 0, "no root paths found to check: the test would pass with nothing tested");
  assert.deepEqual(wrong, [], `paths without the right base:\n${wrong.join("\n")}`);
});

test("the home page loads its assets from under the base path", () => {
  assert.ok(readExport("index.html").includes(`"${BASE}/_next/`), `index.html has no "${BASE}/_next/" asset`);
});

test(`every absolute address on ${HOST} starts with SITE_URL ${SITE} (AC-11)`, () => {
  const wrong: string[] = [];
  const pattern = new RegExp(`https?://${HOST.replace(/[.]/g, "\\.")}[^"'\\s<)]*`, "g");
  for (const file of htmlFiles().concat(textFiles().filter((f) => /\.(xml|txt)$/.test(f)))) {
    for (const m of readExport(file).matchAll(pattern)) {
      if (m[0] !== SITE && !m[0].startsWith(`${SITE}/`)) wrong.push(`${file}: ${m[0]}`);
    }
  }
  assert.deepEqual(wrong, [], `addresses outside SITE_URL:\n${wrong.join("\n")}`);
});
