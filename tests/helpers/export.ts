// Helpers for tests that read the real static export (out/ by default).
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { basePathFromSiteUrl, resolveSiteUrl } from "../../lib/site-url.ts";

export const ROOT = new URL("../../", import.meta.url).pathname;

/** The export folder under test: EXPORT_DIR if set (the base path build), else out/. */
export function exportDir(): string {
  return join(ROOT, process.env.EXPORT_DIR ?? "out");
}

/** Every file under a folder, as paths relative to it. */
export function listFiles(dir: string): string[] {
  const found: string[] = [];
  const walk = (current: string) => {
    for (const name of readdirSync(current)) {
      const full = join(current, name);
      if (statSync(full).isDirectory()) walk(full);
      else found.push(relative(dir, full));
    }
  };
  walk(dir);
  return found.sort();
}

export function readExport(path: string): string {
  return readFileSync(join(exportDir(), path), "utf8");
}

export function exportHas(path: string): boolean {
  return existsSync(join(exportDir(), path));
}

/** All .html files in the export. */
export function htmlFiles(): string[] {
  return listFiles(exportDir()).filter((f) => f.endsWith(".html"));
}

/** The base path of the export under test: from the same SITE_URL that built it, read as next.config.ts reads it. */
export const BASE_PATH = basePathFromSiteUrl(resolveSiteUrl(process.env.SITE_URL));

/** Every script a page asks for before any code runs: script tags and script preloads, as written in the HTML. */
export function firstLoadScripts(): Set<string> {
  const found = new Set<string>();
  for (const page of htmlFiles()) {
    const html = readExport(page);
    for (const m of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)) found.add(m[1]);
    for (const m of html.matchAll(/<link\b[^>]*\brel="(?:preload|modulepreload)"[^>]*>/g)) {
      const href = /\bhref="([^"]+)"/.exec(m[0])?.[1];
      if (href && (/\bas="script"/.test(m[0]) || /modulepreload/.test(m[0]) || href.endsWith(".js"))) found.add(href);
    }
  }
  return found;
}

/** A script address from the HTML as a path inside the export folder (base path removed). */
export function exportPath(src: string): string {
  const path = new URL(src, "https://site.invalid").pathname;
  if (!path.startsWith(`${BASE_PATH}/`)) throw new Error(`${src} is not under the base path ${BASE_PATH || "/"}`);
  return decodeURIComponent(path.slice(BASE_PATH.length + 1));
}

/** Text files worth scanning for leaks (html, js, css, txt, xml, json). */
export function textFiles(): string[] {
  return listFiles(exportDir()).filter((f) => /\.(html|js|css|txt|xml|json|map)$/.test(f));
}
