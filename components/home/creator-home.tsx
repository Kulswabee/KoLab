"use client";

import Link from "next/link";
import { CalendarClock, ShieldAlert, SlidersHorizontal } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, Panel, SectionLabel } from "@/components/ui/card";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { useMe } from "@/lib/hooks";
import { fitFor, fitTone } from "@/lib/fit";
import { stageLabel } from "@/lib/process";
import { findCompany, memberOf, statusOf, useStore } from "@/lib/store";
import { dueLabel, fmtDate, money } from "@/lib/time";

/** The creator's screen: what needs answering, what is running, what to join. */
export function CreatorHome() {
  const me = useMe();
  const db = useStore((s) => s.db);
  if (!me.creator) return null;
  const creator = me.creator;

  const offers = db.campaigns.filter((c) =>
    c.leadApps.some((a) => a.creatorId === creator.id && a.status === "offered"),
  );
  const invites = db.campaigns.filter((c) =>
    c.candidates.some((x) => x.creatorId === creator.id && x.status === "invited"),
  );
  const selections = db.campaigns.filter((c) =>
    c.candidates.some((x) => x.creatorId === creator.id && x.status === "selected"),
  );
  const toAnswer = offers.length + invites.length + selections.length;

  const campaign = me.campaign;
  const company = campaign ? findCompany(db, campaign.companyId) : undefined;
  const isLeader = campaign?.leaderId === creator.id;
  const mine = campaign ? memberOf(campaign, creator.id) : undefined;

  // My deadlines on the running campaign.
  const deadlines = campaign
    ? [
        isLeader && campaign.direction?.status !== "approved"
          ? { label: "Direction", due: campaign.deadlines.direction }
          : null,
        mine && mine.storyboard?.status !== "approved"
          ? { label: "Storyboard", due: campaign.deadlines.storyboard }
          : null,
        mine && mine.content?.status !== "approved"
          ? { label: "Content", due: campaign.deadlines.content }
          : null,
      ].filter((d): d is { label: string; due: number } => d !== null)
    : [];

  // Clans I could join, best fit first.
  const suggestions = db.campaigns
    .filter((c) => c.stage === "recruiting")
    .flatMap((c) =>
      c.slots
        .filter((s) => !s.memberId)
        .map((s) => ({ campaign: c, slot: s, fit: fitFor(creator, s) })),
    )
    .sort((a, b) => b.fit.score - a.fit.score)
    .slice(0, 3);

  const status = statusOf(db, creator.id);

  return (
    <Page>
      <PageHeading kicker="Creator home" title="Hi," emphasis={creator.name}>
        <Badge tone={!me.verified ? "danger" : status.tone}>
          {!me.verified ? "Not verified" : status.label}
        </Badge>
        {me.verified ? null : (
          <Link href="/verify" className={buttonVariants()}>
            <ShieldAlert aria-hidden="true" />
            Get verified
          </Link>
        )}
      </PageHeading>

      {toAnswer > 0 ? (
        <Card className="border-warning">
          <SectionLabel className="text-warning">Needs your answer</SectionLabel>
          <p className="text-[15px]">
            {offers.length > 0 ? `${offers.length} offer to lead. ` : ""}
            {invites.length > 0 ? `${invites.length} clan invite. ` : ""}
            {selections.length > 0 ? `${selections.length} place to confirm. ` : ""}
            Offers and places expire after 48 hours.
          </p>
          <div>
            <Link href="/inbox" className={buttonVariants()}>
              Open inbox
            </Link>
          </div>
        </Card>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionLabel>Current campaign</SectionLabel>
          {campaign ? (
            <>
              <div className="flex items-center gap-3">
                <Avatar
                  initials={company?.initials ?? "??"}
                  color={company?.color ?? "#91B2DD"}
                  square
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <strong className="truncate">{campaign.product}</strong>
                  <span className="truncate text-[13px] text-text-muted">
                    {company?.name} · {isLeader ? "you are the Clan Leader" : "you are a member"}
                  </span>
                </div>
                <Badge>{campaign.type}</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="muted">{stageLabel(campaign)}</Badge>
                <span className="flex-1" />
                <Link href={`/campaigns/${campaign.id}`} className={buttonVariants()}>
                  Open campaign
                </Link>
              </div>
              {deadlines.length > 0 ? (
                <div className="flex flex-col gap-2">
                  {deadlines.map((d) => {
                    const state = dueLabel(d.due, db.now);
                    return (
                      <Panel key={d.label} className="flex-row items-center gap-3 py-2">
                        <CalendarClock className="size-4 text-text-muted" aria-hidden="true" />
                        <span className="min-w-0 flex-1 text-[15px]">{d.label}</span>
                        <Badge tone={state.late ? "danger" : "muted"}>
                          {fmtDate(d.due)} · {state.text}
                        </Badge>
                      </Panel>
                    );
                  })}
                </div>
              ) : null}
            </>
          ) : (
            <p className="text-[15px] text-text-muted">
              You are available. Join a clan, or apply to lead if you have campaigns behind you.
            </p>
          )}
        </Card>

        <Card>
          <SectionLabel>Your preferences</SectionLabel>
          {creator.prefs.set ? (
            <>
              <p className="text-[15px]">
                {creator.prefs.categories.join(", ") || "No categories"} ·{" "}
                {creator.prefs.platforms.join(", ") || "Any platform"}
              </p>
              <p className="text-[13px] text-text-muted">
                Minimum fee {money(creator.prefs.minFee)}. KoLab matches your requests on these.
              </p>
            </>
          ) : (
            <p className="text-[15px] text-text-muted">
              Set your preferences so clans can be ranked for you.
            </p>
          )}
          <div>
            <Link href="/preferences" className={buttonVariants({ variant: "ghost" })}>
              <SlidersHorizontal aria-hidden="true" />
              {creator.prefs.set ? "Edit preferences" : "Set preferences"}
            </Link>
          </div>
        </Card>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <SectionLabel className="min-w-0 flex-1">Clans that fit you</SectionLabel>
          <Link href="/find-clans" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            See all clans
          </Link>
        </div>
        {suggestions.length === 0 ? (
          <Card>
            <p className="text-[15px] text-text-muted">No clans are recruiting right now.</p>
          </Card>
        ) : (
          <div className="grid gap-4 lg:grid-cols-3">
            {suggestions.map(({ campaign: c, slot, fit }) => (
              <Card key={`${c.id}-${slot.id}`}>
                <div className="flex items-center gap-3">
                  <div className="flex min-w-0 flex-1 flex-col">
                    <strong className="truncate">{slot.title}</strong>
                    <span className="truncate text-[13px] text-text-muted">
                      {c.product} · {money(slot.fee)}
                    </span>
                  </div>
                  <Badge tone={fitTone(fit.score)}>{fit.score}% fit</Badge>
                </div>
                <Link
                  href={`/find-clans/${c.id}`}
                  className={buttonVariants({ variant: "ghost", size: "sm" })}
                >
                  View clan
                </Link>
              </Card>
            ))}
          </div>
        )}
      </section>

      {creator.experienced ? (
        <Card>
          <SectionLabel>Leading</SectionLabel>
          <div className="flex flex-wrap items-center gap-3">
            <p className="min-w-0 flex-1 text-[15px]">
              You have the track record to lead. KoLab matches one leader per campaign.
            </p>
            <Link href="/find-campaigns" className={buttonVariants()}>
              Find a campaign to lead
            </Link>
          </div>
        </Card>
      ) : null}
    </Page>
  );
}
