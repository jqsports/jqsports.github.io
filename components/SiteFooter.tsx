import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-white/10">
      <div className="mx-auto max-w-5xl px-4 py-8 text-sm text-muted">
        <p className="font-semibold text-foreground">{SITE_NAME}</p>
        <p>{SITE_TAGLINE}.</p>
      </div>
    </footer>
  );
}
