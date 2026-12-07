import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { formatDate, isCalendarDate } from "../../lib/dates.ts";
import { countWords, getAllPosts, getPost, parsePost, POSTS_DIR, readPostFiles, renderMarkdown, sortPosts, validatePosts } from "../../lib/posts.ts";
import { youtubeEmbedUrl, youtubeThumbnailUrl, youtubeWatchUrl } from "../../lib/youtube.ts";

const WORDS = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(" ");

interface Fields {
  [key: string]: string | boolean | string[] | undefined;
}

function postSource(fields: Fields = {}, body = WORDS(80)): string {
  const base: Fields = {
    title: "A test post",
    date: "2026-12-07",
    slug: "a-test-post",
    youtubeId: "abcDEF123_-",
    description: "A short description.",
    league: "NBA",
    draftBy: "Claude",
    ...fields,
  };
  const lines = Object.entries(base)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => (Array.isArray(v) ? `${k}:\n${v.map((t) => `  - ${t}`).join("\n")}` : `${k}: ${typeof v === "string" && /[:#]/.test(v) ? JSON.stringify(v) : v}`));
  return `---\n${lines.join("\n")}\n---\n\n${body}\n`;
}

function file(fields: Fields = {}, body?: string, name?: string) {
  const date = (fields.date as string) ?? "2026-12-07";
  const slug = (fields.slug as string) ?? "a-test-post";
  return { file: name ?? `${date}-${slug}.md`, source: postSource(fields, body) };
}

function errorsOf(fields: Fields, body?: string, name?: string): string[] {
  return parsePost(file(fields, body, name)).errors;
}

describe("post front matter (AC-12)", () => {
  it("accepts a valid post and keeps the date as text", () => {
    const { post, errors } = parsePost(file({ tags: ["dunk", "playoffs"] }));
    assert.deepEqual(errors, []);
    assert.equal(post?.date, "2026-12-07");
    assert.equal(typeof post?.date, "string");
    assert.deepEqual(post?.tags, ["dunk", "playoffs"]);
    assert.equal(post?.draft, false);
  });

  const bad: Array<[string, Fields, RegExp, string?, string?]> = [
    ["a missing title", { title: undefined }, /title is missing/],
    ["a missing youtubeId", { youtubeId: undefined }, /youtubeId is missing/],
    ["a missing draftBy", { draftBy: undefined }, /draftBy is missing/],
    ["a missing date", { date: undefined }, /date is missing/],
    ["a missing slug", { slug: undefined }, /slug is missing/],
    ["a missing description", { description: undefined }, /description is missing/],
    ["a missing league", { league: undefined }, /league is missing/],
    ["an empty title", { title: "\"  \"" }, /title is missing/],
    ["the reserved slug", { slug: "coming-soon" }, /slug "coming-soon" is reserved/],
    ["tags given as text", { tags: "dunk" }, /tags must be a list/],
    ["a 10 character youtubeId", { youtubeId: "abcDEF123_" }, /must be exactly 11 characters/],
    ["a 12 character youtubeId", { youtubeId: "abcDEF123_-x" }, /must be exactly 11 characters/],
    ["a youtubeId with a dot", { youtubeId: "abcDEF123.-" }, /must be exactly 11 characters/],
    ["a 160 character description", { description: "d".repeat(160) }, /160 characters; it must be under 160/],
    ["February 30", { date: "2026-02-30" }, /not a real YYYY-MM-DD day/],
    ["a short date", { date: "2026-2-3" }, /not a real YYYY-MM-DD day/],
    ["a league outside the three", { league: "MLB" }, /league "MLB" must be one of NBA, NFL, other/],
    ["a slug with capitals", { slug: "A-post" }, /slug "A-post" must be lowercase/],
    ["a slug with a double hyphen", { slug: "a--post" }, /must be lowercase/],
    ["draft as text", { draft: "yes" }, /draft must be true or false/],
    ["a 79 word body", {}, /body has 79 words; it needs at least 80/, WORDS(79)],
    ["a file name that does not match", {}, /file name must be "2026-12-07-a-test-post\.md"/, undefined, "post.md"],
  ];
  for (const [name, fields, message, body, fileName] of bad) {
    it(`stops on ${name}`, () => {
      const errors = errorsOf(fields, body, fileName);
      assert.ok(errors.some((e) => message.test(e)), `expected ${message} in ${JSON.stringify(errors)}`);
    });
  }

  it("accepts exactly 80 words and a 159 character description", () => {
    assert.deepEqual(errorsOf({ description: "d".repeat(159) }, WORDS(80)), []);
  });

  it("accepts February 29 in a leap year only", () => {
    assert.deepEqual(errorsOf({ date: "2028-02-29", slug: "leap" }), []);
    assert.ok(errorsOf({ date: "2027-02-29", slug: "leap" }).length > 0);
  });

  it("names every bad file and duplicate slugs, drafts included, in one error", () => {
    const files = [
      file({}, undefined),
      file({ date: "2026-12-06", draft: true }, undefined),
      file({ slug: "other", league: "MLB" }),
    ];
    assert.throws(() => validatePosts(files), (error: Error) => {
      assert.match(error.message, /2026-12-07-a-test-post\.md: slug "a-test-post" is used by 2 posts/);
      assert.match(error.message, /2026-12-06-a-test-post\.md: slug "a-test-post" is used by 2 posts/);
      assert.match(error.message, /2026-12-07-other\.md: league "MLB"/);
      assert.match(error.message, /3 problems/);
      return true;
    });
  });
});

