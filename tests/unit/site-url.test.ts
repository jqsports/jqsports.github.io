import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_SITE_URL,
  absoluteUrl,
  basePathFromSiteUrl,
  prefixBase,
  resolveSiteUrl,
} from "../../lib/site-url.ts";

test("unset or empty SITE_URL gives the D6 default with an empty base path (AC-11)", () => {
  assert.equal(resolveSiteUrl(undefined), DEFAULT_SITE_URL);
  assert.equal(resolveSiteUrl(""), DEFAULT_SITE_URL);
  assert.equal(resolveSiteUrl("   "), DEFAULT_SITE_URL);
  assert.equal(DEFAULT_SITE_URL, "https://jqsports.github.io");
  assert.equal(basePathFromSiteUrl(DEFAULT_SITE_URL), "");
});

test("a SITE_URL with a path keeps the path as the base path, trailing slash removed (AC-11)", () => {
  const url = resolveSiteUrl("https://example.github.io/jq-sports/");
  assert.equal(url, "https://example.github.io/jq-sports");
  assert.equal(basePathFromSiteUrl(url), "/jq-sports");
});

test("an org root with a trailing slash resolves to the bare origin", () => {
  assert.equal(resolveSiteUrl("https://jqsports.github.io/"), "https://jqsports.github.io");
});

test("a malformed SITE_URL stops the build with a named message (AC-11)", () => {
  assert.throws(() => resolveSiteUrl("jqsports.github.io"), /SITE_URL is not a valid address/);
  assert.throws(() => resolveSiteUrl("ftp://jqsports.github.io"), /must start with https/);
  assert.throws(() => resolveSiteUrl("https://jqsports.github.io/?a=1"), /query or a hash/);
  assert.throws(() => resolveSiteUrl("https://jqsports.github.io/#top"), /query or a hash/);
});

test("a SITE_URL that would build a broken site stops the build", () => {
  assert.throws(() => resolveSiteUrl("https://example.github.io//jq-sports/"), /must not hold "\/\/"/);
  assert.throws(() => resolveSiteUrl("https://user:pass@example.github.io/x"), /user name or password/);
  assert.throws(() => resolveSiteUrl("https://example.github.io/x?"), /query or a hash/);
  assert.throws(() => resolveSiteUrl("https://example.github.io/x#"), /query or a hash/);
});

test("a SITE_URL is cleaned: spaces, host case, default port, a bare slash", () => {
  assert.equal(resolveSiteUrl("  https://Example.GitHub.io/jq-sports  "), "https://example.github.io/jq-sports");
  assert.equal(resolveSiteUrl("https://example.github.io:443/a"), "https://example.github.io/a");
  assert.equal(resolveSiteUrl("http://127.0.0.1:5180/"), "http://127.0.0.1:5180");
  assert.equal(basePathFromSiteUrl(resolveSiteUrl("https://example.github.io/")), "");
});

test("prefixBase puts the base path in front of a rooted path only", () => {
  assert.equal(prefixBase("", "/og.png"), "/og.png");
  assert.equal(prefixBase("/jq-sports", "/og.png"), "/jq-sports/og.png");
  assert.throws(() => prefixBase("", "og.png"), /single "\/"/);
  assert.throws(() => prefixBase("", "//evil.example/x"), /single "\/"/);
});

test("absoluteUrl joins the address and a rooted path", () => {
  assert.equal(
    absoluteUrl("https://example.github.io/jq-sports", "/posts/a/"),
    "https://example.github.io/jq-sports/posts/a/",
  );
  assert.throws(() => absoluteUrl(DEFAULT_SITE_URL, "posts/a/"), /starting with/);
});
