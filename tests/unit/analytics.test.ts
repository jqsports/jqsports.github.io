// Spec 0001, M4: AC-4 (event shape, no personal data), AC-8 (no key value), AC-10 (no key, no analytics).
// A stand in client and a stand in document: no PostHog, no network, and no key value of any kind.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import {
  BUTTON_SELECTOR,
  DEFAULT_POSTHOG_HOST,
  MAX_PENDING,
  OUTBOUND_CLICK,
  analyticsConfig,
  captureOutboundClick,
  landingPageview,
  outboundClickData,
  posthogOptions,
  resolvePosthogHost,
  trimReferrers,
  startAnalytics,
  startOutboundClicks,
  type Capture,
} from "../../lib/analytics.ts";

const ROOT = new URL("../../", import.meta.url).pathname;

type Sent = { event: string; properties: Record<string, string> };
function standInClient(): { capture: Capture; sent: Sent[] } {
  const sent: Sent[] = [];
  return { sent, capture: (event, properties) => void sent.push({ event, properties }) };
}

/** A stand in for an account button: closest() finds it from its icon or label. */
function button(attrs: Record<string, string | null>) {
  const link = { getAttribute: (name: string) => attrs[name] ?? null };
  return {
    closest: (selector: string) => {
      assert.equal(selector, BUTTON_SELECTOR);
      return link;
    },
  };
}
const nowhere = { closest: () => null };

type Listener = (event: { type: string; button?: number; target?: unknown }) => void;
function standInDocument() {
  const listeners = new Map<string, Set<Listener>>();
  return {
    listeners,
    addEventListener(type: string, listener: Listener, options?: { capture?: boolean }) {
      assert.equal(options?.capture, true, "listens in the capture phase");
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type)!.add(listener);
    },
    removeEventListener(type: string, listener: Listener) {
      listeners.get(type)?.delete(listener);
    },
    fire(type: string, target: unknown, buttonNumber = type === "auxclick" ? 1 : 0) {
      for (const l of listeners.get(type) ?? []) l({ type, button: buttonNumber, target });
    },
    count() {
      return [...listeners.values()].reduce((n, s) => n + s.size, 0);
    },
  };
}

const tick = () => new Promise((resolve) => setImmediate(resolve));

test("no key, an empty key or a blank key means analytics is off (AC-10)", () => {
  assert.equal(analyticsConfig(undefined, undefined), null);
  assert.equal(analyticsConfig("", "https://eu.i.posthog.com"), null);
  assert.equal(analyticsConfig("   ", undefined), null);
});

test("with a key, the host defaults to the US region and a set host is used as an origin", () => {
  const stand = "stand-in"; // not a key: any non empty text turns analytics on
  assert.deepEqual(analyticsConfig(stand, undefined), { key: stand, host: DEFAULT_POSTHOG_HOST });
  assert.deepEqual(analyticsConfig(` ${stand} `, " https://eu.i.posthog.com/ "), { key: stand, host: "https://eu.i.posthog.com" });
});

test("a host that is not a bare https origin is refused", () => {
  for (const bad of ["http://us.i.posthog.com", "us.i.posthog.com", "https://us.i.posthog.com/x", "https://a:b@us.i.posthog.com", "https://us.i.posthog.com/?x=1", "https://us.i.posthog.com#x"]) {
    assert.ok("error" in resolvePosthogHost(bad), bad);
    assert.equal(analyticsConfig("stand-in", bad), null, bad);
  }
  assert.deepEqual(resolvePosthogHost(undefined), { host: DEFAULT_POSTHOG_HOST });
});

test("PostHog settings: page views only, nothing personal, no cookies, no outside scripts", () => {
  // The whole object, so any added, dropped or flipped option fails here.
  assert.deepEqual(posthogOptions("https://eu.i.posthog.com"), {
    api_host: "https://eu.i.posthog.com",
    // the spec's six
    capture_pageview: "history_change",
    autocapture: false,
    disable_session_recording: true,
    persistence: "memory",
    person_profiles: "identified_only",
    respect_dnt: true,
    // everything else PostHog could collect or load, off
    capture_pageleave: false,
    rageclick: false,
    capture_dead_clicks: false,
    capture_exceptions: false,
    capture_performance: false,
    enable_heatmaps: false,
    disable_surveys: true,
    disable_product_tours: true,
    disable_conversations: true,
    disable_web_experiments: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    // ad click ids masked in page URLs; no per event campaign properties; referrers cut to origin and path
    mask_personal_data_properties: true,
    save_campaign_params: false,
    before_send: trimReferrers,
  });
});

