"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ClanAnnouncementCard } from "@/components/campaign/announcement-card";
import { Page, PageHeading } from "@/components/layout/app-shell";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChipSelect, ChipToggle, FilterBar } from "@/components/ui/chip-select";
import { EmptyState } from "@/components/ui/flower";
import {
  bestSlot,
  clanCategories,
  clanPlatforms,
  FITS_ME,
  inSlotFeeBand,
  joinGate,
  openSlots,
  topSlotFee,
} from "@/lib/boards";
import { CATEGORIES, CLAN_SORTS, PLATFORMS, SLOT_FEE_BANDS } from "@/lib/catalog";
import { useMe } from "@/lib/hooks";
import { findCreator, useStore } from "@/lib/store";
import type { Platform } from "@/lib/types";

type Sort = (typeof CLAN_SORTS)[number]["id"];

/**
 * Clan announcements: Clan Leaders to creators. This is the only board a normal
 * creator joins work through — they never apply to a brand directly.
 */
export default function FindClansPage() {
  const me = useMe();
  const db = useStore((s) => s.db);

  const [category, setCategory] = useState("All");
  const [platform, setPlatform] = useState("All");
  const [band, setBand] = useState("All");
  const [fitsMe, setFitsMe] = useState(false);
  const [sort, setSort] = useState<Sort>("fit");

  const creator = me.creator;
  const gate = joinGate(db, me);

  const rows = useMemo(() => {
    const list = db.campaigns
      .filter((c) => c.stage === "recruiting" && openSlots(c).length > 0)
      .filter((c) => category === "All" || clanCategories(c).includes(category))
      .filter(
        (c) => platform === "All" || clanPlatforms(c).includes(platform as Platform),
      )
      .filter((c) => band === "All" || inSlotFeeBand(c, band))
      .map((campaign) => ({
        campaign,
        best: bestSlot(creator, openSlots(campaign)),
      }))
      .filter((row) => !fitsMe || (row.best?.fit.score ?? 0) >= FITS_ME);

    return list.sort((a, b) => {
      if (sort === "newest") return (b.campaign.clanPostedAt ?? 0) - (a.campaign.clanPostedAt ?? 0);
      if (sort === "fee") return topSlotFee(b.campaign) - topSlotFee(a.campaign);
      return (b.best?.fit.score ?? 0) - (a.best?.fit.score ?? 0);
    });
  }, [db.campaigns, creator, category, platform, band, fitsMe, sort]);

  if (me.role !== "creator" || !creator) {
    return (
      <Page narrow="md">
        <PageHeading kicker="Clan announcements" title="Creators" emphasis="only" />
        <Card>
          <p className="text-[15px]">Switch to a creator account to read the clan board.</p>
        </Card>
      </Page>
    );
  }

  return (
    <Page>
      <PageHeading kicker="Clan announcements · to join" title="Clans" emphasis="recruiting" />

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

        <ChipSelect
          label="Platform"
          value={platform}
          active={platform !== "All"}
          onChange={setPlatform}
        >
          <option value="All">Any platform</option>
          {PLATFORMS.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </ChipSelect>

        <ChipSelect label="Fee per slot" value={band} active={band !== "All"} onChange={setBand}>
          <option value="All">Any fee</option>
          {SLOT_FEE_BANDS.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </ChipSelect>

        <ChipToggle pressed={fitsMe} onClick={() => setFitsMe((v) => !v)}>
          Fits me
        </ChipToggle>

        <span className="hidden flex-1 sm:block" />

        <ChipSelect
          label="Sort by"
          value={sort}
          active={sort !== "fit"}
          onChange={(v) => setSort(v as Sort)}
        >
          {CLAN_SORTS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </ChipSelect>
      </FilterBar>

      {rows.length === 0 ? (
        <EmptyState
          title="No clans match"
          text="When a Clan Leader posts a clan, their announcement appears here, ranked for you."
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {rows.map(({ campaign, best }) => (
            <ClanAnnouncementCard
              key={campaign.id}
              campaign={campaign}
              leader={findCreator(db, campaign.leaderId)}
              best={best}
              viewerId={me.id}
              gate={gate}
            />
          ))}
        </div>
      )}
    </Page>
  );
}
