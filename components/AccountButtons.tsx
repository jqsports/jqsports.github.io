import type { ButtonLink } from "@/lib/links";

const ICONS: Record<ButtonLink["platform"], string> = {
  youtube: "M10 15.5v-7l6 3.5-6 3.5Z",
  facebook: "M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4a20 20 0 0 0-2.2-.1c-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z",
  x: "M4 4h4.6l3.6 5 4.2-5H19l-5.5 6.4L20 20h-4.6l-3.9-5.4L6.8 20H4.4l5.9-6.8L4 4Z",
};

/**
 * The account buttons, in links.json order (AC-2, AC-13). Plain links that open a new tab;
 * data-platform and data-post-slug feed the outbound_click event (M4) without any JavaScript here.
 */
export function AccountButtons({ links, postSlug, className = "" }: { links: ButtonLink[]; postSlug: string; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-3 ${className}`} aria-label="JQ Sports accounts">
      {links.map((link) => (
        <li key={link.platform}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            data-platform={link.platform}
            data-post-slug={postSlug}
            className={
              link.platform === "youtube"
                ? "inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 py-2.5 font-semibold text-background transition-colors hover:bg-accent-soft"
                : "inline-flex min-h-11 items-center gap-2 rounded-full border border-accent/60 px-5 py-2.5 font-semibold text-foreground transition-colors hover:border-accent hover:text-accent-soft"
            }
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-current">
              <path d={ICONS[link.platform]} />
            </svg>
            {link.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
