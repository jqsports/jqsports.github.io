import Link from "next/link";
import { HeaderMotion } from "@/components/motion/HeaderMotion";

export function SiteHeader() {
  return (
    <HeaderMotion className="sticky top-0 z-20 border-b border-white/10 bg-background/90 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="text-lg font-black tracking-tight text-foreground">
          JQ <span className="text-accent">Sports</span>
          <span className="sr-only"> home</span>
        </Link>
        <Link href="/#posts" className="rounded-md px-2 py-1 text-sm font-semibold text-muted hover:text-foreground">
          Highlights
        </Link>
      </nav>
    </HeaderMotion>
  );
}