test("a click on each platform sends exactly one outbound_click with platform and post_slug (AC-4)", () => {
  for (const platform of ["youtube", "facebook", "x"]) {
    const client = standInClient();
    assert.equal(captureOutboundClick(client.capture, platform, "2026-12-07-sample-draft-layout-check"), true);
    assert.deepEqual(client.sent, [{ event: OUTBOUND_CLICK, properties: { platform, post_slug: "2026-12-07-sample-draft-layout-check" } }]);
  }
});

test("any other platform or a slug that is not plain is refused, so nothing else reaches PostHog", () => {
  const client = standInClient();
  for (const [platform, slug] of [
    ["instagram", "home"], ["YouTube", "home"], [null, "home"], [42, "home"],
    ["x", ""], ["x", null], ["x", "Home"], ["x", "a b"], ["x", "x@example.com"], ["x", "../home"],
  ] as const) {
    assert.equal(captureOutboundClick(client.capture, platform, slug), false, `${platform} ${slug}`);
  }
  assert.deepEqual(client.sent, []);
});

test("the click target is found from inside the button, and not outside one", () => {
  assert.deepEqual(outboundClickData(button({ "data-platform": "x", "data-post-slug": "home" })), { platform: "x", postSlug: "home" });
  assert.equal(outboundClickData(nowhere), null);
  assert.equal(outboundClickData(null), null);
  assert.equal(outboundClickData({}), null, "a text node or window has no closest()");
});

test("clicks before PostHog loads wait, then each sends once; later clicks send straight away", async () => {
  const doc = standInDocument();
  const client = standInClient();
  let resolveLoad!: (c: Capture) => void;
  let loads = 0;
  startOutboundClicks(doc, () => {
    loads += 1;
    return new Promise<Capture>((r) => (resolveLoad = r));
  });
  doc.fire("click", button({ "data-platform": "youtube", "data-post-slug": "home" }));
  doc.fire("auxclick", button({ "data-platform": "facebook", "data-post-slug": "home" }));
  doc.fire("click", nowhere);
  assert.equal(client.sent.length, 0, "nothing sends before PostHog loads");
  resolveLoad(client.capture);
  await tick();
  doc.fire("click", button({ "data-platform": "x", "data-post-slug": "some-post" }));
  assert.equal(loads, 1, "PostHog loads once");
  assert.deepEqual(client.sent.map((s) => s.properties), [
    { platform: "youtube", post_slug: "home" },
    { platform: "facebook", post_slug: "home" },
    { platform: "x", post_slug: "some-post" },
  ]);
  assert.ok(client.sent.every((s) => s.event === OUTBOUND_CLICK));
});

test("a right button auxclick is not a visit to the account and sends nothing", async () => {
  const doc = standInDocument();
  const client = standInClient();
  startOutboundClicks(doc, async () => client.capture);
  await tick();
  doc.fire("auxclick", button({ "data-platform": "x", "data-post-slug": "home" }), 2);
  assert.deepEqual(client.sent, []);
});

test("the waiting queue is short, so a slow load never sends a burst", async () => {
  const doc = standInDocument();
  const client = standInClient();
  let resolveLoad!: (c: Capture) => void;
  startOutboundClicks(doc, () => new Promise<Capture>((r) => (resolveLoad = r)));
  for (let i = 0; i < MAX_PENDING + 5; i++) doc.fire("click", button({ "data-platform": "x", "data-post-slug": "home" }));
  resolveLoad(client.capture);
  await tick();
  assert.equal(client.sent.length, MAX_PENDING);
});

test("if PostHog fails to load, analytics stops quietly and removes its listeners", async () => {
  const doc = standInDocument();
  startOutboundClicks(doc, () => Promise.reject(new Error("blocked")));
  assert.equal(doc.count(), 2);
  await tick();
  assert.equal(doc.count(), 0);
});

