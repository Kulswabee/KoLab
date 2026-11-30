"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, Panel, SectionLabel } from "@/components/ui/card";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { useMe } from "@/lib/hooks";
import { LEAD_STATUS } from "@/lib/labels";
import { findCampaign, findCreator, isBusy, openOffer, useStore } from "@/lib/store";
import { compact, hoursLeft, money } from "@/lib/time";
import type { Creator } from "@/lib/types";

/**
 * A simple, explainable fit for leading: overlap with the campaign's category
 * and audience, plus track record. KoLab still decides.
 */
function leadFit(creator: Creator, categories: string[], segments: string[]): number {
  const cat = categories.some((c) => creator.categories.includes(c as never)) ? 35 : 10;
  const seg = segments.some((s) => creator.segments.includes(s as never)) ? 25 : 8;
  const led = creator.history.filter((h) => h.role === "Clan Leader").length;
  const record = Math.min(25, led * 12 + creator.rating * 2);
  const reach = Math.min(15, creator.followers / 6000);
  return Math.round(cat + seg + record + reach);
}

export default function MatchLeaderPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const me = useMe();
  const db = useStore((s) => s.db);
  const matchLeader = useStore((s) => s.matchLeader);

  const campaign = findCampaign(db, params.id);

  if (me.role !== "kolab" || !campaign) {
    return (
      <Page narrow="md">
        <Card>
          <p className="text-[15px]">Switch to the KoLab account to match a leader.</p>
        </Card>
      </Page>
    );
  }

  const offer = openOffer(campaign);

  return (
    <Page>
      <PageHeading kicker="KoLab · match a Clan Leader" title={campaign.product}>
        <Badge>{campaign.type}</Badge>
      </PageHeading>

      <Card>
        <SectionLabel>What the brand asked for</SectionLabel>
        <p className="text-[15px]">{campaign.objective}</p>
        <span className="text-[13px] text-text-muted">
          {campaign.audience.segments.join(", ")} · {campaign.category} · {campaign.tier} tier ·{" "}
          {money(campaign.budgetMin)}–{money(campaign.budgetMax)}
        </span>
      </Card>

      {offer ? (
        <Card className="border-warning">
          <SectionLabel className="text-warning">Offer out</SectionLabel>
          <p className="text-[15px]">
            {findCreator(db, offer.creatorId)?.name} has {hoursLeft(offer.offeredAt, db.now)} hours
            left to answer. If it expires, match someone else.
          </p>
        </Card>
      ) : null}

      {campaign.leadApps.length === 0 ? (
        <Card>
          <p className="text-[15px] text-text-muted">No one has applied to lead yet.</p>
        </Card>
      ) : (
        [...campaign.leadApps]
          .map((app) => {
            const creator = findCreator(db, app.creatorId);
            return {
              app,
              creator,
              fit: creator
                ? leadFit(creator, [campaign.category], campaign.audience.segments)
                : 0,
            };
          })
          .sort((a, b) => b.fit - a.fit)
          .map(({ app, creator, fit }) => {
            if (!creator) return null;
            const busy = isBusy(db, creator.id);
            const status = LEAD_STATUS[app.status];
            const led = creator.history.filter((h) => h.role === "Clan Leader").length;
            return (
              <Card key={app.creatorId}>
                <div className="flex flex-wrap items-center gap-3">
                  <Avatar initials={creator.initials} color={creator.color} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <strong>{creator.name}</strong>
                    <span className="text-[13px] text-text-muted">
                      {creator.platform} · {compact(creator.followers)} · {creator.engagement}%
                      engagement · rated {creator.rating || "new"}
                    </span>
                  </div>
                  <Badge tone={fit >= 70 ? "success" : fit >= 50 ? "accent" : "warning"}>
                    {fit}% fit
                  </Badge>
                  <Badge tone="muted">{led} led</Badge>
                  <Badge tone={busy ? "warning" : "success"}>
                    {busy ? "In a campaign" : "Available"}
                  </Badge>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </div>

                <Panel>
                  <SectionLabel>Their idea</SectionLabel>
                  <p className="text-[15px]">{app.idea}</p>
                  <SectionLabel>Why they fit</SectionLabel>
                  <p className="text-[15px]">{app.whyFit}</p>
                  <span className="text-[13px] text-text-muted">Past work: {app.pastWork}</span>
                </Panel>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/profile/${creator.id}`}
                    className={buttonVariants({ variant: "ghost" })}
                  >
                    View profile
                  </Link>
                  <span className="flex-1" />
                  {app.status === "pending" ? (
                    <Button
                      disabled={Boolean(offer) || busy}
                      title={
                        offer
                          ? "An offer is already out for this campaign."
                          : busy
                            ? "This creator is in another campaign."
                            : undefined
                      }
                      onClick={() => {
                        matchLeader(campaign.id, creator.id);
                        router.push("/admin");
                      }}
                    >
                      Match and send offer
                    </Button>
                  ) : null}
                </div>
              </Card>
            );
          })
      )}
    </Page>
  );
}
