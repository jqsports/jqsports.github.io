import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

// M1 placeholder: the thin thread from repo to static export. M2 replaces it with the post list.
export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center gap-4 px-6 py-16">
      <h1 className="text-4xl font-black tracking-tight sm:text-6xl">{SITE_NAME}</h1>
      <p className="text-lg text-muted">{SITE_TAGLINE}</p>
      <p className="text-base text-muted">First highlights coming soon.</p>
    </main>
  );
}
