"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlarmClock } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Panel, SectionLabel } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { OFFER_HOURS } from "@/lib/catalog";
import { useMe } from "@/lib/hooks";
import { CANDIDATE_STATUS, MY_LEAD_STATUS } from "@/lib/labels";
import { findCampaign, findCompany, findCreator, slotOf, useStore } from "@/lib/store";
import { hoursLeft, money } from "@/lib/time";

type Pending =
  | { kind: "lead"; campaignId: string }
  | { kind: "place"; campaignId: string; candidateId: string };

export default function InboxPage() {
  const router = useRouter();
  const me = useMe();
  const db = useStore((s) => s.db);
  const acceptLeadOffer = useStore((s) => s.acceptLeadOffer);
  const declineLeadOffer = useStore((s) => s.declineLeadOffer);
  const answerInvite = useStore((s) => s.answerInvite);
  const confirmPlace = useStore((s) => s.confirmPlace);

  const [pending, setPending] = useState<Pending | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");

  if (me.role !== "creator") {
    return (
      <Page narrow="md">
        <PageHeading kicker="Inbox" title="Creators" emphasis="only" />
        <Card>
          <p className="text-[15px]">Switch to a creator account to see offers and invites.</p>
        </Card>
      </Page>
    );
  }

  const myApps = db.campaigns
    .map((campaign) => ({
      campaign,
      app: campaign.leadApps.find((a) => a.creatorId === me.id),
    }))
    .filter((row): row is { campaign: typeof row.campaign; app: NonNullable<typeof row.app> } =>
      Boolean(row.app),
    );

  const myCandidacies = db.campaigns.flatMap((campaign) =>
    campaign.candidates
      .filter((c) => c.creatorId === me.id && c.status !== "withdrawn")
      .map((candidate) => ({ campaign, candidate })),
  );

  const pendingCampaign = pending ? findCampaign(db, pending.campaignId) : undefined;

  return (
    <Page>
      <PageHeading kicker="Inbox" title="Offers and" emphasis="invites" />

      <section className="flex flex-col gap-3">
        <SectionLabel>Campaigns you pitched to lead</SectionLabel>
        {myApps.length === 0 ? (
          <Card>
            <p className="text-[15px] text-text-muted">
              You have not pitched to lead a campaign yet.
            </p>
          </Card>
        ) : (
          myApps.map(({ campaign, app }) => {
            const company = findCompany(db, campaign.companyId);
            const status = MY_LEAD_STATUS[app.status];
            const left = hoursLeft(app.offeredAt, db.now);
            return (
              <Card key={campaign.id} className={app.status === "withdrawn" ? "opacity-60" : undefined}>
                <div className="flex flex-wrap items-center gap-3">
                  <Avatar
                    initials={app.status === "accepted" ? (company?.initials ?? "??") : "??"}
                    color={company?.color ?? "#91B2DD"}
                    square
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <strong className="truncate">{campaign.product}</strong>
                    <span className="truncate text-[13px] text-text-muted">
                      {campaign.type} · {money(campaign.budgetMin)}–{money(campaign.budgetMax)}
                    </span>
                  </div>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </div>

                {app.status === "offered" ? (
                  <Panel className="flex-row flex-wrap items-center gap-3">
                    <AlarmClock className="size-5 text-warning" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <strong className="text-warning">
                        {left} hour{left === 1 ? "" : "s"} left to answer
                      </strong>
                      <br />
                      <span className="text-[13px] text-text-muted">
                        KoLab matched you. Offers expire after {OFFER_HOURS} hours.
                      </span>
                    </span>
                    <Button variant="danger" onClick={() => declineLeadOffer(campaign.id)}>
                      Decline
                    </Button>
                    <Button
                      onClick={() => {
                        setPending({ kind: "lead", campaignId: campaign.id });
                        setAgreed(false);
                      }}
                    >
                      Accept and lead
                    </Button>
                  </Panel>
                ) : null}

                {app.status === "accepted" ? (
                  <div className="flex">
                    <span className="flex-1" />
                    <Button variant="ghost" onClick={() => router.push(`/campaigns/${campaign.id}`)}>
                      Open campaign
                    </Button>
                  </div>
                ) : null}
              </Card>
            );
          })
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SectionLabel>Clan invites and requests</SectionLabel>
        {myCandidacies.length === 0 ? (
          <Card>
            <p className="text-[15px] text-text-muted">
              No invites or requests yet. Find a clan and request a slot.
            </p>
          </Card>
        ) : (
          myCandidacies.map(({ campaign, candidate }) => {
            const company = findCompany(db, campaign.companyId);
            const leader = findCreator(db, campaign.leaderId);
            const slot = slotOf(campaign, candidate.slotId);
            const status = CANDIDATE_STATUS[candidate.status];
            const left = candidate.selectedAt ? hoursLeft(candidate.selectedAt, db.now) : 0;
            return (
              <Card key={candidate.id}>
                <div className="flex flex-wrap items-center gap-3">
                  <Avatar
                    initials={company?.initials ?? "??"}
                    color={company?.color ?? "#91B2DD"}
                    square
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <strong className="truncate">{slot?.title}</strong>
                    <span className="truncate text-[13px] text-text-muted">
                      {campaign.product} ·{" "}
                      {candidate.source === "invite"
                        ? `invited by ${leader?.name}`
                        : "you requested this"}{" "}
                      · {money(slot?.fee ?? 0)}
                    </span>
                  </div>
                  <Badge tone={status.tone}>{status.label}</Badge>
                  {candidate.source === "invite" ? (
                    <Badge tone="accent">Code {candidate.code}</Badge>
                  ) : null}
                </div>

                {candidate.status === "invited" ? (
                  <Panel className="flex-row flex-wrap items-center gap-3">
                    <span className="min-w-0 flex-1 text-[15px]">
                      Accepting puts you top of KoLab&apos;s list for this slot. KoLab still makes
                      the final call.
                    </span>
                    <Button
                      variant="danger"
                      onClick={() => answerInvite(campaign.id, candidate.id, false)}
                    >
                      Decline
                    </Button>
                    <Button
                      onClick={() => {
                        const failure = answerInvite(campaign.id, candidate.id, true);
                        setError(failure ?? "");
                      }}
                    >
                      Accept invite
                    </Button>
                  </Panel>
                ) : null}

                {candidate.status === "selected" ? (
                  <Panel className="flex-row flex-wrap items-center gap-3">
                    <AlarmClock className="size-5 text-warning" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <strong className="text-warning">
                        {left} hour{left === 1 ? "" : "s"} left to confirm
                      </strong>
                      <br />
                      <span className="text-[13px] text-text-muted">
                        KoLab selected you for this slot.
                      </span>
                    </span>
                    <Button
                      onClick={() => {
                        setPending({
                          kind: "place",
                          campaignId: campaign.id,
                          candidateId: candidate.id,
                        });
                        setAgreed(false);
                      }}
                    >
                      Confirm my place
                    </Button>
                  </Panel>
                ) : null}

                {candidate.status === "confirmed" ? (
                  <div className="flex">
                    <span className="flex-1" />
                    <Button variant="ghost" onClick={() => router.push(`/campaigns/${campaign.id}`)}>
                      Open campaign
                    </Button>
                  </div>
                ) : null}
              </Card>
            );
          })
        )}
      </section>

      {error ? (
        <p role="alert" className="text-[15px] text-danger">
          {error}
        </p>
      ) : null}

      {/* Rule 5 and 6: one campaign at a time, and no competing brand. */}
      <Dialog open={Boolean(pending)} onOpenChange={(open) => !open && setPending(null)}>
        <DialogContent>
          <SectionLabel className="text-warning">Before you accept</SectionLabel>
          <DialogTitle>
            {pending?.kind === "lead" ? "Lead" : "Join"}{" "}
            <em className="text-accent">{pendingCampaign?.product}</em>?
          </DialogTitle>
          <DialogDescription>
            If you accept, you can&apos;t take another campaign until this one is finished.
          </DialogDescription>
          <ul className="flex list-disc flex-col gap-1 pl-5 text-[13px] text-text-muted">
            <li>
              Your other offers and requests are withdrawn, and the brands are told to pick someone
              else.
            </li>
            <li>
              No campaign from a competing {pendingCampaign?.category.toLowerCase()} brand until
              this one ends.
            </li>
            <li>You deliver against the deadlines on the campaign tracker.</li>
          </ul>
          <label className="flex items-start gap-3 text-[15px]">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-1 size-4 accent-[var(--accent)]"
            />
            <span>I accept these conditions.</span>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex-1" />
            <Button variant="ghost" onClick={() => setPending(null)}>
              Not now
            </Button>
            <Button
              disabled={!agreed}
              onClick={() => {
                if (!pending) return;
                if (pending.kind === "lead") {
                  acceptLeadOffer(pending.campaignId);
                } else {
                  const failure = confirmPlace(pending.campaignId, pending.candidateId);
                  if (failure) {
                    setError(failure);
                    setPending(null);
                    return;
                  }
                }
                const id = pending.campaignId;
                setPending(null);
                router.push(`/campaigns/${id}`);
              }}
            >
              Accept
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Page>
  );
}
