// AC-3 (every page's title, description, Open Graph and Twitter card; sitemap; robots), AC-9 (drafts
// stay out of search and the sitemap), AC-11 (every absolute address from SITE_URL), judged against
// the SITE_URL, POSTS_DIR and drafts setting that built the export.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { getAllPosts } from "../../lib/posts.ts";
import { resolveSiteUrl } from "../../lib/site-url.ts";
import { SITE_TAGLINE } from "../../lib/site.ts";
import { exportDir, exportHas, readExport } from "../helpers/export.ts";

const SITE = resolveSiteUrl(process.env.SITE_URL);
const drafts = process.env.EXPECT_DRAFTS === "1";
const visible = getAllPosts({ includeDrafts: drafts });
const published = getAllPosts({ includeDrafts: false });
const allDrafts = getAllPosts({ includeDrafts: true }).filter((p) => p.draft);

function decode(text: string): string {
  return text.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

/** The tags in a page's <head>. */
function head(html: string) {
  const section = /<head>([\s\S]*?)<\/head>/.exec(html)?.[1] ?? "";
  const metas = [...section.matchAll(/<meta\b[^>]*>/g)].map((m) => m[0]);
  const attr = (tag: string, name: string) => {
    const v = new RegExp(`\\b${name}="([^"]*)"`).exec(tag)?.[1];
    return v === undefined ? undefined : decode(v);
  };
  const all = (key: string) =>
    metas.filter((t) => attr(t, "name") === key || attr(t, "property") === key).map((t) => attr(t, "content") ?? "");
  return {
    title: decode(/<title>([\s\S]*?)<\/title>/.exec(section)?.[1]?.trim() ?? ""),
    one: (key: string) => {
      const values = all(key);
      assert.equal(values.length, 1, `exactly one ${key}, found ${values.length}`);
      return values[0];
    },
    all,
    canonical: [...section.matchAll(/<link\b[^>]*rel="canonical"[^>]*>/g)].map((m) => attr(m[0], "href")),
  };
}

interface Page {
  file: string;
  path: string;
  title: string;
  description: string;
  image: string;
  type: "website" | "article";
  noindex: false | "noindex, follow" | "noindex, nofollow";
  published?: string;
}

const pages: Page[] = [
  { file: "index.html", path: "/", title: "JQ Sports", description: SITE_TAGLINE, image: `${SITE}/og.png`, type: "website", noindex: false },
  ...visible.map((p): Page => ({
    file: `posts/${p.slug}/index.html`,
    path: `/posts/${p.slug}/`,
    title: `${p.title} | JQ Sports`,
    description: p.description,
    image: `https://i.ytimg.com/vi/${p.youtubeId}/hqdefault.jpg`,
    type: "article",
    noindex: p.draft ? "noindex, nofollow" : false,
    published: p.date,
  })),
  ...(visible.length === 0
    ? [{ file: "posts/coming-soon/index.html", path: "/posts/coming-soon/", title: "Coming soon | JQ Sports", description: SITE_TAGLINE, image: `${SITE}/og.png`, type: "website", noindex: "noindex, follow" } as Page]
    : []),
];

describe(`metadata in the export (SITE_URL ${SITE})`, () => {
  it("every content page has title, description, canonical, Open Graph and Twitter card (AC-3)", () => {
    for (const page of pages) {
      const h = head(readExport(page.file));
      const where = page.file;
      assert.equal(h.title, page.title, `${where} title`);
      const description = h.one("description");
      assert.ok(description.length > 0, `${where} description`);
      assert.equal(description, page.description, `${where} description (front matter for posts, the tagline otherwise)`);
      assert.deepEqual(h.canonical, [`${SITE}${page.path}`], `${where} canonical`);
      assert.equal(h.one("og:url"), `${SITE}${page.path}`, `${where} og:url`);
      assert.equal(h.one("og:title"), page.title, `${where} og:title`);
      assert.equal(h.one("og:description"), description, `${where} og:description`);
      assert.equal(h.one("og:type"), page.type, `${where} og:type`);
      assert.equal(h.one("og:site_name"), "JQ Sports");
      assert.equal(h.one("og:image"), page.image, `${where} og:image`);
      assert.equal(h.one("twitter:card"), "summary_large_image", `${where} twitter:card`);
      assert.equal(h.one("twitter:title"), page.title);
      assert.equal(h.one("twitter:description"), description, `${where} twitter:description`);
      assert.equal(h.one("twitter:image"), page.image, `${where} twitter:image`);
      if (page.type === "article") assert.match(h.one("article:published_time"), new RegExp(`^${page.published}`), `${where} published_time`);
      const robots = h.all("robots");
      if (page.noindex) assert.deepEqual(robots, [page.noindex], `${where} robots`);
      else assert.deepEqual(robots, [], `${where} must be indexable`);
    }
  });

  it("the 404 page has a title, a description and noindex, but no canonical", () => {
    assert.ok(exportHas("404.html"), "404.html is what GitHub Pages serves for unknown addresses");
    for (const file of ["404.html", "_not-found/index.html"].filter(exportHas)) {
      const h = head(readExport(file));
      assert.equal(h.title, "Page not found | JQ Sports");
      assert.equal(h.one("description"), SITE_TAGLINE);
      assert.equal(h.one("og:title"), "Page not found | JQ Sports");
      assert.equal(h.one("twitter:title"), "Page not found | JQ Sports");
      assert.deepEqual(h.all("robots"), ["noindex"]);
      assert.deepEqual(h.canonical, []);
      assert.deepEqual(h.all("og:url"), [], "no og:url pointing elsewhere");
    }
  });

  it("og.png is a real 1200 x 630 PNG at SITE_URL/og.png, with the base path once", () => {
    const png = readFileSync(join(exportDir(), "og.png"));
    assert.deepEqual([...png.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], "PNG signature");
    assert.equal(png.readUInt32BE(16), 1200);
    assert.equal(png.readUInt32BE(20), 630);
    const base = new URL(SITE).pathname.replace(/\/$/, "");
    if (base) assert.ok(!readExport("index.html").includes(`${base}${base}/`), "base path doubled");
  });

  it("the sitemap lists home and every published post, never a draft or the placeholder (AC-3, AC-9)", () => {
    assert.ok(exportHas("sitemap.xml"));
    const xml = readExport("sitemap.xml");
    const locs = [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => decode(m[1]));
    assert.deepEqual(locs, [`${SITE}/`, ...published.map((p) => `${SITE}/posts/${p.slug}/`)]);
    for (const p of allDrafts) assert.ok(!xml.includes(p.slug), `draft ${p.slug} in sitemap`);
    assert.ok(!xml.includes("coming-soon"));
    for (const p of published) assert.match(xml, new RegExp(`<loc>${SITE.replace(/[.]/g, "\\.")}/posts/${p.slug}/</loc>\\s*<lastmod>${p.date}`));
    const homeEntry = /<url>\s*<loc>[^<]*<\/loc>([\s\S]*?)<\/url>/.exec(xml)?.[1] ?? "";
    const homeLastmod = /<lastmod>([^<]*)<\/lastmod>/.exec(homeEntry)?.[1];
    assert.equal(homeLastmod?.slice(0, 10), published[0]?.date, "home lastmod is the newest published post, never a draft");
  });

  it("robots.txt allows crawling and points at the sitemap (AC-3, AC-11)", () => {
    const robots = readExport("robots.txt");
    assert.match(robots, /^User-Agent: \*$/m);
    assert.match(robots, /^Allow: \/$/m);
    assert.ok(!/^Disallow: \/\s*$/m.test(robots));
    assert.match(robots, new RegExp(`^Sitemap: ${SITE.replace(/[.]/g, "\\.")}/sitemap\\.xml$`, "m"));
  });

  it("every page links the JQ icons under the base path, and the stock favicon is gone", () => {
    const base = new URL(SITE).pathname.replace(/\/$/, "");
    assert.ok(exportHas("icon.svg"));
    const png = readFileSync(join(exportDir(), "apple-touch-icon.png"));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [180, 180], "180 x 180 PNG");
    assert.ok(!exportHas("favicon.ico"), "create-next-app favicon must not ship");
    for (const page of pages.map((p) => p.file).concat("404.html")) {
      const links = [...readExport(page).matchAll(/<link\b[^>]*rel="(?:icon|apple-touch-icon|shortcut icon)"[^>]*>/g)].map((m) => m[0]);
      assert.deepEqual(
        links,
        [
          `<link rel="icon" href="${base}/icon.svg" type="image/svg+xml" sizes="any"/>`,
          `<link rel="apple-touch-icon" href="${base}/apple-touch-icon.png" sizes="180x180" type="image/png"/>`,
        ],
        `${page} icon links`,
      );
    }
  });
});
