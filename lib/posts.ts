// Posts from content/posts/*.md (spec 0001: data model, AC-2, AC-9, AC-12).
// Every file is checked, drafts included; one draft filter decides what is shown.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import matter from "gray-matter";
import yaml from "js-yaml";
import MarkdownIt from "markdown-it";
import { isCalendarDate } from "./dates.ts";
import { isYoutubeId } from "./youtube.ts";

export const LEAGUES = ["NBA", "NFL", "other"] as const;
export type League = (typeof LEAGUES)[number];

export interface Post {
  /** The file name, for error messages. */
  file: string;
  title: string;
  date: string;
  slug: string;
  youtubeId: string;
  description: string;
  league: League;
  tags: string[];
  /** Who drafted it. Kept for the record, never shown on the page. */
  draftBy: string;
  draft: boolean;
  /** The Markdown body, rendered with renderMarkdown. */
  body: string;
  wordCount: number;
}

export interface SourceFile {
  file: string;
  source: string;
}

/**
 * The posts folder. POSTS_DIR in the environment points the build at a test fixture folder
 * (tests only; never set in the Pages workflow).
 */
export const POSTS_DIR = process.env.POSTS_DIR ? resolve(process.env.POSTS_DIR) : join(process.cwd(), "content", "posts");
export const MIN_WORDS = 80;
export const MAX_DESCRIPTION = 160;
/** Kept for the page shown when no post is visible yet (lib/content.ts), so no post may use it. */
export const RESERVED_SLUGS: readonly string[] = ["coming-soon"];
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const REQUIRED = ["title", "date", "slug", "youtubeId", "description", "league", "draftBy"] as const;

function onlyYaml(): never {
  throw new Error("only YAML front matter is allowed (the first line must be exactly ---)");
}

/**
 * Front matter through js-yaml's JSON schema, so an unquoted 2026-12-07 stays text.
 * gray-matter also has JavaScript (eval) and JSON engines picked by a "---js" style fence;
 * they are replaced so a post file can never run code at build time.
 */
const MATTER_OPTIONS = {
  language: "yaml",
  engines: {
    yaml: (text: string) => (yaml.load(text, { schema: yaml.JSON_SCHEMA }) ?? {}) as object,
    javascript: onlyYaml,
    js: onlyYaml,
    json: onlyYaml,
    coffee: onlyYaml,
    coffeescript: onlyYaml,
    cson: onlyYaml,
    toml: onlyYaml,
  },
};

/** The opening fence must be exactly "---" (after an optional BOM), or the file has no front matter. */
function fenceProblem(source: string): string | undefined {
  const firstLine = source.replace(/^﻿/, "").split(/\r?\n/, 1)[0] ?? "";
  if (firstLine.startsWith("---") && firstLine.trimEnd() !== "---") {
    return `front matter must open with a line of exactly "---", found "${firstLine.slice(0, 20)}"`;
  }
  return undefined;
}

const wordCounter = new MarkdownIt({ html: false, linkify: false, typographer: false });

/**
 * Counts the words a reader sees: the text of paragraphs, headings, lists and link labels.
 * Code (inline, fenced, indented), images, link targets and raw HTML are left out.
 * A hyphenated word ("back-to-back") counts once.
 */
export function countWords(markdown: string): number {
  let count = 0;
  for (const block of wordCounter.parse(markdown, {})) {
    if (block.type !== "inline") continue;
    for (const token of block.children ?? []) {
      if (token.type !== "text") continue;
      count += token.content.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
    }
  }
  return count;
}

function text(value: unknown): string | undefined {
  return typeof value === "string" ? value.trim() : undefined;
}

function describeType(value: unknown): string {
  if (value === null) return "an empty value";
  if (Array.isArray(value)) return "a list";
  return `a ${typeof value}`;
}

interface Parsed {
  post?: Post;
  /** The slug as written, kept even when the file has other errors, for the duplicate check. */
  slug?: string;
  errors: string[];
}

