// Checks the pages in the real export (AC-2, AC-9, AC-13).
// The export is judged against the same inputs that built it: SITE_URL, POSTS_DIR and
// EXPECT_DRAFTS=1 (for a SHOW_DRAFTS=1 build).
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatDate } from "../../lib/dates.ts";
import { getAllPosts, renderMarkdown } from "../../lib/posts.ts";
import { basePathFromSiteUrl, resolveSiteUrl } from "../../lib/site-url.ts";
import { exportHas, htmlFiles, readExport, textFiles } from "../helpers/export.ts";

const drafts = process.env.EXPECT_DRAFTS === "1";
const BASE = basePathFromSiteUrl(resolveSiteUrl(process.env.SITE_URL));
const expected = getAllPosts({ includeDrafts: drafts });
const draftPosts = getAllPosts({ includeDrafts: true }).filter((p) => p.draft);
const OWNER = [
  ["youtube", "https://www.youtube.com/@jqsportsent", "Subscribe on YouTube"],
  ["facebook", "https://www.facebook.com/profile.php?id=61595047721213", "Follow on Facebook"],
  ["x", "https://x.com/jqsportsfinals", "Follow on X"],
] as const;

function decode(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

/** What a reader sees: scripts, styles and tags removed, entities decoded, spaces folded. */
function visibleText(html: string): string {
  return decode(
    html
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

/** The account anchors in a page, in document order, with their visible text. */
function accountAnchors(html: string) {
  return [...html.matchAll(/<a\b([^>]*\bdata-platform="([a-z]+)"[^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({
    platform: m[2],
    tag: m[1],
    href: /\bhref="([^"]*)"/.exec(m[1])?.[1],
    slug: /\bdata-post-slug="([^"]*)"/.exec(m[1])?.[1],
    text: visibleText(m[3]).replace(/\(opens in a new tab\)/, "").trim(),
  }));
}

function checkButtons(html: string, postSlug: string) {
  const anchors = accountAnchors(html);
  assert.deepEqual(anchors.map((a) => a.platform), ["youtube", "facebook", "x"], "D4 order, blog left out");
  for (const [i, [platform, url, label]] of OWNER.entries()) {
    const a = anchors[i];
    assert.equal(a.href, url, `${platform} address exactly as the owner gave it`);
    assert.match(a.tag, /\btarget="_blank"/);
    assert.match(a.tag, /\brel="noopener noreferrer"/);
    assert.equal(a.slug, postSlug);
    assert.equal(a.text, label, `${platform} label`);
  }
}

describe(`pages in the export (${drafts ? "draft preview" : "production"}, base "${BASE || "(empty)"}")`, () => {
  it("home lists the visible posts newest first (ties by slug), or the empty state", () => {
    const html = readExport("index.html");
    if (expected.length === 0) {
      assert.match(visibleText(html), /First highlights coming soon\./);
      return;
    }
    const positions = expected.map((p) => html.indexOf(`href="${BASE}/posts/${p.slug}/"`));
    assert.ok(positions.every((p) => p >= 0), `every visible post linked under "${BASE || "/"}"`);
    assert.deepEqual([...positions].sort((a, b) => a - b), positions, "newest first, ties by slug");
    for (const post of expected) assert.ok(visibleText(html).includes(post.description), `card shows ${post.slug} description`);
  });

  it("home has the account buttons with post_slug home", () => {
    checkButtons(readExport("index.html"), "home");
  });

  it("every visible post has its page with title, date, video, words, league, tags and buttons", () => {
    for (const post of expected) {
      const path = `posts/${post.slug}/index.html`;
      assert.ok(exportHas(path), `${path} exported`);
      const html = readExport(path);
      const text = visibleText(html);
      assert.equal((html.match(/<h1\b/g) ?? []).length, 1, "one h1");
      assert.ok(text.includes(post.title), "title");
      assert.ok(text.includes(formatDate(post.date)), "date as written, no timezone shift");
      assert.match(html, new RegExp(`<time[^>]*dateTime="${post.date}"`, "i"));
      assert.ok(text.includes(post.league === "other" ? "Sports" : post.league), "league");
      for (const tag of post.tags) assert.ok(text.includes(`#${tag}`), `tag ${tag}`);
      const bodyStart = visibleText(renderMarkdown(post.body, BASE)).slice(0, 60);
      assert.ok(text.includes(bodyStart), "the post's own words");

      const iframe = /<iframe\b[^>]*>/.exec(html)?.[0] ?? "";
      assert.match(iframe, new RegExp(`src="https://www\\.youtube-nocookie\\.com/embed/${post.youtubeId}"`));
      assert.match(iframe, /\bloading="lazy"/);
      assert.match(iframe, new RegExp(`\\btitle="Video: [^"]+"`));
      const watch = new RegExp(`<a\\b[^>]*href="https://www\\.youtube\\.com/watch\\?v=${post.youtubeId}"[^>]*>`).exec(html)?.[0] ?? "";
      assert.match(watch, /\btarget="_blank"/, "watch link opens a new tab");
      assert.match(watch, /\brel="noopener noreferrer"/);

      assert.ok(!new RegExp(`\\b${post.draftBy}\\b`).test(text), "draftBy never shown");
      assert.ok(!/draftBy/.test(html), "draftBy not in the page data either");
      checkButtons(html, post.slug);
    }
  });

  it("post body links: outside sites open a new tab, root links carry the base path", () => {
    for (const post of expected) {
      const html = readExport(`posts/${post.slug}/index.html`);
      const body = /<div class="post-body">([\s\S]*?)<\/div>/.exec(html)?.[1] ?? "";
      for (const m of body.matchAll(/<a\b[^>]*>/g)) {
        const href = /\bhref="([^"]*)"/.exec(m[0])?.[1] ?? "";
        if (/^(?:https?:)?\/\//.test(href)) assert.match(m[0], /target="_blank" rel="noopener noreferrer"/, href);
        else if (href.startsWith("/") && BASE) assert.ok(href.startsWith(`${BASE}/`), href);
      }
    }
  });

  it("with no visible post, the build still passes with one noindex coming soon page", () => {
    const path = "posts/coming-soon/index.html";
    if (expected.length === 0) {
      assert.ok(exportHas(path), "static export needs one page for /posts/[slug]");
      const html = readExport(path);
      assert.match(visibleText(html), /First highlights coming soon\./);
      assert.match(html, /<meta name="robots" content="noindex, follow"/);
      assert.equal(accountAnchors(html).length, 0, "no account buttons: post_slug values exist only for posts and home");
    } else {
      assert.ok(!exportHas(path), "the placeholder exists only when nothing is visible");
    }
  });

  it("drafts follow SHOW_DRAFTS (AC-9)", () => {
    assert.ok(draftPosts.length > 0, "the content under test holds at least one draft");
    for (const post of draftPosts) {
      const path = `posts/${post.slug}/index.html`;
      if (drafts) {
        assert.ok(exportHas(path), `${path} in the preview`);
        const html = readExport(path);
        assert.match(html, />Draft</);
        assert.match(html, /<meta name="robots" content="noindex, nofollow"/);
      } else {
        assert.ok(!exportHas(path), `${path} must not be in production`);
        for (const file of textFiles()) {
          const text = readExport(file);
          assert.ok(!text.includes(post.slug), `${file} mentions draft ${post.slug}`);
          assert.ok(!text.includes(post.youtubeId), `${file} holds draft video id ${post.youtubeId}`);
        }
      }
    }
  });

  it("no account URL other than the owner's appears", () => {
    for (const file of htmlFiles()) {
      const html = readExport(file);
      for (const m of html.matchAll(/https?:\/\/(?:www\.)?(?:x\.com|twitter\.com|facebook\.com|youtube\.com\/@)[^"'\s<\\]*/g)) {
        assert.ok(OWNER.some(([, url]) => m[0] === url), `${file}: unexpected account URL ${m[0]}`);
      }
    }
  });
});
