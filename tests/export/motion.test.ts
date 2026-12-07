// Checks the real static export (run after `next build`). Spec 0001, M5, AC-5: `three` is never in a
// first load script, the flat hero is complete HTML, and nothing starts hidden in the server HTML.
import { test } from "node:test";
import assert from "node:assert/strict";
import { exportDir, exportPath, firstLoadScripts, htmlFiles, listFiles, readExport } from "../helpers/export.ts";

// three's own messages name its renderer ("THREE.WebGLRenderer: ..."), so this survives minifying.
const THREE_MARKER = "WebGLRenderer";

test("no first load script holds three; it is only ever a lazy chunk (AC-5)", () => {
  const scripts = [...firstLoadScripts()];
  assert.ok(scripts.length > 0, "found no scripts at all; the check would prove nothing");
  const offenders = scripts.filter((src) => readExport(exportPath(src)).includes(THREE_MARKER));
  assert.deepEqual(offenders, []);
});

test("three is in a lazy chunk that no page names", () => {
  const chunks = listFiles(exportDir()).filter((f) => f.endsWith(".js") && readExport(f).includes(THREE_MARKER));
  assert.ok(chunks.length >= 1, "no chunk holds three: the 3D hero is missing, or the marker no longer matches");
  const names = chunks.map((c) => c.split("/").pop()!);
  const namers = listFiles(exportDir()).filter(
    (f) => /\.(html|txt|json)$/.test(f) && names.some((n) => readExport(f).includes(n)),
  );
  assert.deepEqual(namers, [], "a page names the three chunk, so it could load at first paint");
});

test("the home page has the full flat hero in its HTML: kicker, title words, tagline and buttons (AC-5)", () => {
  const html = readExport("index.html");
  const hero = /<section\b[^>]*\bdata-hero[^>]*>([\s\S]*?)<\/section>/.exec(html);
  assert.ok(hero, "no hero section");
  const body = hero[1];
  const h1 = /<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(body);
  assert.ok(h1, "no h1 in the hero");
  const text = h1[1].replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, "");
  assert.equal(text, "JQ Sports", "the title reads as one phrase");
  assert.equal((h1[1].match(/\bdata-word\b/g) ?? []).length, 2, "one span per word");
  assert.match(body, /NBA and NFL highlights with the take behind the play/);
  assert.equal((body.match(/<a\b[^>]*\bdata-platform="/g) ?? []).length, 3, "three account buttons");
});

test("the 3D box is empty in the HTML, hidden from screen readers and from pointers; no page ships a canvas", () => {
  const html = readExport("index.html");
  const boxes = [...html.matchAll(/<div\b[^>]*\bdata-hero-3d\b[^>]*>([\s\S]*?)<\/div>/g)];
  assert.equal(boxes.length, 1);
  assert.equal(boxes[0][1], "", "the box holds nothing until the desktop checks pass");
  assert.match(boxes[0][0], /aria-hidden="true"/);
  assert.match(boxes[0][0], /pointer-events-none/);
  assert.match(boxes[0][0], /\bhidden\b/, "hidden by CSS below the desktop width");
  assert.deepEqual(htmlFiles().filter((f) => /<canvas\b/.test(readExport(f))), []);
});

test("nothing starts hidden in the server HTML: no inline opacity 0 or visibility hidden (AC-5)", () => {
  const offenders: string[] = [];
  for (const f of htmlFiles()) {
    for (const m of readExport(f).matchAll(/\bstyle="([^"]*)"/g)) {
      if (/opacity:\s*0(?![.\d]*[1-9])|visibility:\s*hidden|clip-path:/i.test(m[1])) offenders.push(`${f}: ${m[1]}`);
    }
  }
  assert.deepEqual(offenders, []);
});

test("every page has the site header the hide on scroll motion moves", () => {
  const missing = htmlFiles().filter((f) => (readExport(f).match(/<header\b[^>]*\bdata-site-header\b/g) ?? []).length !== 1);
  assert.deepEqual(missing, []);
});
