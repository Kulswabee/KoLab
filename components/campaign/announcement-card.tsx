"use client";

import Link from "next/link";
import * as React from "react";
import { Lock, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, SectionLabel } from "@/components/ui/card";
import { PlatformRow } from "@/components/ui/platform-icon";
import { Thumb } from "@/components/ui/thumb";
import {
  budgetLabel,
  clanCategories,
  clanDeadline,
  clanPlatforms,
  commissionLabel,
  DASH,
  initialsOf,
  minFollowers,
  openSlots,
  slotFeeLabel,
  thumbColor,
  type Gate,
  type SlotFit,
} from "@/lib/boards";
import { fitTone } from "@/lib/fit";
import type { Campaign, Creator, Platform } from "@/lib/types";

interface StatTile {
  label: string;
  value: React.ReactNode;
}

/** The 2x2 block of figures under a card body: a small label over a value. */
function StatGrid({ tiles }: { tiles: StatTile[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-soft border border-border bg-border">
      {tiles.map((tile) => (
        <div key={tile.label} className="flex flex-col gap-1 bg-surface-2 p-3">
          <dt className="label-xs text-[10px] leading-tight">{tile.label}</dt>
          <dd className="line-clamp-2 text-[13px] font-semibold leading-snug">{tile.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The shape both boards share: placeholder left on desktop and on top at phone
 * width, a clamped title, the platforms, the categories, then the figures.
 */
function AnnouncementCard({
  initials,
  color,
  title,
  href,
  subtitle,
  platforms,
  chips,
  badge,
  brief,
  tiles,
  footer,
}: {
  initials: string;
  color: string;
  title: string;
  href: string;
  subtitle: string;
  platforms: Platform[];
  chips: string[];
  badge?: React.ReactNode;
  brief?: React.ReactNode;
  tiles: StatTile[];
  footer: React.ReactNode;
}) {
  return (
    <Card className="gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
        <Thumb initials={initials} color={color} className="sm:w-[164px] sm:shrink-0" />

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex min-w-0 items-start gap-2">
            {/* Reading a board is always allowed: the title opens the detail. */}
            <Link
              href={href}
              className="line-clamp-2 min-w-0 flex-1 text-[16px] font-semibold leading-snug hover:text-accent"
            >
              {title}
            </Link>
            {badge}
          </div>

          <span className="line-clamp-1 text-[13px] text-text-muted">{subtitle}</span>

          <PlatformRow platforms={platforms} />

          <div className="flex flex-wrap gap-1.5">
            {chips.map((chip) => (
              <Badge key={chip} tone="muted">
                {chip}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {brief}
      <StatGrid tiles={tiles} />
      {footer}
    </Card>
  );
}

/** The action on a card, following whether this account may act on this board. */
function CardAction({ gate, href, label }: { gate: Gate; href: string; label: string }) {
  if (gate.kind === "ok")
    return (
      <Link href={href} className={buttonVariants({ variant: "ghost", size: "sm" })}>
        {label}
      </Link>
    );
  if (gate.kind === "elsewhere" && gate.action)
    return (
      <Link
        href={gate.action.href}
        className={buttonVariants({ variant: "ghost", size: "sm" })}
      >
        {gate.action.label}
      </Link>
    );
  // Blocked: the control stays visible but dead, and the board states why.
  return (
    <Button variant="ghost" size="sm" disabled title={gate.reason ?? undefined}>
      {label}
    </Button>
  );
}

/**
 * A brand's announcement. Rule 2: the brand, the brief and the attachments stay
 * private until KoLab matches a leader, so the placeholder is built from the
 * product name rather than the company's own initials and colour.
 */
export function CampaignAnnouncementCard({
  campaign,
  gate,
}: {
  campaign: Campaign;
  gate: Gate;
}) {
  return (
    <AnnouncementCard
      initials={initialsOf(campaign.product)}
      color={thumbColor(campaign.id)}
      title={campaign.product}
      href={`/find-campaigns/${campaign.id}`}
      subtitle={`${campaign.category} brand · ${campaign.type}`}
      platforms={campaign.platforms}
      chips={[campaign.category, campaign.type, `${campaign.tier} tier`]}
      tiles={[
        { label: "Min. followers", value: minFollowers(campaign.tier) },
        { label: "Deliverables", value: campaign.deliverables || DASH },
        { label: "Fee range THB", value: budgetLabel(campaign) },
        { label: "Commission", value: commissionLabel(campaign) },
      ]}
      footer={
        <div className="flex flex-wrap items-center gap-3 text-[13px] text-text-muted">
          <span className="flex items-center gap-1.5">
            <Lock className="size-3.5 shrink-0" aria-hidden="true" />
            Brand and brief unlock for the matched leader
          </span>
          <span className="flex-1" />
          <CardAction gate={gate} href={`/find-campaigns/${campaign.id}`} label="View summary" />
        </div>
      }
    />
  );
}

/**
 * A leader's announcement. The leader is public here, so their own placeholder
 * leads the card, and their team brief sits above the figures.
 */
export function ClanAnnouncementCard({
  campaign,
  leader,
  best,
  viewerId,
  gate,
}: {
  campaign: Campaign;
  leader: Creator | undefined;
  best: SlotFit | null;
  viewerId: string | null;
  gate: Gate;
}) {
  const left = openSlots(campaign).length;

  return (
    <AnnouncementCard
      initials={leader?.initials ?? "??"}
      color={leader?.color ?? thumbColor(campaign.id)}
      title={campaign.product}
      href={`/find-clans/${campaign.id}`}
      subtitle={`Led by ${leader?.name ?? DASH} · ${campaign.type}`}
      platforms={clanPlatforms(campaign)}
      chips={clanCategories(campaign)}
      badge={best ? <Badge tone={fitTone(best.fit.score)}>{best.fit.score}% fit</Badge> : undefined}
      brief={
        <div className="flex flex-col gap-1.5">
          <SectionLabel>The team the leader wants</SectionLabel>
          <p className="text-[14px] leading-relaxed">{campaign.teamBrief || DASH}</p>
          {best ? (
            <div className="mt-1 flex flex-wrap gap-1.5">
              {best.fit.reasons
                .filter((r) => r.hit)
                .slice(0, 3)
                .map((r) => (
                  <Badge key={r.label} tone="accent">
                    {r.label}
                  </Badge>
                ))}
            </div>
          ) : null}
        </div>
      }
      tiles={[
        { label: "Min. followers", value: minFollowers(campaign.tier) },
        {
          label: "Slots left",
          value: (
            <span className="flex items-center gap-1.5">
              <Users className="size-3.5 shrink-0 text-text-muted" aria-hidden="true" />
              {left > 0 ? `${left} of ${campaign.slots.length}` : DASH}
            </span>
          ),
        },
        { label: "Fee per slot", value: slotFeeLabel(campaign, viewerId) },
        { label: "Deadline", value: clanDeadline(campaign) },
      ]}
      footer={
        <div className="flex flex-wrap items-center gap-3 text-[13px] text-text-muted">
          <span className="flex items-center gap-1.5">
            <Lock className="size-3.5 shrink-0" aria-hidden="true" />
            The brand&apos;s full brief stays with the leader
          </span>
          <span className="flex-1" />
          <CardAction gate={gate} href={`/find-clans/${campaign.id}`} label="View clan" />
        </div>
      }
    />
  );
}
