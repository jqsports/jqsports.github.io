// lib/site.ts reads SITE_URL once, when it loads, so each case loads it in a fresh Node process.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const SITE_MODULE = new URL("../../lib/site.ts", import.meta.url).href;

function loadSite(env: Record<string, string | undefined>) {
  const script = `
    const s = await import(${JSON.stringify(SITE_MODULE)});
    let bad = null;
    try { s.withBase("og.png"); } catch (e) { bad = e.message; }
    console.log(JSON.stringify({ url: s.SITE_URL, base: s.BASE_PATH, abs: s.siteUrl("/posts/a/"), og: s.withBase("/og.png"), bad }));
  `;
  const childEnv: NodeJS.ProcessEnv = { PATH: process.env.PATH ?? "", NODE_ENV: "test" };
  for (const [key, value] of Object.entries(env)) if (value !== undefined) childEnv[key] = value;
  const out = execFileSync(process.execPath, ["--input-type=module", "-e", script], { env: childEnv, encoding: "utf8" });
  return JSON.parse(out.trim().split("\n").at(-1) ?? "{}");
}

test("with no SITE_URL the site is the D6 default at the root (AC-11)", () => {
  const s = loadSite({});
  assert.equal(s.url, "https://jqsports.github.io");
  assert.equal(s.base, "");
  assert.equal(s.abs, "https://jqsports.github.io/posts/a/");
  assert.equal(s.og, "/og.png");
  assert.match(s.bad, /single "\/"/);
});

test("SITE_URL with a path moves raw paths and absolute addresses under it (AC-11)", () => {
  const s = loadSite({ SITE_URL: "https://example.github.io/jq-sports/" });
  assert.equal(s.url, "https://example.github.io/jq-sports");
  assert.equal(s.base, "/jq-sports");
  assert.equal(s.abs, "https://example.github.io/jq-sports/posts/a/");
  assert.equal(s.og, "/jq-sports/og.png");
});

test("NEXT_PUBLIC_SITE_URL (what next.config.ts hands the bundles) wins over SITE_URL", () => {
  const s = loadSite({ SITE_URL: "https://a.github.io/one", NEXT_PUBLIC_SITE_URL: "https://b.github.io/two" });
  assert.equal(s.url, "https://b.github.io/two");
  assert.equal(s.base, "/two");
});
