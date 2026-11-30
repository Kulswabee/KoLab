"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Panel, SectionLabel } from "@/components/ui/card";
import { Field, Textarea } from "@/components/ui/field";
import { MessageThread } from "./message-thread";
import { useStore } from "@/lib/store";
import { dueLabel, fmtDate } from "@/lib/time";
import type { Campaign } from "@/lib/types";
import type { Viewer } from "./roles";

const EMPTY = {
  concept: "",
  keyMessage: "",
  mood: "",
  deliverables: "",
  dos: "",
  donts: "",
  comment: "",
};

/**
 * Step 3: the leader writes the overall direction and the brand approves it.
 * Nothing is recruited until this is signed off.
 */
export function DirectionPanel({ campaign, viewer }: { campaign: Campaign; viewer: Viewer }) {
  const reviewDirection = useStore((s) => s.reviewDirection);
  const saveDirection = useStore((s) => s.saveDirection);
  const direction = campaign.direction;

  const [form, setForm] = useState(() => ({
    ...EMPTY,
    ...(direction ?? {}),
    deliverables: direction?.deliverables ?? campaign.deliverables,
  }));
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  const set = (key: keyof typeof EMPTY, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const editable =
    viewer === "leader" &&
    (!direction || direction.status === "draft" || direction.status === "changes");
  const awaitingBrand = direction?.status === "review";
  const due = dueLabel(campaign.deadlines.direction, useStore.getState().db.now);

  return (
    <Card className={awaitingBrand && viewer === "company" ? "border-accent" : undefined}>
      <div className="flex flex-wrap items-center gap-3">
        <SectionLabel className="min-w-0 flex-1">Creative direction</SectionLabel>
        {direction ? (
          <Badge
            tone={
              direction.status === "approved"
                ? "success"
                : direction.status === "review"
                  ? "warning"
                  : direction.status === "changes"
                    ? "danger"
                    : "muted"
            }
          >
            {direction.status === "approved"
              ? "Approved by the brand"
              : direction.status === "review"
                ? "With the brand"
                : direction.status === "changes"
                  ? "Changes requested"
                  : "Draft"}
          </Badge>
        ) : (
          <Badge tone="muted">Not written yet</Badge>
        )}
        <Badge tone={due.late && direction?.status !== "approved" ? "danger" : "muted"}>
          Due {fmtDate(campaign.deadlines.direction)}
        </Badge>
      </div>

      {direction?.status === "changes" && direction.comment ? (
        <Panel>
          <SectionLabel>The brand asked for</SectionLabel>
          <p className="text-[15px]">{direction.comment}</p>
        </Panel>
      ) : null}

      {editable ? (
        <div className="flex flex-col gap-3">
          <Field label="Concept / big idea">
            <Textarea value={form.concept} onChange={(e) => set("concept", e.target.value)} />
          </Field>
          <Field label="Key message">
            <Textarea value={form.keyMessage} onChange={(e) => set("keyMessage", e.target.value)} />
          </Field>
          <Field label="Mood and references">
            <Textarea value={form.mood} onChange={(e) => set("mood", e.target.value)} />
          </Field>
          <Field label="Deliverables">
            <Textarea value={form.deliverables} onChange={(e) => set("deliverables", e.target.value)} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Do">
              <Textarea value={form.dos} onChange={(e) => set("dos", e.target.value)} />
            </Field>
            <Field label="Don't">
              <Textarea value={form.donts} onChange={(e) => set("donts", e.target.value)} />
            </Field>
          </div>
          {error ? (
            <p role="alert" className="text-[15px] text-danger">
              {error}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-3">
            <Button
              variant="ghost"
              onClick={() => {
                saveDirection(campaign.id, { ...form }, false);
                setError("");
              }}
            >
              Save draft
            </Button>
            <Button
              onClick={() => {
                const failure = saveDirection(campaign.id, { ...form }, true);
                setError(failure ?? "");
              }}
            >
              Submit to the brand
            </Button>
          </div>
        </div>
      ) : direction ? (
        <div className="flex flex-col gap-3">
          <Panel>
            <SectionLabel>Concept</SectionLabel>
            <p className="text-[15px]">{direction.concept}</p>
          </Panel>
          <div className="grid gap-3 sm:grid-cols-2">
            <Panel>
              <SectionLabel>Key message</SectionLabel>
              <p className="text-[15px]">{direction.keyMessage}</p>
            </Panel>
            <Panel>
              <SectionLabel>Mood and references</SectionLabel>
              <p className="text-[15px]">{direction.mood}</p>
            </Panel>
            <Panel>
              <SectionLabel>Do</SectionLabel>
              <p className="text-[15px]">{direction.dos}</p>
            </Panel>
            <Panel>
              <SectionLabel>Don&apos;t</SectionLabel>
              <p className="text-[15px]">{direction.donts}</p>
            </Panel>
          </div>
          <Panel>
            <SectionLabel>Deliverables</SectionLabel>
            <p className="text-[15px]">{direction.deliverables}</p>
          </Panel>
        </div>
      ) : (
        <p className="text-[15px] text-text-muted">
          The Clan Leader is writing the direction. Creators are recruited once the brand approves
          it.
        </p>
      )}

      {viewer === "company" && awaitingBrand ? (
        <div className="flex flex-col gap-3">
          <Field label="Comment (required to decline)">
            <Textarea value={comment} onChange={(e) => setComment(e.target.value)} />
          </Field>
          {error ? (
            <p role="alert" className="text-[15px] text-danger">
              {error}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex-1" />
            <Button
              variant="danger"
              onClick={() => {
                const failure = reviewDirection(campaign.id, false, comment);
                setError(failure ?? "");
                if (!failure) setComment("");
              }}
            >
              Decline
            </Button>
            <Button
              onClick={() => {
                reviewDirection(campaign.id, true, "");
                setComment("");
              }}
            >
              Approve direction
            </Button>
          </div>
        </div>
      ) : null}

      <MessageThread
        campaign={campaign}
        topic="direction"
        label="Comments on the direction"
        canPost={viewer !== "guest"}
      />
    </Card>
  );
}
