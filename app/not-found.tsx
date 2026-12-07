import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { SITE_TAGLINE } from "@/lib/site";

// The export writes this as 404.html, which GitHub Pages serves for any unknown address.
// Next adds the noindex robots tag itself. No path, so no canonical or og:url. No account
// buttons: the spec gives post_slug values only for posts and the home page.
export const metadata: Metadata = pageMetadata({ title: "Page not found", description: SITE_TAGLINE });

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 text-center">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">404</p>
      <h1 className="mt-3 text-4xl font-black tracking-tight">This page is not here</h1>
      <p className="mt-4 text-lg text-muted">The address may be old or mistyped.</p>
      <p className="mt-6">
        <Link href="/" className="font-semibold text-accent-soft underline underline-offset-4">
          Back to the highlights
        </Link>
      </p>
    </section>
  );
}
