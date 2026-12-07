// PostHog click counting (spec 0001, M4: AC-4, AC-8, AC-10). Pure and browser free, so
// node --test can check it with a stand in client. The browser wiring is components/Analytics.tsx.
// Keys by name only: NEXT_PUBLIC_POSTHOG_KEY and NEXT_PUBLIC_POSTHOG_HOST. No key value lives here.
import type { PostHog } from "posthog-js";

/** posthog-js init options, typed from the installed version (the package does not export its config type). */
type InitOptions = NonNullable<Parameters<PostHog["init"]>[1]>;

export const OUTBOUND_CLICK = "outbound_click";
export const PLATFORMS = ["youtube", "facebook", "x"] as const;
export type Platform = (typeof PLATFORMS)[number];

/** Used only when a key is set and no host is (the build warns). The owner confirms the region. */
export const DEFAULT_POSTHOG_HOST = "https://us.i.posthog.com";

export type AnalyticsConfig = { key: string; host: string };

/**
 * The host as a bare https origin, or an error message. Empty means the default.
 * Anything with a path, query, credentials or plain http is refused.
 */
export function resolvePosthogHost(raw: string | undefined): { host: string } | { error: string } {
  const value = (raw ?? "").trim();
  if (value === "") return { host: DEFAULT_POSTHOG_HOST };
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { error: `NEXT_PUBLIC_POSTHOG_HOST is not a valid address` };
  }
  if (url.protocol !== "https:") return { error: "NEXT_PUBLIC_POSTHOG_HOST must start with https://" };
  if (url.username || url.password) return { error: "NEXT_PUBLIC_POSTHOG_HOST must not hold a user name or password" };
  if ((url.pathname !== "/" && url.pathname !== "") || url.search || url.hash || /[?#]/.test(value)) {
    return { error: "NEXT_PUBLIC_POSTHOG_HOST must be just the host, like https://us.i.posthog.com" };
  }
  return { host: url.origin };
}

/**
 * The analytics settings, or null when analytics is off (AC-10): no key, an empty key,
 * or a host the build would have refused.
 */
export function analyticsConfig(key: string | undefined, host: string | undefined): AnalyticsConfig | null {
  const trimmed = (key ?? "").trim();
  if (trimmed === "") return null;
  const resolved = resolvePosthogHost(host);
  if ("error" in resolved) return null;
  return { key: trimmed, host: resolved.host };
}

/**
 * posthog-js settings: page views and outbound_click only, nothing personal (spec 0001, Invariants).
 * Memory persistence means no cookie and no local storage, so each full page load is a new
 * anonymous visitor (logged for the owner). Everything not needed is off, and PostHog may not
 * load any outside script (replay, surveys, site apps, toolbar).
 */
export function posthogOptions(host: string) {
  return {
    api_host: host,
    capture_pageview: "history_change",
    capture_pageleave: false,
    autocapture: false,
    rageclick: false,
    capture_dead_clicks: false,
    capture_exceptions: false,
    capture_performance: false,
    enable_heatmaps: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_product_tours: true,
    disable_conversations: true,
    disable_web_experiments: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    // Ad click ids (fbclid, gclid, ...) are per person. PostHog masks them in the page URLs it
    // records ($current_url and the session entry URL), but not in referrers: trimReferrers does
    // that, and the layout's origin only referrer policy keeps query strings out of referrers anyway.
    // save_campaign_params: false stops the per event campaign properties; PostHog still sends
    // session entry utm_* values (not personal), with any click id masked.
    mask_personal_data_properties: true,
    save_campaign_params: false,
    before_send: trimReferrers,
    persistence: "memory",
    person_profiles: "identified_only",
    respect_dnt: true,
  } satisfies InitOptions;
}

type PropertyBag = Record<string, unknown>;
type EventLike = { properties?: PropertyBag; $set?: PropertyBag; $set_once?: PropertyBag };

/** An http(s) address cut to origin and path; anything else unchanged. */
function originAndPath(value: unknown): unknown {
  if (typeof value !== "string") return value;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return value; // "$direct" and other non addresses
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return value;
  return `${url.origin}${url.pathname}`;
}

/**
 * PostHog before_send step: every referrer property ($referrer, $session_entry_referrer,
 * $initial_referrer, ...) keeps only origin and path, so a query string (and any ad click id in it)
 * from the page the reader came from never reaches PostHog. Returns the same event, changed in place.
 */
export function trimReferrers<T extends EventLike | null>(event: T): T {
  if (!event) return event;
  for (const bag of [event.properties, event.$set, event.$set_once]) {
    if (!bag) continue;
    for (const key of Object.keys(bag)) {
      if (key.includes("referrer")) bag[key] = originAndPath(bag[key]);
    }
  }
  return event;
}

export type Capture = (event: string, properties: Record<string, string>) => void;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isPlatform(value: unknown): value is Platform {
  return typeof value === "string" && (PLATFORMS as readonly string[]).includes(value);
}

/**
 * Sends one outbound_click with exactly { platform, post_slug } (AC-4). Refuses anything that is not
 * one of the three platforms or a plain slug, so no other value can ever reach PostHog.
 * Returns whether it sent.
 */