test("stopping removes the listeners and a late load sends nothing", async () => {
  const doc = standInDocument();
  const client = standInClient();
  let resolveLoad!: (c: Capture) => void;
  const stop = startOutboundClicks(doc, () => new Promise<Capture>((r) => (resolveLoad = r)));
  doc.fire("click", button({ "data-platform": "x", "data-post-slug": "home" }));
  stop();
  assert.equal(doc.count(), 0);
  resolveLoad(client.capture);
  await tick();
  assert.deepEqual(client.sent, []);
});

/** A stand in posthog-js module: records init and capture, never touches the network. */
function standInPosthog() {
  const calls: { init: unknown[][]; capture: Sent[] } = { init: [], capture: [] };
  const posthogModule = {
    default: {
      init: (...args: unknown[]) => void calls.init.push(args),
      capture: (event: string, properties: Record<string, string>) => void calls.capture.push({ event, properties }),
    },
  };
  return { calls, module: posthogModule };
}

test("startAnalytics with no key, an empty key or a blank key never loads posthog-js and adds no listener (AC-10)", async () => {
  for (const key of [undefined, "", "   "]) {
    const doc = standInDocument();
    let loads = 0;
    const stop = startAnalytics({ key, host: undefined }, { target: doc, href: () => "https://site.test/" }, async () => {
      loads += 1;
      return standInPosthog().module;
    });
    await tick();
    assert.equal(loads, 0, `key ${JSON.stringify(key)}: posthog-js loaded`);
    assert.equal(doc.count(), 0, `key ${JSON.stringify(key)}: a listener was added`);
    stop();
  }
});

test("startAnalytics with a refused host stays off too", async () => {
  const doc = standInDocument();
  let loads = 0;
  startAnalytics({ key: "stand-in", host: "http://us.i.posthog.com" }, { target: doc, href: () => "https://site.test/" }, async () => {
    loads += 1;
    return standInPosthog().module;
  });
  await tick();
  assert.equal(loads, 0);
  assert.equal(doc.count(), 0);
});

test("startAnalytics with a key loads posthog-js once, starts it with posthogOptions(), and counts clicks", async () => {
  const doc = standInDocument();
  const ph = standInPosthog();
  let loads = 0;
  // "stand-in" is not a key value: any non empty text turns analytics on.
  startAnalytics({ key: "stand-in", host: undefined }, { target: doc, href: () => "https://site.test/" }, async () => {
    loads += 1;
    return ph.module;
  });
  await tick();
  assert.equal(loads, 1);
  assert.deepEqual(ph.calls.init, [["stand-in", posthogOptions(DEFAULT_POSTHOG_HOST)]]);
  assert.deepEqual(ph.calls.capture, [], "no extra page view when the reader is still on the landing page");
  doc.fire("click", button({ "data-platform": "facebook", "data-post-slug": "home" }));
  assert.deepEqual(ph.calls.capture, [{ event: OUTBOUND_CLICK, properties: { platform: "facebook", post_slug: "home" } }]);
});

test("a reader who moved on before posthog-js loaded still counts the landing page, with no query string", async () => {
  const doc = standInDocument();
  const ph = standInPosthog();
  let href = "https://site.test/jq/?fbclid=PERSONAL#top";
  let resolveLoad!: (m: typeof ph.module) => void;
  startAnalytics({ key: "stand-in", host: undefined }, { target: doc, href: () => href }, () => new Promise((r) => (resolveLoad = r)));
  href = "https://site.test/jq/posts/some-post/";
  resolveLoad(ph.module);
  await tick();
  assert.deepEqual(ph.calls.capture, [
    { event: "$pageview", properties: { $current_url: "https://site.test/jq/", $pathname: "/jq/" } },
  ]);
  assert.ok(!JSON.stringify(ph.calls.capture).includes("PERSONAL"));
});

test("landingPageview: same path (query or hash changes only) is not a missed page view", () => {
  assert.equal(landingPageview("https://site.test/a/", "https://site.test/a/?x=1#y"), null);
  assert.equal(landingPageview("not a url", "https://site.test/"), null);
  assert.deepEqual(landingPageview("https://site.test/a/?gclid=1", "https://site.test/b/"), { $current_url: "https://site.test/a/", $pathname: "/a/" });
});

