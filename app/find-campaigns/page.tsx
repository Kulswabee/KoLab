"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { CampaignCard } from "@/components/campaign/campaign-card";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { Card, Panel } from "@/components/ui/card";
import { Field, Select } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/flower";
import { CAMPAIGN_TYPES, CATEGORIES, TIERS } from "@/lib/catalog";
import { useMe } from "@/lib/hooks";
import { useStore } from "@/lib/store";
import type { CampaignType, Category, Tier } from "@/lib/types";

/** Rule 2: only summaries here. The brief itself is never public. */
export default function FindCampaignsPage() {
  const me = useMe();
  const db = useStore((s) => s.db);
  const [type, setType] = useState<CampaignType | "All">("All");
  const [category, setCategory] = useState<Category | "All">("All");
  const [tier, setTier] = useState<Tier | "All">("All");

  const list = db.campaigns.filter(
    (c) =>
      c.stage === "open" &&
      (type === "All" || c.type === type) &&
      (category === "All" || c.category === category) &&
      (tier === "All" || c.tier === tier),
  );

  return (
    <Page>
      <PageHeading kicker="Find campaign · to lead" title="Open for" emphasis="leaders" />

      <Panel className="flex-row items-center gap-3">
        <Lock className="size-4 shrink-0 text-text-muted" aria-hidden="true" />
        <p className="text-[13px] text-text-muted">
          Campaign briefs are private. You see a summary; the full brief and the attachments unlock
          for the matched Clan Leader only.
        </p>
      </Panel>

      {me.role === "creator" && !me.creator?.experienced ? (
        <Card className="border-warning">
          <p className="text-[15px]">
            Leading is open to experienced creators. Join a clan as a member first and your
            campaigns will show on your profile.
          </p>
        </Card>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-3">
        <Field label="Campaign type">
          <Select value={type} onChange={(e) => setType(e.target.value as CampaignType | "All")}>
            <option value="All">All</option>
            {CAMPAIGN_TYPES.map((t) => (
              <option key={t.type}>{t.type}</option>
            ))}
          </Select>
        </Field>
        <Field label="Category">
          <Select value={category} onChange={(e) => setCategory(e.target.value as Category | "All")}>
            <option value="All">All</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>
        <Field label="Creator tier">
          <Select value={tier} onChange={(e) => setTier(e.target.value as Tier | "All")}>
            <option value="All">All</option>
            {TIERS.map((t) => (
              <option key={t.tier}>{t.tier}</option>
            ))}
          </Select>
        </Field>
      </div>

      {list.length === 0 ? (
        <EmptyState
          title="Nothing open right now"
          text="No campaigns match these filters. KoLab posts new ones as brands submit them."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {list.map((c) => (
            <CampaignCard
              key={c.id}
              campaign={c}
              summaryOnly
              href={`/find-campaigns/${c.id}`}
              cta="View summary"
            />
          ))}
        </div>
      )}
    </Page>
  );
}
