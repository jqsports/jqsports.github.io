import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AccountButtons } from "@/components/AccountButtons";
import { DraftLabel, LeagueTag } from "@/components/Tags";
import { YouTubeEmbed } from "@/components/YouTubeEmbed";
import { accountButtons, EMPTY_SLUG, postParams, visiblePost } from "@/lib/content";
import { formatDate } from "@/lib/dates";
import { pageMetadata } from "@/lib/metadata";
import { renderMarkdown } from "@/lib/posts";
import { BASE_PATH, SITE_TAGLINE } from "@/lib/site";
import { youtubeThumbnailUrl } from "@/lib/youtube";

// Only the posts known at build time exist; any other slug is the 404 page.
export const dynamicParams = false;

export function generateStaticParams() {
  return postParams();
}

export async function generateMetadata({ params }: PageProps<"/posts/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = visiblePost(slug);
  if (!post) {
    return slug === EMPTY_SLUG
      ? pageMetadata({ title: "Coming soon", description: SITE_TAGLINE, path: `/posts/${EMPTY_SLUG}/`, noindex: { follow: true } })
      : {};
  }
  return pageMetadata({
    title: post.title,
    description: post.description,
    path: `/posts/${post.slug}/`,
    type: "article",
    publishedTime: post.date,
    image: { url: youtubeThumbnailUrl(post.youtubeId), width: 480, height: 360, alt: `Video still: ${post.title}` },
    ...(post.draft ? { noindex: { follow: false } } : {}),
  });
}

export default async function PostPage({ params }: PageProps<"/posts/[slug]">) {
  const { slug } = await params;
  const post = visiblePost(slug);
  if (!post && slug === EMPTY_SLUG) return <ComingSoon />;
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <header>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <LeagueTag league={post.league} />
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          {post.draft ? <DraftLabel /> : null}
        </div>
        <h1 className="mt-3 text-4xl font-black leading-tight tracking-tight break-words sm:text-5xl">{post.title}</h1>
        <p className="mt-3 text-lg break-words text-muted">{post.description}</p>
      </header>

      <YouTubeEmbed id={post.youtubeId} title={post.title} />

      <div className="post-body" dangerouslySetInnerHTML={{ __html: renderMarkdown(post.body, BASE_PATH) }} />

      {post.tags.length > 0 ? (
        <ul className="mt-8 flex flex-wrap gap-2" aria-label="Tags">
          {post.tags.map((tag) => (
            <li key={tag} className="max-w-full rounded-full bg-surface px-3 py-1 text-sm break-all text-muted">
              {`#${tag}`}
            </li>
          ))}
        </ul>
      ) : null}

      <section aria-labelledby="follow-heading" className="mt-10 rounded-xl border border-white/10 bg-surface p-6">
        <h2 id="follow-heading" className="text-xl font-extrabold">
          More from JQ Sports
        </h2>
        <AccountButtons links={accountButtons()} postSlug={post.slug} className="mt-4" />
      </section>
    </article>
  );
}

/**
 * Rendered only when no post is visible yet (see EMPTY_SLUG). Nothing links here, so it carries
 * no account buttons: the spec gives post_slug values only for posts and the home page.
 */
function ComingSoon() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-4xl font-black tracking-tight">First highlights coming soon.</h1>
      <p className="mt-6">
        <Link href="/" className="font-semibold text-accent-soft underline underline-offset-4">
          Back to the home page
        </Link>
      </p>
    </article>
  );
}
