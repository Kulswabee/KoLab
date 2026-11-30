"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { FileText, Lock, ShieldCheck } from "lucide-react";
import { ActivityFeed } from "@/components/campaign/activity-feed";
import { ClanPanel } from "@/components/campaign/clan-panel";
import { DirectionPanel } from "@/components/campaign/direction-panel";
import { MessageThread } from "@/components/campaign/message-thread";
import { PaymentPanel } from "@/components/campaign/payment-panel";
import { PerformanceDashboard } from "@/components/campaign/performance-dashboard";
import { ProcessTracker } from "@/components/campaign/process-tracker";
import { WorkCard } from "@/components/campaign/work-card";
import { viewerOf } from "@/components/campaign/roles";
import { Page } from "@/components/layout/app-shell";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, Panel, SectionLabel } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PACKAGES } from "@/lib/catalog";
import { useMe } from "@/lib/hooks";
import { stageLabel } from "@/lib/process";
import { findCampaign, findCompany, findCreator, memberOf, useStore } from "@/lib/store";
import { daysLeft, fmtDate, fmtRange, money } from "@/lib/time";

type Tab = "process" | "brief" | "clan" | "work" | "results" | "payment";

export default function CampaignPage() {
  const params = useParams<{ id: string }>();
  const me = useMe();
  const db = useStore((s) => s.db);
  const confirmLeader = useStore((s) => s.confirmLeader);
  const acceptNda = useStore((s) => s.acceptNda);
  const startTracking = useStore((s) => s.startTracking);
  const skipToEnd = useStore((s) => s.skipToEnd);
  const completeCampaign = useStore((s) => s.completeCampaign);
  const rateMember = useStore((s) => s.rateMember);

  const [tab, setTab] = useState<Tab>("process");
  const [nda, setNda] = useState(false);
  const [rating, setRating] = useState("5");
  const [review, setReview] = useState("");
  const [error, setError] = useState("");

  const campaign = findCampaign(db, params.id);

  if (!campaign) {
    return (
      <Page narrow="sm">
        <Card>
          <p className="text-[15px]">This campaign no longer exists.</p>
          <div>
            <Link href="/home" className={buttonVariants()}>
              Back to home
            </Link>
          </div>
        </Card>
      </Page>
    );
  }

  const viewer = viewerOf(campaign, me.id, me.role);

  if (viewer === "guest") {
    return (
      <Page narrow="sm">
        <Card>
          <SectionLabel>Private campaign</SectionLabel>
          <p className="text-[15px]">
            This campaign belongs to its brand, the matched Clan Leader and the clan. You can see
            the public summary instead.
          </p>
          <div>
            <Link href={`/find-campaigns/${campaign.id}`} className={buttonVariants()}>
              View the summary
            </Link>
          </div>
        </Card>
      </Page>
    );
  }

  const company = findCompany(db, campaign.companyId);
  const leader = findCreator(db, campaign.leaderId);
  const mine = me.id ? memberOf(campaign, me.id) : undefined;
  const pack = PACKAGES.find((p) => p.id === campaign.packageId);
  const seesFullBrief =
    viewer === "company" || viewer === "kolab" || (viewer === "leader" && campaign.ndaAccepted);
  const ended = campaign.stage === "tracking" && db.now >= campaign.end;
  const everyonePosted =
    campaign.members.length > 0 && campaign.members.every((m) => m.content?.link);

  const roleLabel =
    viewer === "company"
      ? "you are the brand"
      : viewer === "leader"
        ? "you are the Clan Leader"
        : viewer === "member"
          ? "you are a clan member"
          : "KoLab view";

  const visibleMembers =
    viewer === "member" && mine ? [mine, ...campaign.members.filter((m) => m !== mine)] : campaign.members;

  return (
    <Page>
      <Card className="flex-row flex-wrap items-center gap-4">
        <Avatar
          initials={company?.initials ?? "??"}
          color={company?.color ?? "#91B2DD"}
          size="lg"
          square
        />
        <div className="order-last flex w-full min-w-0 flex-col gap-1 sm:order-none sm:w-auto sm:flex-1">
          <span className="label-xs">
            {company?.name} · {roleLabel}
          </span>
          <h1 className="text-[30px] leading-[1.1] sm:text-[40px]">{campaign.product}</h1>
          <span className="text-[13px] text-text-muted">
            {fmtRange(campaign.start, campaign.end)} · {pack?.name} package ·{" "}
            {campaign.tier} tier
            {leader ? ` · led by ${leader.name}` : ""}
          </span>
        </div>
        <Badge>{campaign.type}</Badge>
        <Badge tone="muted">{stageLabel(campaign)}</Badge>
      </Card>

      {viewer === "leader" && !campaign.ndaAccepted ? (
        <Card className="border-warning">
          <SectionLabel className="text-warning">Confidentiality</SectionLabel>
          <h2 className="text-2xl">Unlock the full brief</h2>
          <p className="text-[15px]">
            The brief and its attachments are private to this campaign. Confirm before you read
            them.
          </p>
          <label className="flex items-start gap-3 text-[15px]">
            <input
              type="checkbox"
              checked={nda}
              onChange={(e) => setNda(e.target.checked)}
              className="mt-1 size-4 accent-[var(--accent)]"
            />
            <span>
              I won&apos;t share this brief, its attachments or the brand&apos;s plans outside the
              clan.
            </span>
          </label>
          <div>
            <Button disabled={!nda} onClick={() => acceptNda(campaign.id)}>
              <ShieldCheck aria-hidden="true" />
              Unlock the brief
            </Button>
          </div>
        </Card>
      ) : null}

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <TabsList>
          <TabsTrigger value="process">Process</TabsTrigger>
          <TabsTrigger value="brief">Brief</TabsTrigger>
          <TabsTrigger value="clan">Clan</TabsTrigger>
          <TabsTrigger value="work">Work</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
          <TabsTrigger value="payment">Payment</TabsTrigger>
        </TabsList>

        <TabsContent value="process">
          <ProcessTracker campaign={campaign} />

          {viewer === "company" && campaign.leaderId && !campaign.companyConfirmedLeader ? (
            <Card className="border-accent">
              <SectionLabel className="text-accent">Needs your action</SectionLabel>
              <h2 className="text-2xl">Confirm the matched leader</h2>
              <p className="text-[15px]">
                KoLab matched {leader?.name} and they accepted. Confirming lets them start the
                creative direction.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/profile/${campaign.leaderId}`}
                  className={buttonVariants({ variant: "ghost" })}
                >
                  View their profile
                </Link>
                <Button onClick={() => confirmLeader(campaign.id)}>Confirm leader</Button>
              </div>
            </Card>
          ) : null}

          {["direction", "directionReview", "directionChanges", "recruiting", "production", "posting", "tracking", "done"].includes(
            campaign.stage,
          ) ? (
            <DirectionPanel campaign={campaign} viewer={viewer} />
          ) : null}

          {campaign.stage === "posting" ? (
            <Card className="border-accent">
              <SectionLabel className="text-accent">Posting</SectionLabel>
              <h2 className="text-2xl">Add the post links</h2>
              <p className="text-[15px]">
                Every member adds their live post link on the Work tab. The Clan Leader then starts
                the tracking period.
              </p>
              <div className="flex flex-col gap-2">
                {campaign.members.map((m) => {
                  const c = findCreator(db, m.creatorId);
                  return (
                    <Panel key={m.creatorId} className="flex-row flex-wrap items-center gap-3">
                      <strong className="min-w-0 flex-1 text-[15px]">{c?.name}</strong>
                      <span className="truncate text-[13px] text-text-muted">
                        {m.content?.link || "Link pending"}
                      </span>
                      <Badge tone={m.content?.link ? "success" : "muted"}>
                        {m.content?.code || "No code"}
                      </Badge>
                    </Panel>
                  );
                })}
              </div>
              {viewer === "leader" ? (
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    disabled={!everyonePosted}
                    onClick={() => {
                      const failure = startTracking(campaign.id);
                      setError(failure ?? "");
                    }}
                  >
                    Start tracking period
                  </Button>
                  {!everyonePosted ? (
                    <span className="text-[13px] text-text-muted">
                      Waiting for every member to add their link.
                    </span>
                  ) : null}
                </div>
              ) : null}
            </Card>
          ) : null}

          {campaign.stage === "tracking" ? (
            <Card className="border-accent">
              <SectionLabel className="text-accent">
                {ended ? "Tracking period ended" : "Tracking period"}
              </SectionLabel>
              {ended ? (
                <p className="text-[15px]">
                  {viewer === "company"
                    ? "Rate the clan to close the campaign. KoLab then releases the payment."
                    : "Waiting for the brand to close the campaign."}
                </p>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <span className="serif-display text-[34px] leading-none text-accent">
                    {daysLeft(campaign.end, db.now)}
                  </span>
                  <span className="min-w-0 flex-1 text-[15px] text-text-muted">
                    days left until {fmtDate(campaign.end)}
                  </span>
                  <Button variant="ghost" onClick={() => setTab("results")}>
                    Open results
                  </Button>
                  <Button variant="ghost" onClick={() => skipToEnd(campaign.id)}>
                    Demo: skip to end date
                  </Button>
                </div>
              )}

              {ended && viewer === "company" ? (
                <div className="flex flex-col gap-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label="Rate the clan (1 to 5)">
                      <Select value={rating} onChange={(e) => setRating(e.target.value)}>
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Short review">
                      <Input value={review} onChange={(e) => setReview(e.target.value)} />
                    </Field>
                  </div>
                  <div>
                    <Button
                      onClick={() => completeCampaign(campaign.id, Number(rating), review.trim())}
                    >
                      Complete campaign
                    </Button>
                  </div>
                </div>
              ) : null}
            </Card>
          ) : null}

          {campaign.stage === "done" ? (
            <Card className="border-success">
              <SectionLabel>Completed</SectionLabel>
              <h2 className="text-2xl">
                {company?.name} rated the clan {campaign.rating}/5
              </h2>
              <p className="text-[15px]">{campaign.review}</p>
              {viewer === "leader" ? (
                <div className="flex flex-col gap-3">
                  <SectionLabel>Rate your members</SectionLabel>
                  {campaign.members.map((m) => {
                    const c = findCreator(db, m.creatorId);
                    const given = campaign.memberRatings.find((r) => r.creatorId === m.creatorId);
                    return (
                      <Panel key={m.creatorId} className="flex-row flex-wrap items-center gap-3">
                        <span className="min-w-0 flex-1 text-[15px]">{c?.name}</span>
                        {given ? (
                          <Badge tone="success">Rated {given.rating}/5</Badge>
                        ) : (
                          <div className="flex gap-2">
                            {[5, 4, 3].map((n) => (
                              <Button
                                key={n}
                                size="sm"
                                variant="ghost"
                                onClick={() => rateMember(campaign.id, m.creatorId, n)}
                              >
                                {n}
                              </Button>
                            ))}
                          </div>
                        )}
                      </Panel>
                    );
                  })}
                </div>
              ) : null}
            </Card>
          ) : null}

          {error ? (
            <p role="alert" className="text-[15px] text-danger">
              {error}
            </p>
          ) : null}

          <Card>
            <MessageThread
              campaign={campaign}
              topic="campaign"
              label="Campaign comments"
              canPost
            />
          </Card>

          <ActivityFeed feed={campaign.feed} />
        </TabsContent>

        <TabsContent value="brief">
          <Card>
            <SectionLabel>Summary</SectionLabel>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col">
                <SectionLabel>Budget</SectionLabel>
                <strong>
                  {money(campaign.budgetMin)}–{money(campaign.budgetMax)}
                </strong>
              </div>
              <div className="flex flex-col">
                <SectionLabel>Dates</SectionLabel>
                <strong>{fmtRange(campaign.start, campaign.end)}</strong>
              </div>
              <div className="flex flex-col">
                <SectionLabel>Tier and package</SectionLabel>
                <strong>
                  {campaign.tier} · {pack?.name}
                </strong>
              </div>
              <div className="flex flex-col">
                <SectionLabel>Posts live by</SectionLabel>
                <strong>{fmtDate(campaign.deadlines.posts)}</strong>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <SectionLabel>Objective</SectionLabel>
              <p className="text-[15px]">{campaign.objective}</p>
            </div>
            <div className="flex flex-col gap-1">
              <SectionLabel>Audience</SectionLabel>
              <p className="text-[15px]">
                {campaign.audience.segments.join(", ")} · {campaign.audience.ageMin}–
                {campaign.audience.ageMax} ·{" "}
                {campaign.audience.skin === "Any" ? "any skin type" : `${campaign.audience.skin} skin`} ·{" "}
                {campaign.audience.regions.join(", ")}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <SectionLabel>Deliverables</SectionLabel>
              <p className="text-[15px]">{campaign.deliverables}</p>
            </div>
          </Card>

          <Card className={seesFullBrief ? undefined : "border-warning"}>
            <div className="flex flex-wrap items-center gap-3">
              <SectionLabel className="min-w-0 flex-1">Full brief</SectionLabel>
              <Badge tone={seesFullBrief ? "success" : "warning"}>
                {seesFullBrief ? "Unlocked" : "Private"}
              </Badge>
            </div>
            {seesFullBrief ? (
              <>
                <p className="text-[15px]">{campaign.fullBrief || "No extra notes."}</p>
                {campaign.attachments.length > 0 ? (
                  <ul className="flex flex-wrap gap-2">
                    {campaign.attachments.map((a) => (
                      <li key={a.name}>
                        <Panel className="flex-row items-center gap-2 py-2">
                          <FileText className="size-4 text-text-muted" aria-hidden="true" />
                          <span className="text-[15px]">{a.name}</span>
                          <span className="text-[13px] text-text-muted">{a.size}</span>
                        </Panel>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </>
            ) : (
              <div className="flex items-start gap-3">
                <Lock className="mt-1 size-4 shrink-0 text-text-muted" aria-hidden="true" />
                <p className="text-[15px] text-text-muted">
                  {viewer === "leader"
                    ? "Accept confidentiality at the top of this page to unlock the brief."
                    : "The full brief is for the brand and the matched Clan Leader. Work from the creative direction instead."}
                </p>
              </div>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="clan">
          <ClanPanel campaign={campaign} viewer={viewer} />
        </TabsContent>

        <TabsContent value="work">
          {campaign.members.length === 0 ? (
            <Card>
              <p className="text-[15px] text-text-muted">
                Storyboards start once KoLab has selected the clan.
              </p>
            </Card>
          ) : (
            visibleMembers.map((member) => (
              <WorkCard
                key={member.creatorId}
                campaign={campaign}
                member={member}
                viewer={viewer}
                userId={me.id}
              />
            ))
          )}
        </TabsContent>

        <TabsContent value="results">
          <PerformanceDashboard campaign={campaign} />
        </TabsContent>

        <TabsContent value="payment">
          <PaymentPanel campaign={campaign} viewer={viewer} />
        </TabsContent>
      </Tabs>
    </Page>
  );
}
