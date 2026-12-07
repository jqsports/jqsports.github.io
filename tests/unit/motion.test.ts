// Spec 0001, M5, AC-5: the desktop gate rules, and source checks that keep the 3D hero inside the
// owner's Three.js lessons 1 to 33 and every GSAP start state behind reduced motion.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { DESKTOP, HERO_MIN_WIDTH, HERO_QUERY, MOTION_OK, canUseWebGL, cappedPixelRatio, headerHidden, titleWords } from "../../lib/motion.ts";

const ROOT = new URL("../../", import.meta.url).pathname;
const read = (f: string) => readFileSync(join(ROOT, f), "utf8");

test("the 3D hero query is desktop wider than 1024 px and motion allowed", () => {
  assert.equal(HERO_MIN_WIDTH, 1025);
  assert.equal(DESKTOP, "(min-width: 1025px)");
  assert.equal(MOTION_OK, "(prefers-reduced-motion: no-preference)");
  assert.equal(HERO_QUERY, "(min-width: 1025px) and (prefers-reduced-motion: no-preference)");
});

test("canUseWebGL: yes with WebGL 2 or 1, releasing the test context; no without, or on any error", () => {
  let released = 0;
  const context = { getExtension: (name: string) => (name === "WEBGL_lose_context" ? { loseContext: () => void (released += 1) } : null) };
  assert.equal(canUseWebGL(() => ({ getContext: (kind: string) => (kind === "webgl2" ? context : null) })), true);
  assert.equal(canUseWebGL(() => ({ getContext: (kind: string) => (kind === "webgl" ? context : null) })), true);
  assert.equal(released, 2);
  assert.equal(canUseWebGL(() => ({ getContext: () => ({ getExtension: () => null }) })), true, "no lose extension is fine");
  assert.equal(canUseWebGL(() => ({ getContext: () => null })), false);
  assert.equal(
    canUseWebGL(() => {
      throw new Error("no canvas");
    }),
    false,
  );
  assert.equal(
    canUseWebGL(() => ({
      getContext: () => {
        throw new Error("blocked");
      },
    })),
    false,
  );
});

test("pixel ratio is capped at 2 and sane for odd values", () => {
  assert.equal(cappedPixelRatio(1), 1);
  assert.equal(cappedPixelRatio(1.5), 1.5);
  assert.equal(cappedPixelRatio(3), 2);
  assert.equal(cappedPixelRatio(undefined), 1);
  assert.equal(cappedPixelRatio(0), 1);
  assert.equal(cappedPixelRatio(Number.NaN), 1);
});

test("titleWords splits on any spaces and drops empties", () => {
  assert.deepEqual(titleWords("JQ Sports"), ["JQ", "Sports"]);
  assert.deepEqual(titleWords("  JQ   Sports  Live "), ["JQ", "Sports", "Live"]);
  assert.deepEqual(titleWords(""), []);
});

test("the header hides only while scrolling down past the threshold, and shows near the top or on any scroll up", () => {
  assert.equal(headerHidden(false, 40, 1), false, "near the top it always shows");
  assert.equal(headerHidden(true, 0, 0), false);
  assert.equal(headerHidden(false, 400, 1), true);
  assert.equal(headerHidden(true, 400, -1), false);
  assert.equal(headerHidden(true, 400, 0), true, "no movement keeps the state");
  assert.equal(headerHidden(false, 400, 0), false);
});

// ---- source checks ----

function codeFiles(): string[] {
  const out: string[] = [];
  const isCode = (n: string) => /\.(ts|tsx|js|jsx|mjs|cjs)$/.test(n);
  for (const name of readdirSync(ROOT)) if (isCode(name) && statSync(join(ROOT, name)).isFile()) out.push(name);
  for (const dir of ["app", "components", "lib"]) {
    const walk = (d: string) => {
      for (const name of readdirSync(d)) {
        const full = join(d, name);
        if (statSync(full).isDirectory()) walk(full);
        else if (isCode(name)) out.push(relative(ROOT, full));
      }
    };
    walk(join(ROOT, dir));
  }
  return out;
}

