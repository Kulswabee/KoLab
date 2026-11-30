"use client";

import Link from "next/link";
import { useState } from "react";
import { Ticket } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, Panel, SectionLabel } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/field";
import { PostClanForm } from "./post-clan-form";
import { REFERRAL_CODES_PER_CAMPAIGN } from "@/lib/catalog";
import { fitFor, fitTone } from "@/lib/fit";
import { CANDIDATE_STATUS } from "@/lib/labels";
import { codesLeft, findCreator, isBusy, slotOf, useStore } from "@/lib/store";
import { compact, fmtDate, money } from "@/lib/time";
import type { Campaign } from "@/lib/types";
import type { Viewer } from "./roles";

/** Slots, the people in them, and the leader's recruiting tools. */
export function ClanPanel({ campaign, viewer }: { campaign: Campaign; viewer: Viewer }) {
  const db = useStore((s) => s.db);
  const me = useStore((s) => s.session.userId);
  const inviteCreator = useStore((s) => s.inviteCreator);

  const [picked, setPicked] = useState("");
  const [search, setSearch] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const isLeader = viewer === "leader";
  // Slots arrive after the clan is posted, so fall back to the first open one.
  const seesSplit = isLeader || viewer === "kolab";
  const canPost = isLeader && campaign.direction?.status === "approved" && campaign.slots.length === 0;
  const openSlots = campaign.slots.filter((s) => !s.memberId);
  const slotId = picked && openSlots.some((s) => s.id === picked) ? picked : (openSlots[0]?.id ?? "");

  if (canPost) {
    return (
      <Card>
        <SectionLabel>Post the clan</SectionLabel>
        <PostClanForm campaign={campaign} />
      </Card>
    );
  }

  if (campaign.slots.length === 0) {
    return (
      <Card>
        <p className="text-[15px] text-text-muted">
          The clan opens once the brand has approved the creative direction.
        </p>
      </Card>
    );
  }

  const invitable = isLeader
    ? db.creators
        .filter(
          (c) =>
            c.verified === "verified" &&
            !isBusy(db, c.id) &&
            c.id !== campaign.leaderId &&
            !campaign.candidates.some((x) => x.creatorId === c.id && x.status !== "withdrawn") &&
            (search.trim() === "" ||
              c.name.toLowerCase().includes(search.trim().toLowerCase()) ||
              c.categories.join(" ").toLowerCase().includes(search.trim().toLowerCase()) ||
              c.segments.join(" ").toLowerCase().includes(search.trim().toLowerCase())),
        )
        .slice(0, 6)
    : [];

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <SectionLabel className="min-w-0 flex-1">Slots</SectionLabel>
          {seesSplit ? (
            <Badge tone="muted">
              Leader fee {money(campaign.leaderFee)} · total{" "}
              {money(campaign.leaderFee + campaign.slots.reduce((s, x) => s + x.fee, 0))}
            </Badge>
          ) : (
            <Badge tone="muted">Each member sees only their own fee</Badge>
          )}
        </div>

        {campaign.slots.map((slot) => {
          const member = campaign.members.find((m) => m.slotId === slot.id);
          const creator = findCreator(db, member?.creatorId);
          const candidates = campaign.candidates.filter(
            (c) => c.slotId === slot.id && c.status !== "withdrawn",
          );
          const showFee = seesSplit || member?.creatorId === me;
          return (
            <Card key={slot.id}>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex min-w-0 flex-1 flex-col">
                  <strong>{slot.title}</strong>
                  <span className="text-[13px] text-text-muted">{slot.angle}</span>
                </div>
                {showFee ? <Badge tone="muted">{money(slot.fee)}</Badge> : null}
                <Badge tone={member ? "success" : "warning"}>
                  {member ? "Filled" : `${candidates.length} candidates`}
                </Badge>
              </div>

              <div className="flex flex-wrap gap-2">
                {[...slot.requirements.categories, ...slot.requirements.segments, ...slot.requirements.platforms, ...slot.requirements.styles].map(
                  (r) => (
                    <Badge key={r} tone="muted">
                      {r}
                    </Badge>
                  ),
                )}
              </div>

              {creator ? (
                <div className="flex flex-wrap items-center gap-3">
                  <Avatar initials={creator.initials} color={creator.color} size="sm" />
                  <span className="min-w-0 flex-1 text-[15px]">
                    {creator.name}
                    {creator.id === me ? " (you)" : ""}
                  </span>
                  <Link
                    href={`/profile/${creator.id}`}
                    className={buttonVariants({ variant: "ghost", size: "sm" })}
                  >
                    Profile
                  </Link>
                </div>
              ) : (
                <span className="text-[13px] text-text-muted">
                  Storyboard due {fmtDate(slot.deadline)} · KoLab selects from the candidates
                </span>
              )}

              {(isLeader || viewer === "kolab") && candidates.length > 0 ? (
                <Panel className="gap-2">
                  <SectionLabel>Shortlist</SectionLabel>
                  {candidates.map((candidate) => {
                    const c = findCreator(db, candidate.creatorId);
                    if (!c) return null;
                    return (
                      <div key={candidate.id} className="flex flex-wrap items-center gap-2">
                        <span className="min-w-0 flex-1 text-[15px]">
                          {c.name}{" "}
                          <span className="text-[13px] text-text-muted">
                            · {candidate.source === "invite" ? "invited by you" : "requested"}
                          </span>
                        </span>
                        <Badge tone={fitTone(candidate.fit)}>{candidate.fit}% fit</Badge>
                        <Badge tone={CANDIDATE_STATUS[candidate.status].tone}>
                          {CANDIDATE_STATUS[candidate.status].label}
                        </Badge>
                      </div>
                    );
                  })}
                  <span className="text-[13px] text-text-muted">
                    KoLab makes the final call. You can comment on the campaign thread.
                  </span>
                </Panel>
              ) : null}
            </Card>
          );
        })}
      </section>

      {isLeader && openSlots.length > 0 ? (
        <Card>
          <div className="flex flex-wrap items-center gap-3">
            <SectionLabel className="min-w-0 flex-1">Invite creators</SectionLabel>
            <Badge tone={codesLeft(campaign) > 0 ? "accent" : "danger"}>
              <Ticket className="mr-1.5 size-3.5" aria-hidden="true" />
              {codesLeft(campaign)} of {REFERRAL_CODES_PER_CAMPAIGN} codes left
            </Badge>
          </div>
          <p className="text-[13px] text-text-muted">
            An invite puts a creator at the top of KoLab&apos;s list for that slot. It never pays a
            commission, and KoLab still decides.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Slot">
              <Select value={slotId} onChange={(e) => setPicked(e.target.value)}>
                {openSlots.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Search available creators">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name, category or segment"
              />
            </Field>
          </div>
          <Field label="Note with the invite">
            <Input value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>

          {error ? (
            <p role="alert" className="text-[15px] text-danger">
              {error}
            </p>
          ) : null}

          <div className="grid gap-3 lg:grid-cols-2">
            {invitable.map((c) => {
              const slot = slotOf(campaign, slotId);
              const fit = slot ? fitFor(c, slot) : null;
              return (
                <Panel key={c.id} className="flex-row flex-wrap items-center gap-3">
                  <Avatar initials={c.initials} color={c.color} size="sm" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <strong className="truncate text-[15px]">{c.name}</strong>
                    <span className="truncate text-[13px] text-text-muted">
                      {c.platform} · {compact(c.followers)} · {c.segments.join(", ")}
                    </span>
                  </div>
                  {fit ? <Badge tone={fitTone(fit.score)}>{fit.score}%</Badge> : null}
                  <Button
                    size="sm"
                    disabled={codesLeft(campaign) <= 0}
                    onClick={() => {
                      const failure = inviteCreator(
                        campaign.id,
                        slotId,
                        c.id,
                        note.trim() || `Invited by the Clan Leader for “${slot?.title}”.`,
                      );
                      setError(failure ?? "");
                      if (!failure) setNote("");
                    }}
                  >
                    Invite
                  </Button>
                </Panel>
              );
            })}
            {invitable.length === 0 ? (
              <p className="text-[15px] text-text-muted">
                No available creators match that search.
              </p>
            ) : null}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
