// Checks the real static export (run after `next build`). Spec 0001: AC-1 (local), AC-8 (local), AC-11.
import { test } from "node:test";
import assert from "node:assert/strict";
import { exportDir, exportHas, readExport, textFiles } from "../helpers/export.ts";
import { existsSync } from "node:fs";

test("the export folder exists with a home page and a 404 page (AC-1, local part)", () => {
  assert.ok(existsSync(exportDir()), `no export at ${exportDir()}; run npm run build first`);
  assert.ok(exportHas("index.html"), "index.html missing");
  assert.ok(exportHas("404.html"), "404.html missing (GitHub Pages serves it for unknown paths)");
});

test("the home page names the site", () => {
  const html = readExport("index.html");
  assert.match(html, /<title>[^<]*JQ Sports[^<]*<\/title>/);
});

test("no key value in the export except the one configured public PostHog project key (AC-8, local part)", () => {
  // A PostHog project key (phc_) is public and write only by design: a browser build must carry it.
  // So the only key allowed is the exact value the build was given in NEXT_PUBLIC_POSTHOG_KEY
  // (unset tonight, so none at all). Personal keys (phx_) and any other key value fail.
  const allowed = (process.env.NEXT_PUBLIC_POSTHOG_KEY ?? "").trim();
  const leaks: string[] = [];
  for (const file of textFiles()) {
    const text = readExport(file);
    for (const m of text.matchAll(/ph[a-z]_[A-Za-z0-9]{20,}/g)) {
      if (!(m[0].startsWith("phc_") && allowed !== "" && m[0] === allowed)) leaks.push(`${file}: ${m[0].slice(0, 6)}…`);
    }
    if (/-----BEGIN [A-Z ]*PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{30,}|\bsk-[A-Za-z0-9_-]{20,}|\bAKIA[0-9A-Z]{16}\b/.test(text)) {
      leaks.push(`${file}: secret pattern`);
    }
  }
  assert.deepEqual(leaks, [], `possible key value in: ${leaks.join(", ")}`);
});

test("no Google Fonts request: system fonts only (spec 0001, Site identity)", () => {
  const offenders = textFiles().filter((f) =>
    /fonts\.(googleapis|gstatic)\.com/.test(readExport(f)),
  );
  assert.deepEqual(offenders, []);
});
