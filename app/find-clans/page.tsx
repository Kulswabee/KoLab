"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, SectionLabel } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/flower";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { fitFor, fitTone } from "@/lib/fit";
import { useMe } from "@/lib/hooks";
import { findCompany, useStore } from "@/lib/store";
import { fmtDate, money } from "@/lib/time";

/** Posted clans, ranked by how well each open slot fits this creator. */
export default function FindClansPage() {
  const me = useMe();
  const db = useStore((s) => s.db);

  if (me.role !== "creator" || !me.creator) {
    return (
      <Page narrow="md">
        <PageHeading kicker="Find clan" title="Creators" emphasis="only" />
        <Card>
          <p className="text-[15px]">Switch to a creator account to browse clans.</p>
        </Card>
      </Page>
    );
  }

  const creator = me.creator;

  const rows = db.campaigns
    .filter((c) => c.stage === "recruiting")
    .flatMap((campaign) =>
      campaign.slots
        .filter((slot) => !slot.memberId)
        .map((slot) => ({ campaign, slot, fit: fitFor(creator, slot) })),
    )
    .sort((a, b) => b.fit.score - a.fit.score);

  return (
    <Page>
      <PageHeading kicker="Find clan · to join" title="Clans" emphasis="recruiting" />

      {!creator.prefs.set ? (
        <Card className="border-warning">
          <SectionLabel className="text-warning">Set your preferences</SectionLabel>
          <p className="text-[15px]">
            Requests are matched on your preferences. Set them once and KoLab can rank you properly.
          </p>
          <div>
            <Link href="/preferences" className={buttonVariants()}>
              Set preferences
            </Link>
          </div>
        </Card>
      ) : null}

      {rows.length === 0 ? (
        <EmptyState
          title="No clans are recruiting"
          text="When a Clan Leader posts a clan, its open slots appear here, ranked for you."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {rows.map(({ campaign, slot, fit }) => {
            const company = findCompany(db, campaign.companyId);
            return (
              <Card key={`${campaign.id}-${slot.id}`}>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex min-w-0 flex-1 flex-col">
                    <strong className="truncate">{slot.title}</strong>
                    <span className="truncate text-[13px] text-text-muted">
                      {campaign.product} · {company?.name} · {campaign.type}
                    </span>
                  </div>
                  <Badge tone={fitTone(fit.score)}>{fit.score}% fit</Badge>
                </div>

                <p className="text-[15px] text-text-muted">{slot.angle}</p>

                <div className="flex flex-wrap gap-2">
                  {fit.reasons
                    .filter((r) => r.hit)
                    .slice(0, 3)
                    .map((r) => (
                      <Badge key={r.label} tone="accent">
                        {r.label}
                      </Badge>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[13px] text-text-muted">
                  <span>
                    {money(slot.fee)} · storyboard due {fmtDate(slot.deadline)}
                  </span>
                  <span className="flex-1" />
                  <Link
                    href={`/find-clans/${campaign.id}`}
                    className={buttonVariants({ variant: "ghost", size: "sm" })}
                  >
                    View clan
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </Page>
  );
}