/** Checks one file. Returns the post, or the list of problems with it. */
export function parsePost({ file, source }: SourceFile): Parsed {
  const fence = fenceProblem(source);
  if (fence) return { errors: [fence] };

  const errors: string[] = [];
  let data: Record<string, unknown>;
  let body: string;
  try {
    const parsed = matter(source, MATTER_OPTIONS);
    data = parsed.data as Record<string, unknown>;
    body = parsed.content;
  } catch (error) {
    return { errors: [`front matter could not be read (${(error as Error).message.split("\n")[0]})`] };
  }

  for (const field of REQUIRED) {
    const value = data[field];
    if (!(field in data) || value === null || (typeof value === "string" && value.trim() === "")) {
      errors.push(`${field} is missing`);
    } else if (typeof value !== "string") {
      errors.push(`${field} must be text; put it in quotes (got ${describeType(value)})`);
    }
  }

  const title = text(data.title) ?? "";
  const date = text(data.date) ?? "";
  const slug = text(data.slug) ?? "";
  const youtubeId = text(data.youtubeId) ?? "";
  const description = text(data.description) ?? "";
  const league = text(data.league) ?? "";
  const draftBy = text(data.draftBy) ?? "";

  if (date && !isCalendarDate(date)) errors.push(`date "${date}" is not a real YYYY-MM-DD day`);
  if (slug && !SLUG_PATTERN.test(slug)) {
    errors.push(`slug "${slug}" must be lowercase a-z and 0-9 joined by single hyphens`);
  } else if (RESERVED_SLUGS.includes(slug)) {
    errors.push(`slug "${slug}" is reserved for the site; pick another`);
  }
  if (youtubeId && !isYoutubeId(youtubeId)) {
    errors.push(`youtubeId "${youtubeId}" must be exactly 11 characters of A-Z a-z 0-9 _ -`);
  }
  if (description && [...description].length >= MAX_DESCRIPTION) {
    errors.push(`description is ${[...description].length} characters; it must be under ${MAX_DESCRIPTION}`);
  }
  if (league && !(LEAGUES as readonly string[]).includes(league)) {
    errors.push(`league "${league}" must be one of ${LEAGUES.join(", ")}`);
  }

  let tags: string[] = [];
  if ("tags" in data) {
    const raw = data.tags;
    if (!Array.isArray(raw) || raw.some((tag) => typeof tag !== "string" || tag.trim() === "")) {
      errors.push("tags must be a list of non empty text values");
    } else {
      tags = raw.map((tag: string) => tag.trim());
    }
  }

  // Only a missing draft line means "not a draft". An empty or wrong value stops the build (AC-9).
  let draft = false;
  if ("draft" in data) {
    if (typeof data.draft !== "boolean") errors.push(`draft must be true or false (got ${describeType(data.draft)})`);
    else draft = data.draft;
  }

  const wordCount = countWords(body);
  if (wordCount < MIN_WORDS) errors.push(`body has ${wordCount} words; it needs at least ${MIN_WORDS}`);

  if (date && slug && file !== `${date}-${slug}.md`) {
    errors.push(`file name must be "${date}-${slug}.md"`);
  }

  if (errors.length > 0) return { errors, slug: slug || undefined };
  return {
    errors,
    slug,
    post: {
      file,
      title,
      date,
      slug,
      youtubeId,
      description,
      league: league as League,
      tags,
      draftBy,
      draft,
      body,
      wordCount,
    },
  };
}

/** Checks every file and the slugs across all of them. Throws once, naming each bad file. */
export function validatePosts(files: readonly SourceFile[]): Post[] {
  const problems: string[] = [];
  const posts: Post[] = [];
  const bySlug = new Map<string, string[]>();
  for (const file of files) {
    const { post, slug, errors } = parsePost(file);
    for (const error of errors) problems.push(`${file.file}: ${error}`);
    if (post) posts.push(post);
    if (slug) bySlug.set(slug, [...(bySlug.get(slug) ?? []), file.file]);
  }

  for (const [slug, owners] of bySlug) {
    if (owners.length > 1) {
      for (const owner of owners) problems.push(`${owner}: slug "${slug}" is used by ${owners.length} posts`);
    }
  }

  if (problems.length > 0) {
    throw new Error(`Post content is not valid (${problems.length} problem${problems.length === 1 ? "" : "s"}):\n  - ${problems.join("\n  - ")}`);
  }
  return posts;
}

/** Reads every .md file in the posts folder. A missing or empty folder means no posts. */
export function readPostFiles(dir = POSTS_DIR): SourceFile[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => ({ file: name, source: readFileSync(join(dir, name), "utf8") }));
}

/** True only for a local preview build with SHOW_DRAFTS=1 (AC-9). */
export function showDrafts(): boolean {
  return process.env.SHOW_DRAFTS === "1";
}

/** Newest first; ties broken by slug A to Z. */
export function sortPosts(posts: readonly Post[]): Post[] {
  return [...posts].sort((a, b) => (a.date === b.date ? a.slug.localeCompare(b.slug) : a.date < b.date ? 1 : -1));
}

/** The one draft filter. The list and the post pages pass showDrafts(); the sitemap passes false. */
export function getAllPosts({ includeDrafts }: { includeDrafts: boolean }, dir = POSTS_DIR): Post[] {
  const posts = validatePosts(readPostFiles(dir));
  return sortPosts(includeDrafts ? posts : posts.filter((post) => !post.draft));
}

export function getPost(slug: string, { includeDrafts }: { includeDrafts: boolean }, dir = POSTS_DIR): Post | undefined {
  return getAllPosts({ includeDrafts }, dir).find((post) => post.slug === slug);
}

function createRenderer(basePath: string) {
  const md = new MarkdownIt({ html: false, linkify: false, typographer: false });

  // The title is the page's only h1, so a body h1 becomes h2.
  md.core.ruler.push("demote_h1", (state) => {
    for (const token of state.tokens) {
      if ((token.type === "heading_open" || token.type === "heading_close") && token.tag === "h1") {
        token.tag = "h2";
      }
    }
  });

  // Links to other sites (http, https or "//host") open in a new tab; root paths get the base path (AC-11).
  md.core.ruler.push("site_links", (state) => {
    for (const block of state.tokens) {
      for (const token of block.children ?? []) {
        if (token.type === "image") {
          const src = String(token.attrGet("src") ?? "");
          if (src.startsWith("/") && !src.startsWith("//")) token.attrSet("src", `${basePath}${src}`);
          continue;
        }
        if (token.type !== "link_open") continue;
        const href = String(token.attrGet("href") ?? "");
        if (/^(?:https?:)?\/\//i.test(href)) {
          token.attrSet("target", "_blank");
          token.attrSet("rel", "noopener noreferrer");
        } else if (href.startsWith("/")) {
          token.attrSet("href", `${basePath}${href}`);
        }
      }
    }
  });
  return md;
}

/** Renders a post body to HTML with raw HTML switched off. */
export function renderMarkdown(markdown: string, basePath = ""): string {
  return createRenderer(basePath).render(markdown);
}
