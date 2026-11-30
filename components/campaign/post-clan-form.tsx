"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel, SectionLabel } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Toggle, ToggleGroup } from "@/components/ui/toggle";
import {
  CATEGORIES,
  PACKAGES,
  PLATFORMS,
  SEGMENTS,
  STYLES,
  TEAM_BRIEF_MAX,
} from "@/lib/catalog";
import { useStore, type NewSlotInput } from "@/lib/store";
import { fromDateInput, money, toDateInput } from "@/lib/time";
import type { Campaign, Category, Platform, Segment, Style } from "@/lib/types";

/** Step 6: the leader opens the clan with one slot per creator they want. */
export function PostClanForm({ campaign }: { campaign: Campaign }) {
  const postClan = useStore((s) => s.postClan);
  const pack = PACKAGES.find((p) => p.id === campaign.packageId);
  const wanted = Math.max(1, (pack?.creators ?? 3) - 1);

  const blank = (i: number): NewSlotInput => ({
    title: "",
    angle: "",
    requirements: {
      categories: [campaign.category],
      segments: campaign.audience.segments.slice(0, 1),
      platforms: ["TikTok"],
      styles: ["Review"],
    },
    fee: Math.round(campaign.budgetMin / (wanted + 1) / 500) * 500,
    deadline: campaign.deadlines.storyboard,
  });

  const [slots, setSlots] = useState<NewSlotInput[]>(() =>
    Array.from({ length: wanted }, (_, i) => blank(i)),
  );
  const [leaderFee, setLeaderFee] = useState(
    Math.round((campaign.budgetMin / (wanted + 1)) * 1.6),
  );
  const [teamBrief, setTeamBrief] = useState(campaign.teamBrief);
  const [error, setError] = useState("");

  const briefLeft = TEAM_BRIEF_MAX - teamBrief.length;

  const setSlot = (index: number, patch: Partial<NewSlotInput>) =>
    setSlots((list) => list.map((s, i) => (i === index ? { ...s, ...patch } : s)));

  const toggleReq = <K extends keyof NewSlotInput["requirements"]>(
    index: number,
    key: K,
    value: NewSlotInput["requirements"][K][number],
  ) =>
    setSlots((list) =>
      list.map((s, i) => {
        if (i !== index) return s;
        const current = s.requirements[key] as string[];
        const next = current.includes(value as string)
          ? current.filter((v) => v !== value)
          : [...current, value as string];
        return { ...s, requirements: { ...s.requirements, [key]: next } };
      }),
    );

  const total = leaderFee + slots.reduce((sum, s) => sum + s.fee, 0);
  const overBudget = total > campaign.budgetMax;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-[15px] text-text-muted">
        The brand asked for a {pack?.name} package: {pack?.creators} creators including you. Each
        slot carries its own angle, requirements and fee. Creators see the slots on Find Clan.
      </p>

      <Panel className="gap-3">
        <SectionLabel>Your team brief</SectionLabel>
        <p className="text-[13px] text-text-muted">
          Two or three lines in your own words: the kind of team you want. This is the first thing a
          creator reads on your clan announcement.
        </p>
        <Field
          label="What kind of team are you after?"
          hint={
            briefLeft >= 0
              ? `${briefLeft} characters left`
              : `${Math.abs(briefLeft)} characters over the limit`
          }
        >
          <Textarea
            value={teamBrief}
            maxLength={TEAM_BRIEF_MAX}
            onChange={(e) => setTeamBrief(e.target.value)}
            className="min-h-20"
            placeholder="Looking for three Gen Z creators who film fast in daylight and are comfortable on camera without a script."
          />
        </Field>
      </Panel>

      {slots.map((slot, i) => (
        <Panel key={i} className="gap-3">
          <div className="flex items-center gap-3">
            <SectionLabel className="min-w-0 flex-1">Slot {i + 1}</SectionLabel>
            {slots.length > 1 ? (
              <button
                onClick={() => setSlots((list) => list.filter((_, j) => j !== i))}
                aria-label={`Remove slot ${i + 1}`}
                className="rounded-full p-1 text-text-muted hover:text-danger"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Slot title">
              <Input
                value={slot.title}
                onChange={(e) => setSlot(i, { title: e.target.value })}
                placeholder="Gen Z skincare TikTok"
              />
            </Field>
            <Field label="Fee for this creator (THB)">
              <Input
                type="number"
                min={0}
                value={slot.fee}
                onChange={(e) => setSlot(i, { fee: Number(e.target.value) })}
              />
            </Field>
          </div>
          <Field label="The angle this creator takes">
            <Textarea
              value={slot.angle}
              onChange={(e) => setSlot(i, { angle: e.target.value })}
              className="min-h-16"
            />
          </Field>
          <Field label="Deadline for their storyboard">
            <Input
              type="date"
              value={toDateInput(slot.deadline)}
              onChange={(e) => setSlot(i, { deadline: fromDateInput(e.target.value) })}
            />
          </Field>
          <div className="flex flex-col gap-2">
            <SectionLabel>Requirements</SectionLabel>
            <ToggleGroup>
              {CATEGORIES.map((c) => (
                <Toggle
                  key={c}
                  pressed={slot.requirements.categories.includes(c as Category)}
                  onClick={() => toggleReq(i, "categories", c as Category)}
                >
                  {c}
                </Toggle>
              ))}
            </ToggleGroup>
            <ToggleGroup>
              {SEGMENTS.map((s) => (
                <Toggle
                  key={s}
                  pressed={slot.requirements.segments.includes(s as Segment)}
                  onClick={() => toggleReq(i, "segments", s as Segment)}
                >
                  {s}
                </Toggle>
              ))}
            </ToggleGroup>
            <ToggleGroup>
              {PLATFORMS.map((p) => (
                <Toggle
                  key={p}
                  pressed={slot.requirements.platforms.includes(p as Platform)}
                  onClick={() => toggleReq(i, "platforms", p as Platform)}
                >
                  {p}
                </Toggle>
              ))}
            </ToggleGroup>
            <ToggleGroup>
              {STYLES.map((st) => (
                <Toggle
                  key={st}
                  pressed={slot.requirements.styles.includes(st as Style)}
                  onClick={() => toggleReq(i, "styles", st as Style)}
                >
                  {st}
                </Toggle>
              ))}
            </ToggleGroup>
          </div>
        </Panel>
      ))}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="ghost"
          onClick={() => setSlots((list) => [...list, blank(list.length)])}
        >
          <Plus aria-hidden="true" />
          Add slot
        </Button>
        <span className="flex-1" />
        <Field label="Your own fee (THB)" className="w-[180px]">
          <Input
            type="number"
            min={0}
            value={leaderFee}
            onChange={(e) => setLeaderFee(Number(e.target.value))}
          />
        </Field>
      </div>

      <Panel className="flex-row flex-wrap items-center gap-3">
        <span className="min-w-0 flex-1 text-[15px]">
          Total {money(total)} against a budget of {money(campaign.budgetMin)}–
          {money(campaign.budgetMax)}
        </span>
        <span className={`text-[13px] ${overBudget ? "text-danger" : "text-text-muted"}`}>
          {overBudget ? "Over the brand's budget" : "Within budget"}
        </span>
      </Panel>

      {error ? (
        <p role="alert" className="text-[15px] text-danger">
          {error}
        </p>
      ) : null}

      <div className="flex">
        <span className="flex-1" />
        <Button
          onClick={() => {
            if (overBudget) {
              setError("The fees add up to more than the brand's budget.");
              return;
            }
            const failure = postClan(campaign.id, slots, leaderFee, teamBrief);
            setError(failure ?? "");
          }}
        >
          Post the clan
        </Button>
      </div>

      <p className="text-[13px] text-text-muted">
        Each member sees only their own fee. The full split stays with you and KoLab; the brand
        sees the total.
      </p>
    </div>
  );
}