test("stopping while posthog-js loads starts nothing and sends no landing page view (React dev runs effects twice)", async () => {
  const doc = standInDocument();
  const ph = standInPosthog();
  let href = "https://site.test/";
  let resolveLoad!: (m: typeof ph.module) => void;
  const stop = startAnalytics({ key: "stand-in", host: undefined }, { target: doc, href: () => href }, () => new Promise((r) => (resolveLoad = r)));
  href = "https://site.test/posts/some-post/";
  stop();
  resolveLoad(ph.module);
  await tick();
  assert.deepEqual(ph.calls.init, []);
  assert.deepEqual(ph.calls.capture, []);
  assert.equal(doc.count(), 0);
});

test("trimReferrers cuts every referrer property to origin and path, in properties, $set and $set_once", () => {
  const event = {
    event: "$pageview",
    properties: {
      $referrer: "https://jqsports.github.io/?fbclid=PERSONAL#x",
      $session_entry_referrer: "https://l.facebook.com/l.php?u=PERSONAL",
      $referring_domain: "jqsports.github.io",
      $current_url: "https://jqsports.github.io/posts/a/",
      other: "https://example.test/?keep=1",
    },
    $set_once: { $initial_referrer: "https://www.google.com/search?q=PERSONAL" },
    $set: { $referrer: "$direct" },
  };
  const out = trimReferrers(event);
  assert.equal(out, event, "the same event comes back");
  assert.deepEqual(out.properties, {
    $referrer: "https://jqsports.github.io/",
    $session_entry_referrer: "https://l.facebook.com/l.php",
    $referring_domain: "jqsports.github.io",
    $current_url: "https://jqsports.github.io/posts/a/",
    other: "https://example.test/?keep=1",
  });
  assert.deepEqual(out.$set_once, { $initial_referrer: "https://www.google.com/search" });
  assert.deepEqual(out.$set, { $referrer: "$direct" }, "not an address: unchanged");
  assert.ok(!JSON.stringify(out).match(/PERSONAL/));
  assert.equal(trimReferrers(null), null);
  assert.deepEqual(trimReferrers({}), {});
});

/** Site code: app/, components/, lib/ and any code file at the project root (next.config.ts, instrumentation-client.ts, ...). */
function sourceFiles(): string[] {
  const out: string[] = [];
  const isCode = (name: string) => /\.(ts|tsx|js|jsx|mjs|cjs)$/.test(name);
  for (const name of readdirSync(ROOT)) {
    if (isCode(name) && statSync(join(ROOT, name)).isFile()) out.push(name);
  }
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

test("no identify, alias, group, person property or bootstrap anywhere in the site code (AC-4)", () => {
  const files = sourceFiles();
  assert.ok(files.includes("components/Analytics.tsx") && files.includes("next.config.ts"));
  const personal =
    /\.(identify|alias|group|setPersonProperties|register|register_once|people)\b|\[\s*["'](identify|alias|group|register)["']|\{\s*[^}]*\b(identify|alias)\b[^}]*\}\s*=|["']\$(identify|set|set_once|create_alias)["']|\$set(_once)?\s*:|\bbootstrap\s*:/;
  const offenders = files.filter((f) => personal.test(readFileSync(join(ROOT, f), "utf8")));
  assert.deepEqual(offenders, []);
});

test("posthog-js is only ever loaded with import(), from the analytics provider", () => {
  const files = sourceFiles();
  const read = (f: string) => readFileSync(join(ROOT, f), "utf8");
  // A type only import (lib/analytics.ts types its options from the package) loads nothing.
  const loaders = files.filter((f) =>
    /(^|\n)\s*import\s+(?!type\b)[^;]*?from\s*["']posthog-js(\/[^"']*)?["']|import\s*\(\s*["']posthog-js|require\s*\(\s*["']posthog-js/.test(read(f)),
  );
  assert.deepEqual(loaders, ["components/Analytics.tsx"]);
  const provider = read("components/Analytics.tsx");
  assert.doesNotMatch(provider, /^\s*import\s[^(]*["']posthog-js["']/m, "no static import");
  assert.match(provider, /\(\) => import\("posthog-js"\)/, "handed to startAnalytics as a loader");
  // Literal env reads, so Next inlines the build's values.
  assert.match(provider, /key: process\.env\.NEXT_PUBLIC_POSTHOG_KEY\b/);
  assert.match(provider, /host: process\.env\.NEXT_PUBLIC_POSTHOG_HOST\b/);
});
