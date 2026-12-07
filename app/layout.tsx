import type { Metadata } from "next";
import { Analytics } from "@/components/Analytics";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { pageMetadata } from "@/lib/metadata";
import { SITE_NAME, SITE_TAGLINE, SITE_URL, withBase } from "@/lib/site";
import "./globals.css";

// Defaults for every page; each page sets its own canonical and card through pageMetadata().
const defaults = pageMetadata({ title: null, description: SITE_TAGLINE });

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_TAGLINE,
  // Referrers carry the origin only, never a path or query (so an ad click id in the address
  // never travels on, to PostHog or anyone). The YouTube embed still gets the origin it needs.
  referrer: "strict-origin",
  openGraph: defaults.openGraph,
  twitter: defaults.twitter,
  // Set here (with the base path) because metadata icons are not resolved against metadataBase.
  // app/icon.svg ships by file convention; Safari and iOS use the PNG.
  icons: {
    icon: [{ url: withBase("/icon.svg"), type: "image/svg+xml", sizes: "any" }],
    apple: [{ url: withBase("/apple-touch-icon.png"), sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-background">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        <Analytics />
      </body>
    </html>
  );
}
