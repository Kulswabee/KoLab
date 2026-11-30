"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, Panel, SectionLabel } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { PACKAGES } from "@/lib/catalog";
import { useMe } from "@/lib/hooks";
import { MY_LEAD_STATUS } from "@/lib/labels";
import { busyBlocker, findCampaign, useStore } from "@/lib/store";
import { fmtDate, fmtRange, money } from "@/lib/time";

/** The summary a creator sees before KoLab matches anyone. */
export default function CampaignSummaryPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const me = useMe();
  const db = useStore((s) => s.db);
  const applyToLead = useStore((s) => s.applyToLead);

  const campaign = findCampaign(db, params.id);
  const [idea, setIdea] = useState("");
  const [pastWork, setPastWork] = useState("");
  const [whyFit, setWhyFit] = useState("");
  const [error, setError] = useState("");

  if (!campaign) {
    return (
      <Page narrow="sm">
        <Card>
          <p className="text-[15px]">This campaign is no longer open.</p>
          <div>
            <Link href="/find-campaigns" className={buttonVariants()}>
              Back to Find campaign
            </Link>
          </div>
        </Card>
      </Page>
    );
  }

  const pack = PACKAGES.find((p) => p.id === campaign.packageId);
  const mine = campaign.leadApps.find((a) => a.creatorId === me.id);
  const audience = campaign.audience;

  let blocked: string | null = null;
  if (me.role !== "creator") blocked = "Only creators can apply to lead.";
  else if (!me.verified) blocked = "Only verified creators can apply to lead.";
  else if (!me.creator?.experienced)
    blocked = "Leading is open to experienced creators. Join a clan as a member first.";
  else if (mine && ["pending", "offered", "accepted"].includes(mine.status))
    blocked = "You already applied. KoLab is comparing the applicants.";
  else if (me.id) blocked = busyBlocker(db, me.id);

  return (
    <Page>
      <PageHeading
        kicker={`${campaign.category} brand · summary only`}
        title={campaign.product}
      >
        <Badge>{campaign.type}</Badge>
      </PageHeading>

      <Panel className="flex-row items-center gap-3">
        <Lock className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
        <p className="text-[13px] text-text-muted">
          The brand and the full brief stay hidden until KoLab matches a leader and they accept
          confidentiality.
        </p>
      </Panel>

      <Card>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col">
            <SectionLabel>Budget range</SectionLabel>
            <strong>
              {money(campaign.budgetMin)}–{money(campaign.budgetMax)}
            </strong>
          </div>
          <div className="flex flex-col">
            <SectionLabel>Dates</SectionLabel>
            <strong>{fmtRange(campaign.start, campaign.end)}</strong>
          </div>
          <div className="flex flex-col">
            <SectionLabel>Creator tier</SectionLabel>
            <strong>{campaign.tier}</strong>
          </div>
          <div className="flex flex-col">
            <SectionLabel>Package</SectionLabel>
            <strong>
              {pack?.name} · {pack?.creators} creators
            </strong>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <SectionLabel>Objective</SectionLabel>
          <p className="text-[15px]">{campaign.objective}</p>
        </div>
        <div className="flex flex-col gap-1">
          <SectionLabel>Audience</SectionLabel>
          <p className="text-[15px]">
            {audience.segments.join(", ")} · {audience.ageMin}–{audience.ageMax} ·{" "}
            {audience.skin === "Any" ? "any skin type" : `${audience.skin} skin`} ·{" "}
            {audience.regions.join(", ")}
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <SectionLabel>Deliverables</SectionLabel>
          <p className="text-[15px]">{campaign.deliverables}</p>
        </div>
        <div className="flex flex-col gap-1">
          <SectionLabel>Direction due</SectionLabel>
          <p className="text-[15px]">{fmtDate(campaign.deadlines.direction)}</p>
        </div>
      </Card>

      <Card>
        <SectionLabel>Apply to lead</SectionLabel>
        {mine ? (
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone={MY_LEAD_STATUS[mine.status].tone}>{MY_LEAD_STATUS[mine.status].label}</Badge>
            <span className="min-w-0 flex-1 text-[15px] text-text-muted">
              KoLab compares every pitch and matches one leader.
            </span>
            <Link href="/inbox" className={buttonVariants({ variant: "ghost" })}>
              Open inbox
            </Link>
          </div>
        ) : null}

        {blocked && !mine ? (
          <p className="text-[15px]">{blocked}</p>
        ) : !mine ? (
          <div className="flex flex-col gap-3">
            <Field label="Your idea" hint="A few lines: the concept you would give the clan.">
              <Textarea value={idea} onChange={(e) => setIdea(e.target.value)} />
            </Field>
            <Field label="Past work">
              <Input
                value={pastWork}
                onChange={(e) => setPastWork(e.target.value)}
                placeholder="Campaigns you have led or joined"
              />
            </Field>
            <Field label="Why you fit this campaign">
              <Textarea value={whyFit} onChange={(e) => setWhyFit(e.target.value)} />
            </Field>
            {error ? (
              <p role="alert" className="text-[15px] text-danger">
                {error}
              </p>
            ) : null}
            <div>
              <Button
                onClick={() => {
                  const failure = applyToLead(campaign.id, idea.trim(), pastWork.trim(), whyFit.trim());
                  if (failure) {
                    setError(failure);
                    return;
                  }
                  router.push("/inbox");
                }}
              >
                Send pitch to KoLab
              </Button>
            </div>
            <p className="text-[13px] text-text-muted">
              You may pitch for several campaigns, but you can only accept one.
            </p>
          </div>
        ) : null}
      </Card>
    </Page>
  );
}
