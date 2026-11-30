"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PACKAGES } from "@/lib/catalog";
import { stageLabel } from "@/lib/process";
import { findCompany, useStore } from "@/lib/store";
import { fmtRange, money } from "@/lib/time";
import type { Campaign } from "@/lib/types";

/**
 * The public face of a campaign. Rule 2: this is all anyone sees until KoLab
 * matches a leader, so it carries no brief text and no attachments.
 */
export function CampaignCard({
  campaign,
  href,
  cta = "Open",
  summaryOnly = false,
}: {
  campaign: Campaign;
  href?: string;
  cta?: string;
  summaryOnly?: boolean;
}) {
  const db = useStore((s) => s.db);
  const company = findCompany(db, campaign.companyId);
  const pack = PACKAGES.find((p) => p.id === campaign.packageId);

  return (
    <Card>
      <div className="flex items-center gap-3">
        <Avatar
          initials={summaryOnly ? "??" : (company?.initials ?? "??")}
          color={company?.color ?? "#91B2DD"}
          square
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <strong className="truncate">{campaign.product}</strong>
          <span className="truncate text-[13px] text-text-muted">
            {summaryOnly ? `${campaign.category} brand` : company?.name} · {campaign.category}
          </span>
        </div>
        <Badge>{campaign.type}</Badge>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-[13px] text-text-muted">
        <Badge tone="muted">{stageLabel(campaign)}</Badge>
        <span>
          {money(campaign.budgetMin)}–{money(campaign.budgetMax)} ·{" "}
          {fmtRange(campaign.start, campaign.end)}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-[13px] text-text-muted">
        <Badge tone="muted">{campaign.tier} tier</Badge>
        <Badge tone="muted">
          {pack?.name} · {pack?.creators} creators
        </Badge>
        {summaryOnly ? (
          <span className="flex items-center gap-1.5">
            <Lock className="size-3.5" aria-hidden="true" />
            Full brief unlocks for the matched leader
          </span>
        ) : null}
        <span className="flex-1" />
        {href ? (
          <Link href={href} className={buttonVariants({ variant: "ghost", size: "sm" })}>
            {cta}
          </Link>
        ) : null}
      </div>
    </Card>
  );
}