describe("front matter that must never pass or run", () => {
  const raw = (source: string, name = "2026-12-07-a-test-post.md") => parsePost({ file: name, source }).errors;
  const valid = postSource();

  it("refuses a ---js fence and never runs its code", () => {
    const g = globalThis as Record<string, unknown>;
    delete g.__jqRan;
    const evil = `---js\n{ title: (globalThis.__jqRan = 1, "x") }\n---\n\n${WORDS(80)}\n`;
    assert.ok(raw(evil).some((e) => /exactly "---"/.test(e)));
    assert.equal(g.__jqRan, undefined, "front matter code ran");
  });

  it("refuses ---json and ---javascript fences too", () => {
    assert.ok(raw(valid.replace(/^---/, "---json")).some((e) => /exactly "---"/.test(e)));
    assert.ok(raw(valid.replace(/^---/, "---javascript")).some((e) => /exactly "---"/.test(e)));
  });

  it("accepts a BOM and Windows line endings", () => {
    assert.deepEqual(raw(`﻿${valid.replace(/\n/g, "\r\n")}`), []);
  });

  it("says to quote a value YAML reads as a number", () => {
    const errors = raw(valid.replace("youtubeId: abcDEF123_-", "youtubeId: 12345678e90"));
    assert.ok(errors.some((e) => /youtubeId must be text; put it in quotes \(got a number\)/.test(e)), JSON.stringify(errors));
  });

  it("stops on an empty draft line instead of publishing", () => {
    const errors = raw(valid.replace("draftBy: Claude", "draftBy: Claude\ndraft:"));
    assert.ok(errors.some((e) => /draft must be true or false \(got an empty value\)/.test(e)), JSON.stringify(errors));
  });

  it("reports a duplicate slug even when one of the files has other errors", () => {
    const a = file({});
    const b = file({ date: "2026-12-06", league: "MLB" });
    assert.throws(() => validatePosts([a, b]), (error: Error) => {
      assert.match(error.message, /2026-12-06-a-test-post\.md: league "MLB"/);
      assert.match(error.message, /2026-12-07-a-test-post\.md: slug "a-test-post" is used by 2 posts/);
      assert.match(error.message, /2026-12-06-a-test-post\.md: slug "a-test-post" is used by 2 posts/);
      return true;
    });
  });
});

