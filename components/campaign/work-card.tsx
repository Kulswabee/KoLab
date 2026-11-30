"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Panel, SectionLabel } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { MessageThread } from "./message-thread";
import { StoryboardEditor } from "./storyboard-editor";
import { StoryboardView } from "./storyboard-view";
import { MAX_FIXES } from "@/lib/catalog";
import { WORK_STATUS } from "@/lib/labels";
import { findCreator, slotOf, useStore } from "@/lib/store";
import { money } from "@/lib/time";
import type { Campaign, Member, WorkStatus } from "@/lib/types";
import type { Viewer } from "./roles";

function reviewerFor(status: WorkStatus, viewer: Viewer): "leader" | "brand" | null {
  if (status === "leaderReview" && viewer === "leader") return "leader";
  if (status === "brandReview" && viewer === "company") return "brand";
  return null;
}

/** One creator's storyboard and content, both on the two-level review ladder. */
export function WorkCard({
  campaign,
  member,
  viewer,
  userId,
}: {
  campaign: Campaign;
  member: Member;
  viewer: Viewer;
  userId: string | null;
}) {
  const db = useStore((s) => s.db);
  const reviewWork = useStore((s) => s.reviewWork);
  const submitContent = useStore((s) => s.submitContent);
  const addPost = useStore((s) => s.addPost);

  const creator = findCreator(db, member.creatorId);
  const slot = slotOf(campaign, member.slotId);
  const isMine = userId === member.creatorId;
  const seesFee = viewer === "leader" || viewer === "kolab" || isMine;

  const [editing, setEditing] = useState(false);
  const [comment, setComment] = useState("");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [rating, setRating] = useState("5");
  const [link, setLink] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const storyboard = member.storyboard;
  const content = member.content;
  const isFeedback = campaign.type === "Product feedback";

  const sbReviewer = storyboard ? reviewerFor(storyboard.status, viewer) : null;
  const contentReviewer = content ? reviewerFor(content.status, viewer) : null;
  const canEditStoryboard =
    isMine &&
    (!storyboard || storyboard.status === "leaderChanges" || storyboard.status === "brandChanges");
  const canUploadContent =
    isMine &&
    storyboard?.status === "approved" &&
    (!content || content.status === "leaderChanges" || content.status === "brandChanges");
  const fixesLeft = content ? MAX_FIXES - content.fixes : MAX_FIXES;

  const review = (kind: "storyboard" | "content", accept: boolean) => {
    const failure = reviewWork(campaign.id, member.creatorId, kind, accept, comment);
    if (failure) {
      setError(failure);
      return;
    }
    setError("");
    setComment("");
  };

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3">
        <Avatar initials={creator?.initials ?? "??"} color={creator?.color ?? "#91B2DD"} />
        <div className="flex min-w-0 flex-1 flex-col">
          <strong>
            {creator?.name}
            {isMine ? " (you)" : ""}
          </strong>
          <span className="text-[13px] text-text-muted">
            {slot?.title} · {slot?.angle}
          </span>
        </div>
        {seesFee ? <Badge tone="muted">{money(member.fee)}</Badge> : null}
      </div>

      {/* ---- storyboard ---- */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <SectionLabel className="min-w-0 flex-1">Storyboard</SectionLabel>
          <Badge tone={storyboard ? WORK_STATUS[storyboard.status].tone : "muted"}>
            {storyboard ? WORK_STATUS[storyboard.status].label : "Not submitted"}
          </Badge>
          {storyboard ? <Badge tone="muted">v{storyboard.v}</Badge> : null}
        </div>

        {storyboard?.status === "leaderChanges" && storyboard.leaderComment ? (
          <Panel>
            <SectionLabel>The Clan Leader asked for</SectionLabel>
            <p className="text-[15px]">{storyboard.leaderComment}</p>
          </Panel>
        ) : null}
        {storyboard?.status === "brandChanges" && storyboard.brandComment ? (
          <Panel>
            <SectionLabel>The brand asked for</SectionLabel>
            <p className="text-[15px]">{storyboard.brandComment}</p>
          </Panel>
        ) : null}

        {editing || (canEditStoryboard && !storyboard) ? (
          <StoryboardEditor
            campaign={campaign}
            initial={storyboard}
            onDone={() => setEditing(false)}
          />
        ) : storyboard ? (
          <>
            <StoryboardView storyboard={storyboard} />
            {canEditStoryboard ? (
              <div>
                <Button variant="ghost" onClick={() => setEditing(true)}>
                  Revise the storyboard
                </Button>
              </div>
            ) : null}
          </>
        ) : (
          <p className="text-[15px] text-text-muted">
            {isMine
              ? "Build your storyboard from the leader's direction: 3 to 8 scenes."
              : "Not submitted yet."}
          </p>
        )}

        {sbReviewer ? (
          <div className="flex flex-col gap-3">
            <Field
              label={`Comment (required to ask for changes) · you are review ${sbReviewer === "leader" ? "1, the Clan Leader" : "2, the brand"}`}
            >
              <Textarea value={comment} onChange={(e) => setComment(e.target.value)} />
            </Field>
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex-1" />
              <Button variant="danger" onClick={() => review("storyboard", false)}>
                Request changes
              </Button>
              <Button onClick={() => review("storyboard", true)}>
                {sbReviewer === "leader" ? "Approve and send to the brand" : "Approve"}
              </Button>
            </div>
          </div>
        ) : null}

        <MessageThread
          campaign={campaign}
          topic={`storyboard-${member.creatorId}`}
          label="Comments on this storyboard"
          canPost={viewer !== "guest"}
        />
      </div>

      {/* ---- content ---- */}
      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <div className="flex flex-wrap items-center gap-3">
          <SectionLabel className="min-w-0 flex-1">
            {isFeedback ? "Feedback report" : "Final content"}
          </SectionLabel>
          <Badge tone={content ? WORK_STATUS[content.status].tone : "muted"}>
            {content ? WORK_STATUS[content.status].label : "Locked until the storyboard is approved"}
          </Badge>
          {content ? (
            <Badge tone={content.fixes >= MAX_FIXES ? "danger" : "muted"}>
              Fixes used {content.fixes}/{MAX_FIXES}
            </Badge>
          ) : null}
        </div>

        {content?.status === "leaderChanges" && content.leaderComment ? (
          <Panel>
            <SectionLabel>The Clan Leader asked for</SectionLabel>
            <p className="text-[15px]">{content.leaderComment}</p>
          </Panel>
        ) : null}
        {content?.status === "brandChanges" && content.brandComment ? (
          <Panel>
            <SectionLabel>The brand asked for</SectionLabel>
            <p className="text-[15px]">{content.brandComment}</p>
          </Panel>
        ) : null}

        {content ? (
          <Panel>
            <SectionLabel>Version {content.v}</SectionLabel>
            <strong>{content.title}</strong>
            <p className="text-[15px]">{content.notes}</p>
            {content.rating ? (
              <Badge className="self-start">Product rating {content.rating}/5</Badge>
            ) : null}
            {content.link ? (
              <span className="text-[13px] text-text-muted">
                {content.link} · code {content.code}
              </span>
            ) : null}
          </Panel>
        ) : null}

        {canUploadContent ? (
          <div className="flex flex-col gap-3">
            <Field label="Title">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field
              label={isFeedback ? "Written review and findings" : "What is in this cut"}
            >
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
            </Field>
            {isFeedback ? (
              <Field
                label="Product rating (1 to 5)"
                hint="Before and after photos attach here in the real product."
              >
                <Select value={rating} onChange={(e) => setRating(e.target.value)}>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </Select>
              </Field>
            ) : null}
            <div>
              <Button
                onClick={() => {
                  const failure = submitContent(
                    campaign.id,
                    title.trim(),
                    notes.trim(),
                    isFeedback ? Number(rating) : undefined,
                  );
                  if (failure) {
                    setError(failure);
                    return;
                  }
                  setError("");
                  setTitle("");
                  setNotes("");
                }}
              >
                Submit to the Clan Leader
              </Button>
            </div>
          </div>
        ) : null}

        {contentReviewer ? (
          <div className="flex flex-col gap-3">
            {contentReviewer === "brand" && fixesLeft <= 0 ? (
              <p className="text-[15px] text-text-muted">
                All {MAX_FIXES} fixes are used. This upload can only be approved.
              </p>
            ) : (
              <Field
                label={`Comment (required to ask for a fix) · you are review ${contentReviewer === "leader" ? "1, the Clan Leader" : "2, the brand"}`}
              >
                <Textarea value={comment} onChange={(e) => setComment(e.target.value)} />
              </Field>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex-1" />
              {contentReviewer === "leader" || fixesLeft > 0 ? (
                <Button variant="danger" onClick={() => review("content", false)}>
                  {contentReviewer === "leader" ? "Request changes" : "Request fix"}
                </Button>
              ) : null}
              <Button onClick={() => review("content", true)}>
                {contentReviewer === "leader" ? "Approve and send to the brand" : "Approve"}
              </Button>
            </div>
          </div>
        ) : null}

        {campaign.stage === "posting" && isMine && content?.status === "approved" ? (
          <div className="flex flex-col gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Your post link">
                <Input value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" />
              </Field>
              <Field label="Tracked link or discount code">
                <Input value={code} onChange={(e) => setCode(e.target.value)} />
              </Field>
            </div>
            <div>
              <Button
                onClick={() => {
                  if (!link.trim()) {
                    setError("Add your post link.");
                    return;
                  }
                  addPost(campaign.id, link.trim(), code.trim());
                  setError("");
                  setLink("");
                  setCode("");
                }}
              >
                Add my post
              </Button>
            </div>
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="text-[15px] text-danger">
            {error}
          </p>
        ) : null}

        <MessageThread
          campaign={campaign}
          topic={`content-${member.creatorId}`}
          label="Comments on this content"
          canPost={viewer !== "guest"}
        />
      </div>
    </Card>
  );
}
