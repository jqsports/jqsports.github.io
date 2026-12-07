"use client";

import { useEffect } from "react";
import { startAnalytics } from "@/lib/analytics";

/**
 * PostHog in the browser only (spec 0001, M4). With no NEXT_PUBLIC_POSTHOG_KEY this does nothing:
 * posthog-js is never imported, no listener is added, and no request leaves the page (AC-10).
 * With a key, posthog-js loads after the page is up, counts page views, and the account buttons
 * send outbound_click { platform, post_slug } (AC-4). No identify, no autocapture, no recording.
 * All the logic is in startAnalytics() (lib/analytics.ts), unit tested with a stand in client.
 */
export function Analytics() {
  useEffect(
    () =>
      startAnalytics(
        // Literal process.env reads, so Next inlines the build's values (keys by name only).
        { key: process.env.NEXT_PUBLIC_POSTHOG_KEY, host: process.env.NEXT_PUBLIC_POSTHOG_HOST },
        { target: document, href: () => window.location.href },
        () => import("posthog-js"),
      ),
    [],
  );
  return null;
}
