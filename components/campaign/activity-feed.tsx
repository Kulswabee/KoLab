import { Badge } from "@/components/ui/badge";
import { SectionLabel } from "@/components/ui/card";
import { fmtDate } from "@/lib/time";
import type { FeedEntry } from "@/lib/types";

/** Every submission and decision, newest first. */
export function ActivityFeed({ feed }: { feed: FeedEntry[] }) {
  return (
    <section className="flex flex-col gap-3">
      <SectionLabel>Activity</SectionLabel>
      <div className="rounded-card border border-border bg-surface px-5 shadow-soft">
        {feed.length === 0 ? (
          <p className="py-4 text-[15px] text-text-muted">Nothing has happened yet.</p>
        ) : (
          <ul>
            {feed.map((entry, i) => (
              <li
                key={`${entry.t}-${i}`}
                className="flex flex-wrap items-start gap-3 border-b border-border py-3 last:border-b-0"
              >
                <Badge
                  tone={entry.kind === "ok" ? "success" : entry.kind === "bad" ? "danger" : "accent"}
                >
                  {entry.who}
                </Badge>
                <span className="min-w-0 flex-1 text-[15px]">{entry.text}</span>
                <span className="text-[13px] text-text-muted">{fmtDate(entry.t)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
