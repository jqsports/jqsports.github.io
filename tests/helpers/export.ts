// Helpers for tests that read the real static export (out/ by default).
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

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

/** Text files worth scanning for leaks (html, js, css, txt, xml, json). */
export function textFiles(): string[] {
  return listFiles(exportDir()).filter((f) => /\.(html|js|css|txt|xml|json|map)$/.test(f));
}
