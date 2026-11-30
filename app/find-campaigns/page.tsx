"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Lock } from "lucide-react";
import { CampaignAnnouncementCard } from "@/components/campaign/announcement-card";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { buttonVariants } from "@/components/ui/button";
import { Card, Panel } from "@/components/ui/card";
import { ChipSelect, FilterBar } from "@/components/ui/chip-select";
import { EmptyState } from "@/components/ui/flower";
import { BUDGET_BANDS, CAMPAIGN_SORTS, CAMPAIGN_TYPES, CATEGORIES, TIERS } from "@/lib/catalog";
import { leadGate } from "@/lib/boards";
import { useMe } from "@/lib/hooks";
import { useStore } from "@/lib/store";

type Sort = (typeof CAMPAIGN_SORTS)[number]["id"];

/**
 * Campaign announcements: brands to Clan Leaders. Rule 2 holds here — a card is
 * a summary, and the brand, the brief and the attachments stay private until
 * KoLab matches a leader.
 */
export default function FindCampaignsPage() {
  const me = useMe();
  const db = useStore((s) => s.db);

  const [band, setBand] = useState("All");
  const [category, setCategory] = useState("All");
  const [type, setType] = useState("All");
  const [tier, setTier] = useState("All");
  const [sort, setSort] = useState<Sort>("newest");

  const gate = leadGate(db, me);

  const list = useMemo(() => {
    const chosen = BUDGET_BANDS.find((b) => b.id === band);
    const rows = db.campaigns.filter((c) => {
      if (c.stage !== "open") return false;
      // A band is matched on the top of the brand's budget.
      if (chosen && (c.budgetMax < chosen.min || c.budgetMax > chosen.max)) return false;
      if (category !== "All" && c.category !== category) return false;
      if (type !== "All" && c.type !== type) return false;
      if (tier !== "All" && c.tier !== tier) return false;
      return true;
    });

    return rows.sort((a, b) => {
      if (sort === "fee") return b.budgetMax - a.budgetMax;
      // Pitches close when the campaign starts, so the soonest start is closing soonest.
      if (sort === "closing") return a.start - b.start;
      return b.announcedAt - a.announcedAt;
    });
  }, [db.campaigns, band, category, type, tier, sort]);

  return (
    <Page>
      <PageHeading kicker="Campaign announcements · to lead" title="Open for" emphasis="leaders" />

      <Panel className="flex-row items-start gap-3">
        <Lock className="mt-0.5 size-4 shrink-0 text-text-muted" aria-hidden="true" />
        <p className="text-[13px] text-text-muted">
          Every card is a summary. The brand name, the full brief and the attachments unlock for the
          matched Clan Leader only.
        </p>
      </Panel>

      {gate.kind !== "ok" ? (
        <Card className="border-warning gap-3 sm:flex-row sm:items-center">
          <p className="min-w-0 flex-1 text-[15px]">{gate.reason}</p>
          {gate.action ? (
            <Link href={gate.action.href} className={buttonVariants({ variant: "ghost" })}>
              {gate.action.label}
            </Link>
          ) : null}
        </Card>
      ) : null}

      <FilterBar>
        <ChipSelect
          label="Compensation range"
          value={band}
          active={band !== "All"}
          onChange={setBand}
        >
          <option value="All">Any fee</option>
          {BUDGET_BANDS.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </ChipSelect>

        <ChipSelect
          label="Category"
          value={category}
          active={category !== "All"}
          onChange={setCategory}
        >
          <option value="All">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </ChipSelect>

        <ChipSelect label="Campaign type" value={type} active={type !== "All"} onChange={setType}>
          <option value="All">Any type</option>
          {CAMPAIGN_TYPES.map((t) => (
            <option key={t.type}>{t.type}</option>
          ))}
        </ChipSelect>

        <ChipSelect label="Creator tier" value={tier} active={tier !== "All"} onChange={setTier}>
          <option value="All">Any tier</option>
          {TIERS.map((t) => (
            <option key={t.tier}>{t.tier}</option>
          ))}
        </ChipSelect>

        <span className="hidden flex-1 sm:block" />

        <ChipSelect
          label="Sort by"
          value={sort}
          active={sort !== "newest"}
          onChange={(v) => setSort(v as Sort)}
        >
          {CAMPAIGN_SORTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </ChipSelect>
      </FilterBar>

      {list.length === 0 ? (
        <EmptyState
          title="Nothing open right now"
          text="No campaign announcements match these filters. KoLab posts new ones as brands submit them."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {list.map((c) => (
            <CampaignAnnouncementCard key={c.id} campaign={c} gate={gate} />
          ))}
        </div>
      )}
    </Page>
  );
}
