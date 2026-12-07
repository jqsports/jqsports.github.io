import { youtubeEmbedUrl, youtubeWatchUrl } from "@/lib/youtube";

/** A 16:9 lazy player from the privacy enhanced host, with a plain link that works without JavaScript. */
export function YouTubeEmbed({ id, title }: { id: string; title: string }) {
  return (
    <figure className="my-6">
      <div className="relative aspect-video overflow-hidden rounded-xl bg-surface">
        <iframe
          src={youtubeEmbedUrl(id)}
          title={`Video: ${title}`}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
        />
      </div>
      <figcaption className="mt-2 text-sm text-muted">
        <a href={youtubeWatchUrl(id)} target="_blank" rel="noopener noreferrer" className="underline decoration-accent underline-offset-4 hover:text-accent-soft">
          Watch on YouTube
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </figcaption>
    </figure>
  );
}
