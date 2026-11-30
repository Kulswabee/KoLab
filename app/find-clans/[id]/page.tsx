"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Lock } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, Panel, SectionLabel } from "@/components/ui/card";
import { Field, Textarea } from "@/components/ui/field";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { fitFor, fitTone } from "@/lib/fit";
import { CANDIDATE_STATUS } from "@/lib/labels";
import { useMe } from "@/lib/hooks";
import { busyBlocker, findCampaign, findCreator, useStore } from "@/lib/store";
import { fmtDate, money } from "@/lib/time";

/** The clan post: the direction summary, the open slots and the fee per slot. */
export default function ClanPostPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const me = useMe();
  const db = useStore((s) => s.db);
  const requestToJoin = useStore((s) => s.requestToJoin);

  const campaign = findCampaign(db, params.id);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");

  if (!campaign || campaign.stage !== "recruiting") {
    return (
      <Page narrow="sm">
        <Card>
          <p className="text-[15px]">This clan is no longer recruiting.</p>
          <div>
            <Link href="/find-clans" className={buttonVariants()}>
              Back to Find clan
            </Link>
          </div>
        </Card>
      </Page>
    );
  }

  const leader = findCreator(db, campaign.leaderId);
  const creator = me.creator;
  const direction = campaign.direction;
  const myCandidacy = campaign.candidates.find(
    (c) => c.creatorId === me.id && c.status !== "withdrawn",
  );

  let blocked: string | null = null;
  if (me.role !== "creator") blocked = "Only creators can request a place.";
  else if (!me.verified) blocked = "Only verified creators can request a place.";
  else if (!creator?.prefs.set) blocked = "Set your preferences first, so KoLab can rank you.";
  else if (me.id) blocked = busyBlocker(db, me.id);

  return (
    <Page>
      <PageHeading kicker={`${campaign.type} · led by ${leader?.name ?? "—"}`} title={campaign.product} />

      <Card>
        <div className="flex flex-wrap items-center gap-3">
          <Avatar initials={leader?.initials ?? "??"} color={leader?.color ?? "#91B2DD"} />
          <div className="flex min-w-0 flex-1 flex-col">
            <strong>{leader?.name}</strong>
            <span className="text-[13px] text-text-muted">
              Clan Leader · rated {leader?.rating || "new"}
            </span>
          </div>
          <Link
            href={`/profile/${campaign.leaderId}`}
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            Profile
          </Link>
        </div>

        {campaign.teamBrief ? (
          <Panel className="border border-accent/40">
            <SectionLabel className="text-accent">The team the leader wants</SectionLabel>
            <p className="text-[15px] leading-relaxed">{campaign.teamBrief}</p>
          </Panel>
        ) : null}

        {direction ? (
          <>
            <Panel>
              <SectionLabel>The concept</SectionLabel>
              <p className="text-[15px]">{direction.concept}</p>
            </Panel>
            <div className="grid gap-3 sm:grid-cols-2">
              <Panel>
                <SectionLabel>Key message</SectionLabel>
                <p className="text-[15px]">{direction.keyMessage}</p>
              </Panel>
              <Panel>
                <SectionLabel>Mood</SectionLabel>
                <p className="text-[15px]">{direction.mood}</p>
              </Panel>
            </div>
          </>
        ) : null}

        <Panel className="flex-row items-start gap-3">
          <Lock className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />
          <p className="text-[13px] text-text-muted">
            This is the direction summary. The brand&apos;s full brief stays with the Clan Leader.
          </p>
        </Panel>
      </Card>

      {myCandidacy ? (
        <Card className="border-accent">
          <SectionLabel className="text-accent">Your request</SectionLabel>
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone={CANDIDATE_STATUS[myCandidacy.status].tone}>
              {CANDIDATE_STATUS[myCandidacy.status].label}
            </Badge>
            <span className="min-w-0 flex-1 text-[15px] text-text-muted">
              KoLab reviews every request and invite for this slot and picks the best fit.
            </span>
            <Link href="/inbox" className={buttonVariants({ variant: "ghost" })}>
              Open inbox
            </Link>
          </div>
        </Card>
      ) : null}

      <section className="flex flex-col gap-3">
        <SectionLabel>Open slots</SectionLabel>
        {campaign.slots.map((slot) => {
          const taken = Boolean(slot.memberId);
          const fit = creator ? fitFor(creator, slot) : null;
          const chosen = slotId === slot.id;
          return (
            <Card key={slot.id} className={chosen ? "border-accent" : undefined}>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex min-w-0 flex-1 flex-col">
                  <strong>{slot.title}</strong>
                  <span className="text-[13px] text-text-muted">{slot.angle}</span>
                </div>
                {fit && !taken ? <Badge tone={fitTone(fit.score)}>{fit.score}% fit</Badge> : null}
                <Badge tone={taken ? "muted" : "success"}>{taken ? "Filled" : money(slot.fee)}</Badge>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  ...slot.requirements.categories,
                  ...slot.requirements.segments,
                  ...slot.requirements.platforms,
                  ...slot.requirements.styles,
                ].map((r) => (
                  <Badge key={r} tone="muted">
                    {r}
                  </Badge>
                ))}
              </div>

              {fit && !taken ? (
                <div className="flex flex-col gap-2">
                  <SectionLabel>Why this fits you</SectionLabel>
                  <div className="flex flex-wrap gap-2">
                    {fit.reasons.map((r) => (
                      <Badge key={r.label} tone={r.hit ? "accent" : "muted"}>
                        {r.hit ? "✓ " : "— "}
                        {r.label}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-3 text-[13px] text-text-muted">
                <span>Storyboard due {fmtDate(slot.deadline)}</span>
                <span className="flex-1" />
                {!taken && !myCandidacy ? (
                  <Button
                    variant={chosen ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setSlotId(chosen ? null : slot.id)}
                  >
                    {chosen ? "Selected" : "Request this slot"}
                  </Button>
                ) : null}
              </div>
            </Card>
          );
        })}
      </section>

      {slotId && !myCandidacy ? (
        <Card className="border-accent">
          <SectionLabel className="text-accent">Request to join</SectionLabel>
          {blocked ? (
            <p className="text-[15px]">{blocked}</p>
          ) : (
            <div className="flex flex-col gap-3">
              <Field label="A short note for KoLab" hint="Why you, and a portfolio link if you have one.">
                <Textarea value={note} onChange={(e) => setNote(e.target.value)} />
              </Field>
              <label className="flex items-start gap-3 text-[15px]">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-1 size-4 accent-[var(--accent)]"
                />
                <span>
                  While this campaign runs I will not take work from a competing{" "}
                  {campaign.category.toLowerCase()} brand, and I can only hold one campaign at a
                  time.
                </span>
              </label>
              {error ? (
                <p role="alert" className="text-[15px] text-danger">
                  {error}
                </p>
              ) : null}
              <div>
                <Button
                  disabled={!agreed}
                  onClick={() => {
                    const failure = requestToJoin(campaign.id, slotId, note.trim());
                    if (failure) {
                      setError(failure);
                      return;
                    }
                    router.push("/inbox");
                  }}
                >
                  <Check aria-hidden="true" />
                  Send request to KoLab
                </Button>
              </div>
            </div>
          )}
        </Card>
      ) : null}
    </Page>
  );
}
