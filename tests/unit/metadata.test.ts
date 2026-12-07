import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { BRAND } from "../../lib/brand.ts";
import { pageMetadata, SITE_OG_IMAGE } from "../../lib/metadata.ts";

test("a post page gets the full set: title, description, canonical, Open Graph article, large Twitter card (AC-3)", () => {
  const image = { url: "https://i.ytimg.com/vi/abcDEF123_-/hqdefault.jpg", width: 480, height: 360, alt: "Video still: A" };
  const m = pageMetadata({ title: "A", description: "D", path: "/posts/a/", type: "article", publishedTime: "2026-12-07", image });
  assert.equal(m.title, "A");
  assert.equal(m.description, "D");
  assert.deepEqual(m.alternates, { canonical: "/posts/a/" });
  assert.deepEqual(m.openGraph, {
    type: "article",
    siteName: "JQ Sports",
    locale: "en_US",
    title: "A | JQ Sports",
    description: "D",
    url: "/posts/a/",
    images: [image],
    publishedTime: "2026-12-07",
  });
  assert.deepEqual(m.twitter, { card: "summary_large_image", title: "A | JQ Sports", description: "D", images: [{ url: image.url, alt: image.alt }] });
  assert.equal(m.robots, undefined);
});

test("the home page uses the site name alone and the export time card image", () => {
  const m = pageMetadata({ title: null, description: "D", path: "/" });
  assert.deepEqual(m.title, { absolute: "JQ Sports" });
  assert.deepEqual((m.openGraph as { images: unknown[] }).images, [SITE_OG_IMAGE]);
  assert.equal(SITE_OG_IMAGE.url, "/og.png", "relative, so metadataBase adds SITE_URL and the base path once");
});

test("noindex pages say so; layout defaults carry no canonical or og:url", () => {
  assert.deepEqual(pageMetadata({ title: "Draft", description: "D", path: "/posts/d/", noindex: { follow: false } }).robots, { index: false, follow: false });
  const defaults = pageMetadata({ title: null, description: "D" });
  assert.equal(defaults.alternates, undefined);
  assert.equal((defaults.openGraph as { url?: string }).url, undefined);
  assert.throws(() => pageMetadata({ title: "x", description: "D", path: "posts/x/" }), /must start with "\/"/);
});

test("app/icon.svg uses only the brand colours", () => {
  const svg = readFileSync(new URL("../../app/icon.svg", import.meta.url), "utf8");
  const colours = [...svg.matchAll(/#[0-9a-f]{6}\b/gi)].map((m) => m[0].toLowerCase());
  const brand: string[] = Object.values(BRAND);
  assert.ok(colours.length > 0);
  for (const colour of colours) assert.ok(brand.includes(colour), `${colour} is not a brand colour`);
});

test("lib/brand.ts matches the CSS tokens in app/globals.css", () => {
  const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");
  const token = (name: string) => new RegExp(`--${name}:\\s*(#[0-9a-f]{6});`, "i").exec(css)?.[1]?.toLowerCase();
  assert.equal(token("background"), BRAND.background);
  assert.equal(token("surface"), BRAND.surface);
  assert.equal(token("foreground"), BRAND.foreground);
  assert.equal(token("muted"), BRAND.muted);
  assert.equal(token("accent"), BRAND.accent);
  assert.equal(token("accent-soft"), BRAND.accentSoft);
});