const LESSON_API = new Set([
  "Scene",
  "PerspectiveCamera",
  "WebGLRenderer",
  "Mesh",
  "SphereGeometry",
  "TorusGeometry",
  "MeshLambertMaterial",
  "AmbientLight",
  "SpotLight",
]);

test("only components/hero3d/scene.ts imports three, and only the lesson 1 to 33 pieces (AC-5)", () => {
  const importers = codeFiles().filter((f) => /from\s*["']three(\/[^"']*)?["']|import\s*\(\s*["']three/.test(read(f)));
  assert.deepEqual(importers, ["components/hero3d/scene.ts"]);
  const source = read("components/hero3d/scene.ts");
  const imports = [...source.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']three["']/g)];
  assert.equal(imports.length, 1, "one import from three");
  const names = imports[0][1].split(",").map((s) => s.trim()).filter(Boolean);
  assert.deepEqual(names.filter((n) => !LESSON_API.has(n)), [], "a Three.js piece beyond lesson 33");
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
  assert.doesNotMatch(code, /three\/(examples|addons)|lil-gui|TextureLoader|GLTF|shadowMap|castShadow|receiveShadow|OrbitControls/);
  assert.match(source, /MeshLambertMaterial\(/);
  assert.match(source, /setPixelRatio\(cappedPixelRatio\(/, "pixel ratio capped");
  assert.match(code, /canvas\.addEventListener\(\s*"webglcontextlost"/, "context loss handled");
  assert.match(code, /if \(!contextLost\) renderer\.forceContextLoss\(\)/, "the context is released on stop");
  assert.match(code, /new IntersectionObserver\(/);
  assert.match(code, /intersection\.observe\(box\)/, "pauses off screen");
  assert.match(code, /document\.addEventListener\("visibilitychange"/, "pauses in a hidden tab");
  for (const freed of ["ballGeometry.dispose()", "ballMaterial.dispose()", "ringGeometry.dispose()", "ringMaterial.dispose()", "renderer.dispose()", "canvas.remove()"]) {
    assert.ok(source.includes(freed), `stop() must call ${freed}`);
  }
});

test("the scene is reached only through import() in the gate, after the desktop, motion and WebGL checks", () => {
  const loaders = codeFiles().filter((f) => /["']\.\/scene["']|hero3d\/scene/.test(read(f)));
  assert.deepEqual(loaders, ["components/hero3d/Hero3D.tsx"]);
  const gate = read("components/hero3d/Hero3D.tsx");
  assert.doesNotMatch(gate, /^\s*import\s[^(]*["']\.\/scene["']/m, "no static import");
  const at = (s: string) => {
    const i = gate.indexOf(s);
    assert.ok(i >= 0, `missing: ${s}`);
    return i;
  };
  const load = at('await import("./scene")');
  assert.ok(at("window.matchMedia(HERO_QUERY)") < load);
  assert.ok(at("!query.matches) return;") < load);
  assert.ok(at("canUseWebGL(") < load);
  assert.match(gate, /query\.addEventListener\("change"/, "a media change stops or restarts it");
});

test("GSAP is registered once, in components/motion/gsap.ts, and every motion runs inside matchMedia(MOTION_OK)", () => {
  const files = codeFiles();
  const direct = files.filter((f) =>
    /from\s*["'](gsap(\/[^"']*)?|@gsap\/react)["']|(import|require)\s*\(\s*["'](gsap|@gsap\/react)/.test(read(f)),
  );
  assert.deepEqual(direct, ["components/motion/gsap.ts"]);
  const registrations = files.flatMap((f) => [...read(f).matchAll(/registerPlugin\(/g)].map(() => f));
  assert.deepEqual(registrations, ["components/motion/gsap.ts"]);
  // Any file that uses the shared module, however the path is written.
  const users = files.filter((f) => f !== "components/motion/gsap.ts" && /from\s*["'][^"']*\/gsap(\.ts)?["']/.test(read(f)));
  assert.ok(users.length >= 2);
  const MOTION_CALL = /\bgsap\.(from|to|set|fromTo|timeline|quickTo|quickSetter|effects)\b|ScrollTrigger\.(create|observe|batch)\(/g;
  for (const f of users) {
    const source = read(f);
    assert.match(source, /useGSAP\(/, `${f}: through useGSAP`);
    assert.match(source, /\{\s*scope:\s*ref\s*\}/, `${f}: with a scope`);
    const gates = gateBodies(source);
    assert.ok(gates.length >= 1, `${f}: motion only inside gsap.matchMedia(MOTION_OK)`);
    // Every motion call sits inside the body of an mm.add(MOTION_OK, () => { ... }) callback.
    let calls = 0;
    for (const m of source.matchAll(MOTION_CALL)) {
      calls += 1;
      assert.ok(gates.some(([open, close]) => m.index! > open && m.index! < close), `${f}: ${m[0]} outside the reduced motion gate`);
    }
    assert.ok(calls >= 1, `${f}: found no motion call; the check would prove nothing`);
  }
});

test("the header motion is wired to headerHidden, never hides a focused link, and cleans up", () => {
  const code = read("components/motion/HeaderMotion.tsx");
  assert.match(code, /headerHidden\(hidden, window\.scrollY, self\.deltaY > 0 \? 1 : self\.deltaY < 0 \? -1 : 0\)/, "down is 1, up is -1");
  assert.match(code, /&&\s*!header\.contains\(document\.activeElement\)/, "no hiding while focus is inside");
  assert.match(code, /header\.addEventListener\("focusin", onFocus\)/);
  assert.match(code, /header\.removeEventListener\("focusin", onFocus\)/);
  assert.match(code, /observer\.kill\(\)/);
  assert.match(code, /slide\.kill\(\)/);
  assert.match(code, /clearProps: "transform"/, "no transform left behind when motion turns off");
  assert.doesNotMatch(code, /end:\s*"max"/, "no measured scroll range (it goes stale after client navigation)");
});

test("the scene removes its context loss listener before releasing the context, and disposes first", () => {
  const code = read("components/hero3d/scene.ts");
  const removed = code.indexOf('canvas.removeEventListener("webglcontextlost"');
  const disposed = code.indexOf("renderer.dispose()");
  const released = code.indexOf("renderer.forceContextLoss()");
  assert.ok(removed > 0 && disposed > 0 && released > 0);
  assert.ok(removed < released && disposed < released);
});

/** The [open, close] brace positions of each mm.add(MOTION_OK, () => { ... }) callback body. */
function gateBodies(source: string): [number, number][] {
  const bodies: [number, number][] = [];
  for (const m of source.matchAll(/mm\.add\(MOTION_OK,\s*\(\)\s*=>\s*\{/g)) {
    const open = m.index! + m[0].length - 1;
    let depth = 0;
    for (let i = open; i < source.length; i++) {
      if (source[i] === "{") depth += 1;
      else if (source[i] === "}" && --depth === 0) {
        bodies.push([open, i]);
        break;
      }
    }
  }
  return bodies;
}

test("the gate check rejects motion outside the matchMedia callback (a self test of gateBodies)", () => {
  const inside = 'mm.add(MOTION_OK, () => { gsap.from("x", { y: 1 }); });';
  const outside = `${inside}\ngsap.from("y", { opacity: 0 });`;
  const [[open, close]] = gateBodies(outside);
  assert.ok(inside.indexOf("gsap.from") > open && inside.indexOf("gsap.from") < close);
  assert.ok(outside.lastIndexOf("gsap.from") > close);
});
