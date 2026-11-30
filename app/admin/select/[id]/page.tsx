"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, Panel, SectionLabel } from "@/components/ui/card";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { fitTone } from "@/lib/fit";
import { useMe } from "@/lib/hooks";
import { CANDIDATE_STATUS } from "@/lib/labels";
import { findCampaign, findCreator, isBusy, useStore } from "@/lib/store";
import { compact, money } from "@/lib/time";

/** Per slot: requests and invites side by side, sorted by fit. KoLab decides. */
export default function SelectMembersPage() {
  const params = useParams<{ id: string }>();
  const me = useMe();
  const db = useStore((s) => s.db);
  const decideCandidate = useStore((s) => s.decideCandidate);
  const [error, setError] = useState("");

  const campaign = findCampaign(db, params.id);

  if (me.role !== "kolab" || !campaign) {
    return (
      <Page narrow="md">
        <Card>
          <p className="text-[15px]">Switch to the KoLab account to select clan members.</p>
        </Card>
      </Page>
    );
  }

  return (
    <Page>
      <PageHeading kicker="KoLab · select clan members" title={campaign.product}>
        <Badge>{campaign.type}</Badge>
      </PageHeading>

      {error ? (
        <p role="alert" className="text-[15px] text-danger">
          {error}
        </p>
      ) : null}

      {campaign.slots.map((slot) => {
        const filled = findCreator(db, slot.memberId);
        const candidates = campaign.candidates
          .filter((c) => c.slotId === slot.id && c.status !== "withdrawn")
          // Invites rank first, then fit: an invite is priority, never a commission.
          .sort((a, b) =>
            a.source === b.source ? b.fit - a.fit : a.source === "invite" ? -1 : 1,
          );

        return (
          <Card key={slot.id}>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex min-w-0 flex-1 flex-col">
                <strong>{slot.title}</strong>
                <span className="text-[13px] text-text-muted">{slot.angle}</span>
              </div>
              <Badge tone="muted">{money(slot.fee)}</Badge>
              <Badge tone={filled ? "success" : "warning"}>
                {filled ? `Filled by ${filled.name}` : `${candidates.length} candidates`}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                ...slot.requirements.categories,
                ...slot.requirements.segments,
                ...slot.requirements.platforms,
                ...slot.requirements.styles,
              ].map((r) => (
                <Badge key={r} tone="muted">
                  {r}
                </Badge>
              ))}
            </div>

            {candidates.length === 0 ? (
              <p className="text-[15px] text-text-muted">No candidates for this slot yet.</p>
            ) : (
              candidates.map((candidate) => {
                const creator = findCreator(db, candidate.creatorId);
                if (!creator) return null;
                const status = CANDIDATE_STATUS[candidate.status];
                const busy = isBusy(db, creator.id);
                return (
                  <Panel key={candidate.id} className="gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <Avatar initials={creator.initials} color={creator.color} size="sm" />
                      <div className="flex min-w-0 flex-1 flex-col">
                        <strong className="text-[15px]">{creator.name}</strong>
                        <span className="text-[13px] text-text-muted">
                          {creator.platform} · {compact(creator.followers)} · {creator.engagement}%
                          · rated {creator.rating || "new"} · {creator.segments.join(", ")}
                        </span>
                      </div>
                      <Badge tone={fitTone(candidate.fit)}>{candidate.fit}% fit</Badge>
                      <Badge tone={candidate.source === "invite" ? "accent" : "muted"}>
                        {candidate.source === "invite"
                          ? `Invited · ${candidate.code}`
                          : "Requested"}
                      </Badge>
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </div>

                    <p className="text-[15px]">{candidate.note}</p>

                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        href={`/profile/${creator.id}`}
                        className={buttonVariants({ variant: "ghost", size: "sm" })}
                      >
                        Profile
                      </Link>
                      <span className="flex-1" />
                      {candidate.status === "pending" || candidate.status === "waitlist" ? (
                        <>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => {
                              const failure = decideCandidate(campaign.id, candidate.id, "rejected");
                              setError(failure ?? "");
                            }}
                          >
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              const failure = decideCandidate(campaign.id, candidate.id, "waitlist");
                              setError(failure ?? "");
                            }}
                          >
                            Waitlist
                          </Button>
                          <Button
                            size="sm"
                            disabled={Boolean(slot.memberId) || busy}
                            title={busy ? "This creator is in another campaign." : undefined}
                            onClick={() => {
                              const failure = decideCandidate(campaign.id, candidate.id, "selected");
                              setError(failure ?? "");
                            }}
                          >
                            Select
                          </Button>
                        </>
                      ) : null}
                    </div>
                  </Panel>
                );
              })
            )}
          </Card>
        );
      })}

      <Card>
        <SectionLabel>How this works</SectionLabel>
        <p className="text-[15px] text-text-muted">
          Invited creators are listed first because the Clan Leader spent a referral code on them,
          but KoLab makes the final call. A selected creator has 48 hours to confirm before the
          place is released.
        </p>
      </Card>
    </Page>
  );
}