describe("drafts and order (AC-2, AC-9)", () => {
  const dir = mkdtempSync(join(tmpdir(), "jq-posts-"));
  const write = (fields: Fields) => {
    const f = file(fields);
    writeFileSync(join(dir, f.file), f.source);
  };
  write({ date: "2026-12-05", slug: "older" });
  write({ date: "2026-12-07", slug: "b-newest" });
  write({ date: "2026-12-07", slug: "a-newest" });
  write({ date: "2026-12-08", slug: "hidden-draft", draft: true });
  writeFileSync(join(dir, "notes.txt"), "not a post");

  it("leaves drafts out unless asked, newest first, ties by slug", () => {
    assert.deepEqual(getAllPosts({ includeDrafts: false }, dir).map((p) => p.slug), ["a-newest", "b-newest", "older"]);
    assert.deepEqual(getAllPosts({ includeDrafts: true }, dir).map((p) => p.slug), ["hidden-draft", "a-newest", "b-newest", "older"]);
  });

  it("finds a draft by slug only when drafts are included", () => {
    assert.equal(getPost("hidden-draft", { includeDrafts: false }, dir), undefined);
    assert.equal(getPost("hidden-draft", { includeDrafts: true }, dir)?.draft, true);
  });

  it("treats a missing or empty folder as no posts", () => {
    const empty = join(dir, "empty");
    mkdirSync(empty);
    assert.deepEqual(getAllPosts({ includeDrafts: true }, empty), []);
    assert.deepEqual(readPostFiles(join(dir, "missing")), []);
  });

  it("sorts without changing the input", () => {
    const posts = getAllPosts({ includeDrafts: true }, dir);
    const reversed = [...posts].reverse();
    assert.deepEqual(sortPosts(reversed).map((p) => p.slug), posts.map((p) => p.slug));
  });
});

describe("the real content folder", () => {
  it("is valid, and the sample post is a draft with a fake id", () => {
    const all = getAllPosts({ includeDrafts: true }, POSTS_DIR);
    const sample = all.find((p) => p.slug === "sample-draft-layout-check");
    assert.ok(sample, "sample post present");
    assert.equal(sample.draft, true);
    assert.equal(sample.youtubeId, "PLACEHOLDER");
    assert.ok(!getAllPosts({ includeDrafts: false }, POSTS_DIR).some((p) => p.slug === sample.slug));
  });
});

describe("rendering a body", () => {
  it("escapes raw HTML", () => {
    const html = renderMarkdown('Hello <script>alert(1)</script> <img src=x onerror="a()">');
    assert.ok(!html.includes("<script>"));
    assert.ok(!html.includes("<img"));
    assert.match(html, /&lt;script&gt;/);
  });

  it("turns a body h1 into h2", () => {
    assert.equal(renderMarkdown("# Big").trim(), "<h2>Big</h2>");
  });

  it("opens other sites in a new tab and puts root paths under the base path", () => {
    const html = renderMarkdown("[a](https://example.com) [b](/posts/x/) ![c](/img.png) [d](//evil.example)", "/jq-sports");
    assert.match(html, /<a href="https:\/\/example\.com" target="_blank" rel="noopener noreferrer">a<\/a>/);
    assert.match(html, /<a href="\/jq-sports\/posts\/x\/">b<\/a>/);
    assert.match(html, /src="\/jq-sports\/img\.png"/);
    assert.match(html, /<a href="\/\/evil\.example" target="_blank" rel="noopener noreferrer">d<\/a>/);
  });

  it("drops javascript: links", () => {
    assert.ok(!renderMarkdown("[x](javascript:alert(1))").includes('href="javascript'));
  });
});

describe("helpers", () => {
  it("counts words a reader sees", () => {
    assert.equal(countWords("# Title\n\nOne [two](https://x.y/z) `code here` three.\n\n```\nlots of code\n```"), 4);
    assert.equal(countWords("A back-to-back play-by-play win."), 4, "a hyphenated word counts once");
    assert.equal(countWords("Two words.\n\n    indented code is not prose at all\n"), 2, "indented code left out");
    assert.equal(countWords("One.\n\n```\nunclosed fence runs to the end\n"), 1, "unclosed fence left out");
    assert.equal(countWords("![alt words here](/a.png) Only **these** count."), 3, "image alt left out");
  });

  it("formats dates as written, with no timezone shift", () => {
    assert.equal(formatDate("2026-12-07"), "December 7, 2026");
    assert.equal(formatDate("2027-01-01"), "January 1, 2027");
    assert.equal(isCalendarDate("2026-13-01"), false);
    assert.throws(() => formatDate("2026-02-30"));
  });

  it("builds YouTube addresses only from a checked id", () => {
    assert.equal(youtubeEmbedUrl("abcDEF123_-"), "https://www.youtube-nocookie.com/embed/abcDEF123_-");
    assert.equal(youtubeWatchUrl("abcDEF123_-"), "https://www.youtube.com/watch?v=abcDEF123_-");
    assert.equal(youtubeThumbnailUrl("abcDEF123_-"), "https://i.ytimg.com/vi/abcDEF123_-/hqdefault.jpg");
    assert.throws(() => youtubeEmbedUrl("bad/id?x=1"));
  });
});