export function captureOutboundClick(capture: Capture, platform: unknown, postSlug: unknown): boolean {
  if (!isPlatform(platform)) return false;
  if (typeof postSlug !== "string" || !SLUG.test(postSlug)) return false;
  capture(OUTBOUND_CLICK, { platform, post_slug: postSlug });
  return true;
}

/** The smallest piece of a DOM element this module reads. */
type LinkLike = { getAttribute(name: string): string | null };
type TargetLike = { closest?: (selector: string) => LinkLike | null } | null;

export const BUTTON_SELECTOR = "a[data-platform][data-post-slug]";

/** The account button a click landed in (the click may hit its icon or label), or null. */
export function outboundClickData(target: unknown): { platform: string | null; postSlug: string | null } | null {
  const t = target as TargetLike;
  if (!t || typeof t.closest !== "function") return null;
  const link = t.closest(BUTTON_SELECTOR);
  if (!link) return null;
  return { platform: link.getAttribute("data-platform"), postSlug: link.getAttribute("data-post-slug") };
}

type ClickEventLike = { type: string; button?: number; target?: unknown };
type ListenerTarget = {
  addEventListener(type: string, listener: (event: ClickEventLike) => void, options?: { capture?: boolean }): void;
  removeEventListener(type: string, listener: (event: ClickEventLike) => void, options?: { capture?: boolean }): void;
};

/** Clicks waiting while posthog-js loads; more than this is dropped, never sent late in bulk. */
export const MAX_PENDING = 10;

/**
 * Counts account button clicks on a page (one delegated listener, so the buttons stay plain links).
 * A left click, keyboard Enter or modifier click fires `click`; a middle click fires `auxclick`.
 * `loadCapture` loads and starts PostHog and is called once; clicks before it resolves wait in a
 * short queue. If it fails, analytics stops quietly and the links keep working (AC-10).
 * Returns a function that removes the listeners.
 */
export function startOutboundClicks(target: ListenerTarget, loadCapture: () => Promise<Capture>): () => void {
  let capture: Capture | null = null;
  let stopped = false;
  const pending: { platform: string | null; postSlug: string | null }[] = [];

  const onClick = (event: ClickEventLike) => {
    if (stopped) return;
    if (event.type === "auxclick" && event.button !== 1) return;
    const data = outboundClickData(event.target);
    if (!data) return;
    if (capture) captureOutboundClick(capture, data.platform, data.postSlug);
    else if (pending.length < MAX_PENDING) pending.push(data);
  };

  const stop = () => {
    stopped = true;
    pending.length = 0;
    target.removeEventListener("click", onClick, { capture: true });
    target.removeEventListener("auxclick", onClick, { capture: true });
  };

  target.addEventListener("click", onClick, { capture: true });
  target.addEventListener("auxclick", onClick, { capture: true });

  loadCapture().then(
    (loaded) => {
      if (stopped) return;
      capture = loaded;
      for (const data of pending.splice(0)) captureOutboundClick(loaded, data.platform, data.postSlug);
    },
    () => stop(),
  );

  return stop;
}

/** The bits of the posthog-js client this site calls: init and capture. Nothing else. */
export type PosthogClient = {
  init(key: string, options: InitOptions): unknown;
  capture(event: string, properties: Record<string, string>): unknown;
};

/**
 * A page view PostHog missed: the page the reader landed on, when they moved on before posthog-js
 * loaded (its history tracking starts only at init). Origin and path only, so no query string or
 * ad click id can ride along (this capture skips PostHog's own URL masking).
 * Known limit: PostHog fills this event's `title` from the page now open, and its next page view
 * reports the wrong previous path with a near zero duration. The count itself is right.
 */
export function landingPageview(landingHref: string, currentHref: string): Record<string, string> | null {
  let landing: URL;
  let current: URL;
  try {
    landing = new URL(landingHref);
    current = new URL(currentHref);
  } catch {
    return null;
  }
  if (landing.origin === current.origin && landing.pathname === current.pathname) return null;
  return { $current_url: `${landing.origin}${landing.pathname}`, $pathname: landing.pathname };
}

/**
 * The whole browser side of analytics, given the build's key and host. With no key (or a host the build
 * would refuse) it returns at once: posthog-js is never loaded and no listener is added (AC-10).
 * With a key it loads posthog-js once, starts it with posthogOptions(), sends the landing page view
 * if the reader already moved on, and counts account button clicks (AC-4). Returns a stop function.
 */
export function startAnalytics(
  env: { key: string | undefined; host: string | undefined },
  page: { target: ListenerTarget; href: () => string },
  load: () => Promise<{ default: PosthogClient }>,
): () => void {
  const config = analyticsConfig(env.key, env.host);
  if (!config) return () => {};
  const landing = page.href();
  let cancelled = false;
  const stopClicks = startOutboundClicks(page.target, async () => {
    const { default: posthog } = await load();
    // Stopped while loading (React runs effects twice in development): start nothing, send nothing.
    if (cancelled) throw new Error("analytics stopped");
    posthog.init(config.key, posthogOptions(config.host));
    // Sent before PostHog's own first page view (which waits a tick), so the order stays true.
    const missed = landingPageview(landing, page.href());
    if (missed) posthog.capture("$pageview", missed);
    return (event, properties) => {
      posthog.capture(event, properties);
    };
  });
  return () => {
    cancelled = true;
    stopClicks();
  };
}
