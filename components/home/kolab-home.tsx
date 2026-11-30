"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, SectionLabel, Stat } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { buildSteps } from "@/lib/process";
import { isRunning, useStore } from "@/lib/store";
import { dueLabel, fmtDate } from "@/lib/time";

/** The KoLab team's overview: what needs a decision, and what is slipping. */
export function KolabHome() {
  const db = useStore((s) => s.db);
  const releasePayment = useStore((s) => s.releasePayment);

  const awaitingMatch = db.campaigns.filter(
    (c) => c.stage === "open" && c.leadApps.some((a) => a.status === "pending"),
  );
  const awaitingSelection = db.campaigns.filter((c) =>
    c.candidates.some((x) => x.status === "pending"),
  );
  const pendingVerification = [
    ...db.creators.filter((c) => c.verified === "pending"),
    ...db.companies.filter((c) => c.verified === "pending"),
  ];
  const toPay = db.campaigns.filter((c) => c.stage === "done" && !c.paymentReleased);

  // Any running campaign with a deadline already past and the step unfinished.
  const atRisk = db.campaigns
    .filter(isRunning)
    .map((c) => ({
      campaign: c,
      late: buildSteps(c).filter(
        (s) => s.due !== undefined && s.due < db.now && s.status !== "Approved",
      ),
    }))
    .filter((row) => row.late.length > 0);

  return (
    <Page>
      <PageHeading kicker="KoLab team" title="Today's" emphasis="decisions" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Leaders to match" value={awaitingMatch.length} />
        <Stat label="Slots to select" value={awaitingSelection.length} />
        <Stat label="Verification queue" value={pendingVerification.length} />
        <Stat label="Campaigns at risk" value={atRisk.length} />
      </div>

      <section className="flex flex-col gap-3">
        <SectionLabel>Needs a decision</SectionLabel>
        {awaitingMatch.length === 0 && awaitingSelection.length === 0 && pendingVerification.length === 0 ? (
          <Card>
            <p className="text-[15px] text-text-muted">Nothing is waiting on KoLab right now.</p>
          </Card>
        ) : null}
        {awaitingMatch.map((c) => (
          <Card key={`m-${c.id}`} className="flex-row flex-wrap items-center">
            <div className="flex min-w-0 flex-1 flex-col">
              <strong>{c.product}: match a Clan Leader</strong>
              <span className="text-[13px] text-text-muted">
                {c.leadApps.filter((a) => a.status === "pending").length} applicants waiting.
              </span>
            </div>
            <Link href={`/admin/match/${c.id}`} className={buttonVariants()}>
              Compare applicants
            </Link>
          </Card>
        ))}
        {awaitingSelection.map((c) => (
          <Card key={`s-${c.id}`} className="flex-row flex-wrap items-center">
            <div className="flex min-w-0 flex-1 flex-col">
              <strong>{c.product}: select clan members</strong>
              <span className="text-[13px] text-text-muted">
                {c.candidates.filter((x) => x.status === "pending").length} candidates across{" "}
                {c.slots.filter((s) => !s.memberId).length} open slots.
              </span>
            </div>
            <Link href={`/admin/select/${c.id}`} className={buttonVariants()}>
              Open selection
            </Link>
          </Card>
        ))}
        {pendingVerification.length > 0 ? (
          <Card className="flex-row flex-wrap items-center">
            <div className="flex min-w-0 flex-1 flex-col">
              <strong>Verification queue</strong>
              <span className="text-[13px] text-text-muted">
                {pendingVerification.length} account
                {pendingVerification.length === 1 ? "" : "s"} waiting.
              </span>
            </div>
            <Link href="/admin/verification" className={buttonVariants()}>
              Review
            </Link>
          </Card>
        ) : null}
      </section>

      <section className="flex flex-col gap-3">
        <SectionLabel>Campaigns at risk</SectionLabel>
        {atRisk.length === 0 ? (
          <Card>
            <p className="text-[15px] text-text-muted">Every running campaign is on schedule.</p>
          </Card>
        ) : (
          atRisk.map(({ campaign, late }) => (
            <Card key={campaign.id} className="flex-row flex-wrap items-center">
              <div className="flex min-w-0 flex-1 flex-col">
                <strong>{campaign.product}</strong>
                <span className="text-[13px] text-text-muted">
                  {late.map((s) => s.label).join(", ")}
                </span>
              </div>
              {late.slice(0, 1).map((s) => (
                <Badge key={s.n} tone="danger">
                  {fmtDate(s.due!)} · {dueLabel(s.due!, db.now).text}
                </Badge>
              ))}
              <Link href={`/campaigns/${campaign.id}`} className={buttonVariants({ variant: "ghost" })}>
                Open
              </Link>
            </Card>
          ))
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SectionLabel>Payment release (mock)</SectionLabel>
        {toPay.length === 0 ? (
          <Card>
            <p className="text-[15px] text-text-muted">No completed campaigns waiting for payment.</p>
          </Card>
        ) : (
          toPay.map((c) => (
            <Card key={c.id} className="flex-row flex-wrap items-center">
              <div className="flex min-w-0 flex-1 flex-col">
                <strong>{c.product}</strong>
                <span className="text-[13px] text-text-muted">
                  Completed and rated {c.rating}/5. Release the split to the clan.
                </span>
              </div>
              <Button onClick={() => releasePayment(c.id)}>Release payment</Button>
            </Card>
          ))
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SectionLabel>All campaigns</SectionLabel>
        <div className="grid gap-3 lg:grid-cols-2">
          {db.campaigns.map((c) => (
            <Card key={c.id} className="flex-row flex-wrap items-center gap-3">
              <div className="flex min-w-0 flex-1 flex-col">
                <strong className="truncate">{c.product}</strong>
                <span className="truncate text-[13px] text-text-muted">{c.type}</span>
              </div>
              <Link href={`/campaigns/${c.id}`} className={buttonVariants({ variant: "ghost", size: "sm" })}>
                Open
              </Link>
            </Card>
          ))}
        </div>
      </section>
    </Page>
  );
}
