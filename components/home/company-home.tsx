"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { CampaignCard } from "@/components/campaign/campaign-card";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { buttonVariants } from "@/components/ui/button";
import { Card, SectionLabel, Stat } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useMe } from "@/lib/hooks";
import { isRunning, useStore } from "@/lib/store";
import { dueLabel, fmtDate } from "@/lib/time";
import type { Campaign } from "@/lib/types";

interface Action {
  title: string;
  text: string;
  due?: number;
  href: string;
  cta: string;
}

/** The brand's whole job in one list: confirm, approve, review, rate. */
function actionsFor(campaigns: Campaign[], now: number): Action[] {
  const actions: Action[] = [];
  for (const c of campaigns) {
    const href = `/campaigns/${c.id}`;
    if (c.leaderId && !c.companyConfirmedLeader)
      actions.push({
        title: `${c.product}: confirm the matched leader`,
        text: "KoLab matched a Clan Leader and they accepted.",
        href,
        cta: "Confirm",
      });
    if (c.direction?.status === "review")
      actions.push({
        title: `${c.product}: approve the creative direction`,
        text: "Accept it, or decline with a comment.",
        due: c.deadlines.direction,
        href,
        cta: "Review direction",
      });
    for (const member of c.members) {
      if (member.storyboard?.status === "brandReview")
        actions.push({
          title: `${c.product}: review a storyboard`,
          text: "The Clan Leader has already approved it.",
          due: c.deadlines.storyboard,
          href,
          cta: "Review",
        });
      if (member.content?.status === "brandReview")
        actions.push({
          title: `${c.product}: review final content`,
          text: `Fixes used ${member.content.fixes}/3.`,
          due: c.deadlines.content,
          href,
          cta: "Review",
        });
    }
    if (c.stage === "tracking" && now >= c.end)
      actions.push({
        title: `${c.product}: rate the clan and close`,
        text: "The tracking period has ended.",
        href,
        cta: "Complete",
      });
  }
  return actions;
}

export function CompanyHome() {
  const me = useMe();
  const db = useStore((s) => s.db);
  const mine = db.campaigns.filter((c) => c.companyId === me.id);
  const actions = actionsFor(mine, db.now);

  return (
    <Page>
      <PageHeading kicker="Brand dashboard" title="Hello," emphasis={me.name}>
        {me.verified ? null : (
          <Link href="/verify" className={buttonVariants({ variant: "ghost" })}>
            <ShieldAlert aria-hidden="true" />
            Verify to post
          </Link>
        )}
        <Link
          href="/campaigns/new"
          className={buttonVariants()}
          aria-disabled={!me.verified}
          onClick={(e) => {
            if (!me.verified) e.preventDefault();
          }}
        >
          Create campaign
        </Link>
      </PageHeading>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Running campaigns" value={mine.filter(isRunning).length} />
        <Stat label="Needs your review" value={actions.length} />
        <Stat label="With KoLab" value={mine.filter((c) => c.stage === "open" || c.stage === "offer").length} />
      </div>

      <section className="flex flex-col gap-3">
        <SectionLabel>Needs your review</SectionLabel>
        {actions.length === 0 ? (
          <Card>
            <p className="text-[15px] text-text-muted">
              Nothing needs you right now. KoLab and the clans are working.
            </p>
          </Card>
        ) : (
          actions.map((a, i) => {
            const late = a.due !== undefined ? dueLabel(a.due, db.now) : null;
            return (
              <Card key={`${a.title}-${i}`} className="flex-row flex-wrap items-center">
                <div className="flex min-w-0 flex-1 flex-col">
                  <strong>{a.title}</strong>
                  <span className="text-[13px] text-text-muted">{a.text}</span>
                </div>
                {a.due !== undefined ? (
                  <Badge tone={late?.late ? "danger" : "muted"}>
                    Due {fmtDate(a.due)} · {late?.text}
                  </Badge>
                ) : null}
                <Link href={a.href} className={buttonVariants()}>
                  {a.cta}
                </Link>
              </Card>
            );
          })
        )}
      </section>

      <section className="flex flex-col gap-3">
        <SectionLabel>Your campaigns</SectionLabel>
        {mine.length === 0 ? (
          <Card>
            <p className="text-[15px] text-text-muted">
              No campaigns yet. Create one and KoLab will match a Clan Leader.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {mine.map((c) => (
              <CampaignCard key={c.id} campaign={c} href={`/campaigns/${c.id}`} />
            ))}
          </div>
        )}
      </section>
    </Page>
  );
}
