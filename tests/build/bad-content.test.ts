// AC-12 at build level: a real `next build` over a bad post stops, naming the file and each problem.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const NEXT_BIN = fileURLToPath(new URL("../../node_modules/next/dist/bin/next", import.meta.url));

test("a bad post stops next build and names the file and its problems (AC-12)", { timeout: 300_000 }, () => {
  const result = spawnSync(process.execPath, [NEXT_BIN, "build"], {
    cwd: ROOT,
    encoding: "utf8",
    env: {
      ...process.env,
      POSTS_DIR: "tests/fixtures/bad-posts",
      EXPORT_DIR: "out-badcontent",
      SITE_URL: "",
      SHOW_DRAFTS: "",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  });
  const output = `${result.stdout}\n${result.stderr}`;
  assert.notEqual(result.status, 0, "the build must fail on bad content");
  assert.match(output, /2026-02-30-bad-fixture\.md: date "2026-02-30" is not a real YYYY-MM-DD day/);
  assert.match(output, /2026-02-30-bad-fixture\.md: youtubeId "short" must be exactly 11 characters/);
  assert.match(output, /2026-02-30-bad-fixture\.md: league "MLB" must be one of NBA, NFL, other/);
  assert.match(output, /2026-02-30-bad-fixture\.md: body has 3 words; it needs at least 80/);
});
