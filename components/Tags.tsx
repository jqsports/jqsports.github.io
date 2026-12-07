import type { League } from "@/lib/posts";

export function LeagueTag({ league }: { league: League }) {
  return (
    <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-accent-soft">
      {league === "other" ? "Sports" : league}
    </span>
  );
}

/** Shown only in a SHOW_DRAFTS=1 preview build (AC-9). */
export function DraftLabel() {
  return (
    <span className="rounded-full border border-dashed border-accent-soft px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-accent-soft">
      Draft
    </span>
  );
}
