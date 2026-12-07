import type { Metadata } from "next";
import { Fragment } from "react";
import { AccountButtons } from "@/components/AccountButtons";
import { Hero3D } from "@/components/hero3d/Hero3D";
import { HeroMotion } from "@/components/motion/HeroMotion";
import { PostCard } from "@/components/PostCard";
import { accountButtons, visiblePosts } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { titleWords } from "@/lib/motion";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const metadata: Metadata = pageMetadata({ title: null, description: SITE_TAGLINE, path: "/" });

export default function HomePage() {
  const posts = visiblePosts();
  const buttons = accountButtons();

  return (
    <>
      {/* The flat hero is complete server HTML; motion and the desktop 3D layer only add to it (AC-5). */}
      <HeroMotion className="relative overflow-hidden border-b border-white/10">
        <Hero3D />
        <div className="relative z-10 mx-auto max-w-5xl px-4 py-16 sm:py-24">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">NBA · NFL</p>
          <h1 className="mt-3 text-5xl font-black tracking-tight sm:text-7xl">
            {titleWords(SITE_NAME).map((word, i) => (
              <Fragment key={i}>
                {i > 0 ? " " : null}
                <span data-word className="inline-block">
                  {word}
                </span>
              </Fragment>
            ))}
          </h1>
          <p className="mt-4 max-w-xl text-lg text-muted sm:text-xl">{SITE_TAGLINE}</p>
          <AccountButtons links={buttons} postSlug="home" className="mt-8" />
        </div>
      </HeroMotion>

      <section id="posts" aria-labelledby="posts-heading" className="mx-auto max-w-5xl px-4 py-12">
        <h2 id="posts-heading" className="text-2xl font-extrabold">
          Latest highlights
        </h2>
        {posts.length === 0 ? (
          <p className="mt-6 rounded-xl border border-dashed border-white/15 p-8 text-center text-lg text-muted">
            First highlights coming soon.
          </p>
        ) : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {posts.map((post) => (
              <li key={post.slug}>
                <PostCard post={post} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
