import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { buttonLinks, LINKS_FILE, loadLinks, OWNER_URLS, parseLinks } from "../../lib/links.ts";

const SITE = "https://example.github.io/jq-sports";
const real = () => JSON.parse(readFileSync(LINKS_FILE, "utf8")) as Array<Record<string, unknown>>;

describe("content/links.json (AC-13, D4)", () => {
  it("holds the four entries in D4 order with the owner's exact addresses", () => {
    const links = loadLinks(SITE);
    assert.deepEqual(
      links.map((l) => [l.platform, l.label, l.url, l.order]),
      [
        ["youtube", "Subscribe on YouTube", "https://www.youtube.com/@jqsportsent", 1],
        ["blog", "JQ Sports blog", SITE, 2],
        ["facebook", "Follow on Facebook", "https://www.facebook.com/profile.php?id=61595047721213", 3],
        ["x", "Follow on X", "https://x.com/jqsportsfinals", 4],
      ],
    );
  });

  it("keeps the blog entry as the SITE_URL marker in the file", () => {
    assert.equal(real().find((l) => l.platform === "blog")?.url, "SITE_URL");
  });

  it("renders buttons for youtube, facebook and x only, by order", () => {
    assert.deepEqual(buttonLinks(loadLinks(SITE)).map((l) => l.platform), ["youtube", "facebook", "x"]);
  });

  it("follows the file's order when the order values change", () => {
    const swapped = real().map((l) => (l.platform === "x" ? { ...l, order: 0.5 } : l));
    assert.throws(() => parseLinks(swapped, SITE), /order must be a whole number/);
    const reordered = real().map((l) => (l.platform === "x" ? { ...l, order: 9 } : l.platform === "facebook" ? { ...l, order: 10 } : l));
    assert.deepEqual(buttonLinks(parseLinks(reordered, SITE)).map((l) => l.platform), ["youtube", "x", "facebook"]);
  });
});

describe("parseLinks refuses anything the owner did not give", () => {
  const cases: Array<[string, (links: Array<Record<string, unknown>>) => unknown, RegExp]> = [
    ["a changed X address", (l) => l.map((e) => (e.platform === "x" ? { ...e, url: "https://x.com/jqsportsfinals" } : e)), /x\): url must be the owner's address https:\/\/x\.com\/jqsportsfinals/],
    ["a trailing slash on YouTube", (l) => l.map((e) => (e.platform === "youtube" ? { ...e, url: `${OWNER_URLS.youtube}/` } : e)), /youtube\): url must be/],
    ["a blog address instead of the marker", (l) => l.map((e) => (e.platform === "blog" ? { ...e, url: SITE } : e)), /blog\): url must be the marker/],
    ["a fifth entry", (l) => [...l, { platform: "x", label: "Again", url: OWNER_URLS.x, order: 5 }], /exactly 4 entries/],
    ["a missing entry", (l) => l.filter((e) => e.platform !== "facebook"), /missing the "facebook" entry/],
    ["an unknown platform", (l) => l.map((e) => (e.platform === "x" ? { ...e, platform: "tiktok" } : e)), /platform must be one of/],
    ["a duplicate order", (l) => l.map((e) => (e.platform === "x" ? { ...e, order: 1 } : e)), /order 1 is used twice/],
    ["an empty label", (l) => l.map((e) => (e.platform === "x" ? { ...e, label: "  " } : e)), /label must be non empty/],
    ["a changed label", (l) => l.map((e) => (e.platform === "youtube" ? { ...e, label: "Subscribe" } : e)), /youtube\): label must be "Subscribe on YouTube"/],
    ["not a list", () => ({ youtube: OWNER_URLS.youtube }), /must be a JSON list/],
  ];
  for (const [name, change, message] of cases) {
    it(`stops on ${name}`, () => {
      assert.throws(() => parseLinks(change(real()), SITE, "content/links.json"), (error: Error) => {
        assert.match(error.message, /content\/links\.json/);
        assert.match(error.message, message);
        return true;
      });
    });
  }

  it("lists every problem at once", () => {
    const broken = real().map((e) => (e.platform === "x" ? { ...e, url: "https://x.com/other" } : e.platform === "facebook" ? { ...e, label: "" } : e));
    assert.throws(() => parseLinks(broken, SITE), (error: Error) => /\(x\)/.test(error.message) && /\(facebook\)/.test(error.message));
  });
});
