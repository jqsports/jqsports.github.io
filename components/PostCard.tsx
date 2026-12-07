import Link from "next/link";
import { formatDate } from "@/lib/dates";
import type { Post } from "@/lib/posts";
import { DraftLabel, LeagueTag } from "./Tags";

/** One post in the list: title, date, league and description. */
export function PostCard({ post }: { post: Post }) {
  return (
    <article className="relative rounded-xl border border-white/10 bg-surface p-5 transition-colors hover:border-accent/70 has-[a:focus-visible]:border-accent">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <LeagueTag league={post.league} />
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        {post.draft ? <DraftLabel /> : null}
      </div>
      <h3 className="mt-2 text-xl font-bold break-words text-foreground">
        <Link href={`/posts/${post.slug}/`} className="after:absolute after:inset-0 after:rounded-xl">
          {post.title}
        </Link>
      </h3>
      <p className="mt-2 break-words text-muted">{post.description}</p>
    </article>
  );
}
